const express=require("express"),http=require("http");const {Server}=require("socket.io");const cors=require("cors");
const app=express();app.use(cors());app.get("/health",(_,r)=>r.json({ok:true}));
const server=http.createServer(app);const io=new Server(server,{cors:{origin:"*"}});
const players={}, mobs=Array.from({length:6},(_,_i)=>spawnMob(_i));
function spawnMob(id){return {id,x:100+Math.random()*600,y:100+Math.random()*300,hp:30,max:30,alive:true};}
io.on("connection",(s)=>{players[s.id]={id:s.id,x:400,y:300,hp:100,max:100,xp:0,lv:1};
  s.on("move",p=>{const pl=players[s.id]; if(!pl)return; pl.x=p.x; pl.y=p.y;});
  s.on("attack",()=>{const pl=players[s.id]; if(!pl)return;
    const m=mobs.find(m=>m.alive&&dist(pl,m)<60); if(m){ m.hp-=15; if(m.hp<=0){m.alive=false; pl.xp+=10; if(pl.xp>=100){pl.lv++; pl.xp=0;} setTimeout(()=>Object.assign(m,spawnMob(m.id)),2000);} }});
  s.on("disconnect",()=>{delete players[s.id];});
});
setInterval(()=>io.emit("state",{players:Object.values(players),mobs}),100);
function dist(a,b){return Math.hypot(a.x-b.x,a.y-b.y)}
const PORT=process.env.PORT||3001;server.listen(PORT,()=>console.log("server on port",PORT));
