// A typed word is always in the name, also with a locked word. Vaal may change it (vMiss)
const g=require("./load.js"),R=a=>a[Math.floor(Math.random()*a.length)];const pool=g.entries.filter(e=>["place","skill","unique","meta","build","boss","quote","league","class"].includes(e.cat));
const W=["Grimbeard","McFly","JJ","xoXo","chris","Supercalifragil","bigpotato","the","mageblood"];const mode=process.argv[2];
const c={};const T=g.clock();let worst=0;const ex={};
while(g.clock()-T<25000){const o=mode==="1"?1:mode==="2"?2:3,owns=[];while(owns.length<o){const e=g.ownWord(R(mode==="3"?["Grimbeard","JJ","McFly","xoXo"]:W));if(!owns.includes(e))owns.push(e)}
 const size=owns.reduce((n,e)=>n+e.name.length,0);const nb=Math.floor(Math.random()*4),bi=Array.from({length:nb},()=>R(pool));const chips=[...bi,...owns].map(e=>e.id).sort(()=>Math.random()-.5);
 const k=nb+" built-in"+(size>23?" too long":"");c[k]=c[k]||{n:0,nul:0,miss:0,bad:0,lockNul:0,lockMiss:0,vNul:0,vMiss:0,withPick:0};const s=c[k];s.n++;
 const base={game:R(["1","2"]),cls:"any",tone:R(["epic","mixed","silly"]),chips,avoid:[]};const t=performance.now(),r=g.generate(base);worst=Math.max(worst,performance.now()-t);
 const has=x=>owns.every(e=>x.name.includes(e.name));
 if(!r){s.nul++;continue}if(!has(r))s.miss++;if(!/^[A-Za-z]{3,23}$/.test(r.name))s.bad++;if(r.parts.some(p=>p.source&&bi.some(b=>b.id===p.source.id)))s.withPick++;(ex[k]=ex[k]||[]).push(r.name);
 const v=g.vaal(r.name,{game:"1",cls:"any",from:r,chips});if(!v)s.vNul++;else if(!has(v))s.vMiss++;
 const can=g.segments(r,[]).filter(x=>!x.plain);if(can.length>1){const p=R(can),l=g.generate({...base,from:r,locks:[{w:p.w,id:p.id}]});if(!l)s.lockNul++;else if(!has(l)||!l.name.includes(p.w))s.lockMiss++}}
console.log(mode+" own words, worst ms",worst);for(const k in c)console.log(" ",k,JSON.stringify(c[k]),(ex[k]||[]).slice(0,6).join(" "));
