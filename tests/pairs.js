// Two picks: how often one of them goes missing
const g=require("./load.js");
const id=(n,c)=>g.entries.find(e=>e.name===n&&(!c||e.cat===c)).id;
for(const [a,b] of [["Microtransaction","Divine Orb"],["Quality of Life","Headhunter"],["Nerf","Witch"],["Streamer","Witch"],["RNG","Loot"],["Softcore","Kitava"],["Endgame","Fireball"]]){
 const B=g.entries.find(e=>e.name===b||e.name.startsWith(b+","))||g.entries.find(e=>e.name.includes(b));
 const s=[];let m=0;for(let i=0;i<300;i++){const r=g.generate({game:"1",tone:"mixed",chips:[id(a,"meta"),B.id],cls:"any",avoid:[]});if(!r||new Set(r.parts.map(p=>p.source&&p.source.id).filter(x=>x===id(a,"meta")||x===B.id)).size<2)m++;if(r&&i<14)s.push(r.name)}
 console.log(a,"+",b,"lost:",m,s.join(" "))}
