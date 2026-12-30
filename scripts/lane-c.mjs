import {createHash} from 'node:crypto';
import {mkdir,writeFile,readFile,readdir,cp,rm} from 'node:fs/promises';
import {join,relative} from 'node:path';

const SRC=process.env.SG_SRC||'.';
const OUT=process.env.SG_BACKUP||'backup/lane-c';
const RESTORE='backup/restore-proof';
const sha=b=>createHash('sha256').update(b).digest('hex');

async function walk(dir,base=dir,out=[]){
  for(const e of await readdir(dir,{withFileTypes:true})){
    if(['.git','node_modules','backup'].includes(e.name)) continue;
    const p=join(dir,e.name);
    if(e.isDirectory()) await walk(p,base,out);
    else out.push(relative(base,p));
  } return out;
}

await rm(OUT,{recursive:true,force:true});
await rm(RESTORE,{recursive:true,force:true});
await mkdir(OUT,{recursive:true});

const files=await walk(SRC);
const manifest={system:'SG',lane:'C',created:new Date().toISOString(),files:[]};

for(const f of files){
  const data=await readFile(join(SRC,f));
  await mkdir(join(OUT,f,'..'),{recursive:true});
  await writeFile(join(OUT,f),data);
  manifest.files.push({path:f,bytes:data.length,sha256:sha(data)});
}
manifest.root_sha256=sha(JSON.stringify(manifest.files));
await writeFile(join(OUT,'manifest.json'),JSON.stringify(manifest,null,2));

// Restore proof
await cp(OUT,RESTORE,{recursive:true});
let ok=0;
for(const f of manifest.files){
  const data=await readFile(join(RESTORE,f.path));
  if(sha(data)!==f.sha256) throw new Error(`HASH_FAIL ${f.path}`);
  ok++;
}
console.log(JSON.stringify({lane:'C',files:ok,root_sha256:manifest.root_sha256,verdict:'RESTORE_OK'},null,2));
