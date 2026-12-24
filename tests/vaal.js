// Vaal always gives a valid name
const g=require("./load.js");const ms=g.entries.filter(e=>e.cat==="meta");let bad=0,n=0;const ex=[];
for(let i=0;i<3000;i++){const e=ms[i%ms.length];const r=g.generate({game:"1",tone:"mixed",chips:[e.id],cls:"any",avoid:[]});const v=g.vaal(r.name,{game:"1",tone:"mixed",chips:[e.id],cls:"any",avoid:[]});n++;if(!v||!/^[A-Za-z]{3,23}$/.test(v.name))bad++;else if(i<12)ex.push(r.name+">"+v.name)}console.log("vaal",n,"bad",bad,ex.join(" "))
