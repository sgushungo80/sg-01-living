const mem=new Map();
async function load(id){let o=mem.get(id)||null;if(!o){const h=await caches.default.match("https://sg-store/"+id);if(h){o=await h.json();mem.set(id,o);}}return o;}
async function getIndex(){const h=await caches.default.match("https://sg-store/__index");return h?await h.json():[];}
async function setIndex(ids){await caches.default.put("https://sg-store/__index",Response.json([...new Set(ids)]));}
async function save(o){const id=o.bucket+"/"+o.key;mem.set(id,o);await caches.default.put("https://sg-store/"+id,Response.json(o));const ids=await getIndex();ids.push(id);await setIndex(ids);}
async function listBucket(b){const ids=(await getIndex()).filter(id=>id.startsWith(b+"/"));let out=[];for(const id of ids){const o=await load(id);if(o)out.push(o);}return out;}
export default{
 async fetch(req,env){
  const url=new URL(req.url),parts=url.pathname.split("/").filter(Boolean).map(decodeURIComponent);
  try{
   if(parts[0]==="health")return Response.json({ok:true,runtime:"SG v47 JOB QUEUE",vms:12,kv:!!env.SG_KV});
   if(parts[0]==="vm"&&parts[1]==="register"){const name=parts[2]||"vm-1",role=parts[3]||"worker";const old=await load("vms/"+name);const vm={name,role,status:"online",version:(old?JSON.parse(old.value).version:0)+1,updated:new Date().toISOString()};await save({bucket:"vms",key:name,value:JSON.stringify(vm),version:vm.version,updated:vm.updated});return Response.json({ok:true,op:"vm-register",vm});}
   if(parts[0]==="vm"&&parts[1]==="list"){const vms=(await listBucket("vms")).map(o=>JSON.parse(o.value));return Response.json({ok:true,op:"vm-list",count:vms.length,vms});}
   if(parts[0]==="job"&&parts[1]==="submit"){const id=parts[2]||("job-"+Date.now()),task=parts.slice(3).join("/")||"noop";const job={id,task,status:"queued",assigned:null,updated:new Date().toISOString()};await save({bucket:"jobs",key:id,value:JSON.stringify(job),version:1,updated:job.updated});return Response.json({ok:true,op:"job-submit",job});}
   if(parts[0]==="job"&&parts[1]==="list"){const jobs=(await listBucket("jobs")).map(o=>JSON.parse(o.value));return Response.json({ok:true,op:"job-list",count:jobs.length,jobs});}
   if(parts[0]==="job"&&parts[1]==="claim"){const vm=parts[2]||"vm-2";const jobs=(await listBucket("jobs")).map(o=>JSON.parse(o.value));const job=jobs.find(j=>j.status==="queued");if(!job)return Response.json({ok:false,op:"job-claim",error:"no queued jobs"});job.status="running";job.assigned=vm;job.updated=new Date().toISOString();await save({bucket:"jobs",key:job.id,value:JSON.stringify(job),version:2,updated:job.updated});return Response.json({ok:true,op:"job-claim",job});}
   if(parts[0]==="job"&&parts[1]==="complete"){const id=parts[2]||"";const o=await load("jobs/"+id);if(!o)return Response.json({ok:false,op:"job-complete",error:"job not found"});const job=JSON.parse(o.value);job.status="done";job.updated=new Date().toISOString();await save({bucket:"jobs",key:id,value:JSON.stringify(job),version:o.version+1,updated:job.updated});return Response.json({ok:true,op:"job-complete",job});}
   if(parts[0]==="put"){const bucket=parts[1]||"docs",key=parts[2]||"readme",value=parts.slice(3).join("/")||"";const old=await load(bucket+"/"+key);const object={bucket,key,value,version:(old?.version||0)+1,updated:new Date().toISOString()};await save(object);return Response.json({ok:true,op:"put",object});}
   if(parts[0]==="get"){const object=await load((parts[1]||"docs")+"/"+(parts[2]||"readme"));return Response.json({ok:!!object,op:"get",object});}
   if(parts[0]==="buckets"){const ids=await getIndex();const buckets=[...new Set(ids.map(id=>id.split("/")[0]))];return Response.json({ok:true,op:"buckets",count:buckets.length,buckets});}
   return Response.json({ok:true,runtime:"SG v47 JOB QUEUE",path:url.pathname});
  }catch(e){return Response.json({ok:false,error:String(e)},{status:500});}
 },
 async scheduled(){}
};
