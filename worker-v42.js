const mem = new Map();
async function load(id){ let o=mem.get(id)||null; if(!o){const h=await caches.default.match("https://sg-store/"+id); if(h){o=await h.json(); mem.set(id,o);}} return o; }
async function save(o){ mem.set(o.bucket+"/"+o.key,o); await caches.default.put("https://sg-store/"+o.bucket+"/"+o.key, Response.json(o)); }
export default {
  async fetch(req, env) {
    const url=new URL(req.url), parts=url.pathname.split("/").filter(Boolean).map(decodeURIComponent);
    try{
      if(parts[0]==="health") return Response.json({ok:true,runtime:"SG v44 OBJSTORE FULL",vms:12,kv:!!env.SG_KV,store:"cache",objects:mem.size});
      if(parts[0]==="put"){const bucket=parts[1]||"docs",key=parts[2]||"readme",value=parts.slice(3).join("/")||"";const old=await load(bucket+"/"+key);const object={bucket,key,value,version:(old?.version||0)+1,updated:new Date().toISOString()};await save(object);return Response.json({ok:true,op:"put",object});}
      if(parts[0]==="get"){const object=await load((parts[1]||"docs")+"/"+(parts[2]||"readme"));return Response.json({ok:!!object,op:"get",object});}
      if(parts[0]==="head"){const object=await load((parts[1]||"docs")+"/"+(parts[2]||"readme"));return Response.json({ok:!!object,op:"head",exists:!!object,version:object?.version||0,updated:object?.updated||null,size:object?object.value.length:0});}
      if(parts[0]==="list"){const bucket=parts[1]||null;const objects=[...mem.values()].filter(o=>!bucket||o.bucket===bucket);return Response.json({ok:true,op:"list",count:objects.length,objects});}
      if(parts[0]==="buckets"){const buckets=[...new Set([...mem.values()].map(o=>o.bucket))];return Response.json({ok:true,op:"buckets",count:buckets.length,buckets});}
      if(parts[0]==="copy"){const src=await load((parts[1]||"docs")+"/"+(parts[2]||"readme"));if(!src)return Response.json({ok:false,op:"copy",error:"source not found"});const object={bucket:parts[3]||"docs",key:parts[4]||"copy",value:src.value,version:1,updated:new Date().toISOString()};await save(object);return Response.json({ok:true,op:"copy",object});}
      if(parts[0]==="delete"){const id=(parts[1]||"docs")+"/"+(parts[2]||"readme");const existed=mem.delete(id);await caches.default.delete("https://sg-store/"+id);return Response.json({ok:true,op:"delete",id,existed});}
      return Response.json({ok:true,runtime:"SG v44 OBJSTORE FULL",path:url.pathname});
    }catch(e){return Response.json({ok:false,error:String(e)},{status:500});}
  },
  async scheduled(){}
};
