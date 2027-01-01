const mem=new Map();
async function load(id){let o=mem.get(id)||null;if(!o){const h=await caches.default.match("https://sg-store/"+id);if(h){o=await h.json();mem.set(id,o);}}return o;}
async function getIndex(){const h=await caches.default.match("https://sg-store/__index");return h?await h.json():[];}
async function setIndex(ids){await caches.default.put("https://sg-store/__index",Response.json([...new Set(ids)]));}
async function save(o){const id=o.bucket+"/"+o.key;mem.set(id,o);await caches.default.put("https://sg-store/"+id,Response.json(o));const ids=await getIndex();ids.push(id);await setIndex(ids);}
export default{
 async fetch(req,env){
  const url=new URL(req.url),parts=url.pathname.split("/").filter(Boolean).map(decodeURIComponent);
  try{
   if(parts[0]==="health")return Response.json({ok:true,runtime:"SG v45 OBJSTORE FULL",vms:12,kv:!!env.SG_KV,store:"cache-index"});
   if(parts[0]==="put"){const bucket=parts[1]||"docs",key=parts[2]||"readme",value=parts.slice(3).join("/")||"";const old=await load(bucket+"/"+key);const object={bucket,key,value,version:(old?.version||0)+1,updated:new Date().toISOString()};await save(object);return Response.json({ok:true,op:"put",object});}
   if(parts[0]==="get"){const object=await load((parts[1]||"docs")+"/"+(parts[2]||"readme"));return Response.json({ok:!!object,op:"get",object});}
   if(parts[0]==="head"){const object=await load((parts[1]||"docs")+"/"+(parts[2]||"readme"));return Response.json({ok:!!object,op:"head",exists:!!object,version:object?.version||0,size:object?object.value.length:0});}
   if(parts[0]==="list"){const ids=await getIndex();let objects=[];for(const id of ids){const o=await load(id);if(o&&(!parts[1]||o.bucket===parts[1]))objects.push(o);}return Response.json({ok:true,op:"list",count:objects.length,objects});}
   if(parts[0]==="buckets"){const ids=await getIndex();const buckets=[...new Set(ids.map(id=>id.split("/")[0]))];return Response.json({ok:true,op:"buckets",count:buckets.length,buckets});}
   if(parts[0]==="copy"){const src=await load((parts[1]||"docs")+"/"+(parts[2]||"readme"));if(!src)return Response.json({ok:false,op:"copy",error:"source not found"});const object={bucket:parts[3]||"docs",key:parts[4]||"copy",value:src.value,version:1,updated:new Date().toISOString()};await save(object);return Response.json({ok:true,op:"copy",object});}
   if(parts[0]==="delete"){const id=(parts[1]||"docs")+"/"+(parts[2]||"readme");const existed=mem.delete(id);await caches.default.delete("https://sg-store/"+id);await setIndex((await getIndex()).filter(x=>x!==id));return Response.json({ok:true,op:"delete",id,existed});}
   return Response.json({ok:true,runtime:"SG v45 OBJSTORE FULL",path:url.pathname});
  }catch(e){return Response.json({ok:false,error:String(e)},{status:500});}
 },
 async scheduled(){}
};
