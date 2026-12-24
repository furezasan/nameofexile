// General terms (Nerf, Login Queue): a pick is always credited and names are valid. Part 0-2
const g=require("./load.js");const metas=(g.entries.filter(e=>e.cat==="meta")).filter((e,i)=>i%3==process.argv[2]);console.log(metas.length);
let nul=0,bad=0,miss=0,n=0;const t0=Date.now();
for(const e of metas){const row=[];const game=e.game==="b"?"1":e.game;
 for(const tone of ["epic","mixed","silly"]){const set=new Set();for(let i=0;i<60;i++){n++;const r=g.generate({game,tone,chips:[e.id],cls:"any",avoid:[]});if(!r){nul++;continue}
  if(!/^[A-Za-z]{3,23}$/.test(r.name))bad++;if(!r.parts.some(p=>p.source&&p.source.id===e.id)){miss++;}set.add(r.name)}
  row.push(tone[0]+set.size+": "+[...set].slice(0,5).join(" "))}
 console.log(e.name+" | "+row.join(" | "))}
console.log({n,nul,bad,miss,ms:Date.now()-t0});
