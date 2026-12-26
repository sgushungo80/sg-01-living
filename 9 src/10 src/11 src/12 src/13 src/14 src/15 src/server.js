import http from"node:http";import{route}from"./router.js";
http.createServer((q,s)=>{s.writeHead(200,{"content-type":"application/json"});s.end(JSON.stringify(route(new URL(q.url,"http://x").pathname),null,2))}).listen(process.env.PORT||3000);
