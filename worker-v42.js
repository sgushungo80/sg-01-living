const mem=new Map();
async function load(id){let o=mem.get(id)||null;if(!o){const h=await caches.default.match("https://sg-store/"+id);if(h){o=await h.json();mem.set(id,o);}}return o;}
async function getIndex(){const h=await caches.default.match("https://sg-store/__index");return h?await h.json():[];}
async function setIndex(ids){await caches.default.put("https://sg-store/__index",Response.json([...new Set(ids)]));}
async function save(o){const id=o.bucket+"/"+o.key;mem.set(id,o);await caches.default.put("https://sg-store/"+id,Response.json(o));const ids=await getIndex();ids.push(id);await setIndex(ids);}
export default{
 async fetch(req,env){
  const url=new URL(req.url),parts=url.pathname.split("/").filter(Boolean).map(decodeURIComponent);
  try{
   if(parts[0]==="health")return Response.json({ok:true,runtime:"SG v46 VM REGISTRY",vms:12,kv:!!env.SG_KV});
   if(parts[0]==="vm"&&parts[1]==="register"){const name=parts[2]||"vm-1",role=parts[3]||"worker";const old=await load("vms/"+name);const vm={name,role,status:"online",version:(old?JSON.parse(old.value).version:0)+1,updated:new Date().toISOString()};await save({bucket:"vms",key:name,value:JSON.stringify(vm),version:vm.version,updated:vm.updated});return Response.json({ok:true,op:"vm-register",vm});}
   if(parts[0]==="vm"&&parts[1]==="list"){const ids=(await getIndex()).filter(id=>id.startsWith("vms/"));let vms=[];for(const id of ids){const o=await load(id);if(o)vms.push(JSON.parse(o.value));}return Response.json({ok:true,op:"vm-list",count:vms.length,vms});}
   if(parts[0]==="vm"&&parts[1]==="heartbeat"){const name=parts[2]||"vm-1";const o=await load("vms/"+name);if(!o)return Response.json({ok:false,op:"vm-heartbeat",error:"vm not found"});const vm=JSON.parse(o.value);vm.status="online";vm.updated=new Date().toISOString();await save({bucket:"vms",key:name,value:JSON.stringify(vm),version:o.version+1,updated:vm.updated});return Response.json({ok:true,op:"vm-heartbeat",vm});}
   if(parts[0]==="put"){const bucket=parts[1]||"docs",key=parts[2]||"readme",value=parts.slice(3).join("/")||"";const old=await load(bucket+"/"+key);const object={bucket,key,value,version:(old?.version||0)+1,updated:new Date().toISOString()};await save(object);return Response.json({ok:true,op:"put",object});}
   if(parts[0]==="get"){const object=await load((parts[1]||"docs")+"/"+(parts[2]||"readme"));return Response.json({ok:!!object,op:"get",object});}
   if(parts[0]==="list"){const ids=await getIndex();let objects=[];for(const id of ids){const o=await load(id);if(o&&(!parts[1]||o.bucket===parts[1]))objects.push(o);}return Response.json({ok:true,op:"list",count:objects.length,objects});}
   if(parts[0]==="buckets"){const ids=await getIndex();const buckets=[...new Set(ids.map(id=>id.split("/")[0]))];return Response.json({ok:true,op:"buckets",count:buckets.length,buckets});}
   if(parts[0]==="delete"){const id=(parts[1]||"docs")+"/"+(parts[2]||"readme");mem.delete(id);await caches.default.delete("https://sg-store/"+id);await setIndex((await getIndex()).filter(x=>x!==id));return Response.json({ok:true,op:"delete",id});}
   return Response.json({ok:true,runtime:"SG v46 VM REGISTRY",path:url.pathname});
  }catch(e){return Response.json({ok:false,error:String(e)},{status:500});}
 },
 async scheduled(){}
};
