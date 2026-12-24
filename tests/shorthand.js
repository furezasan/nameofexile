// Shorthands and builds (CI, RF): found by search, and in the name. Part 0-1
const g=require("./load.js");
const miss=window.NOE_SHORTHAND.split(/[;\r\n]+/).filter(l=>l.includes("=")).filter(l=>{const[s,n]=l.split("=");return !g.entries.some(e=>e.name.toLowerCase()===n.toLowerCase()&&e.alias&&e.alias.includes(s.replace("~","").toLowerCase()))});console.log("not attached:",miss.join(" ; "));
const q=[];for(const l of window.NOE_SHORTHAND.split(/[;\r\n]+/)){const[s,n]=l.split("=");if(!n)continue;const k=s.replace("~","").toLowerCase();const e=g.entries.find(x=>x.name===n&&x.alias);if(!e)continue;const r=g.search(k,e.game==="2"?"2":"1",3).map(x=>x.name);if(!r.includes(n))q.push(k+"->"+r.join("|"))}console.log("search misses:",q.join(" ; ")||"none");
for(const k of "edc,ll,low life,mf,dot,bama,crit,stat stacking,zerker,howa,ls,hh,wander,starter".split(","))console.log(k,"->",g.search(k,"1",3).map(e=>e.name+"/"+e.cat).join(", "));console.log("ls in 2 ->",g.search("ls","2",2).map(e=>e.name).join(", "));
const t0=Date.now();let bad=0,lost=0;
const list=g.entries.filter(e=>e.cat==="build"||(e.alias&&e.tokens.some(t=>t.meta))).filter((e,i)=>i%2==process.argv[2]);
for(const e of list){const s=new Set();let ab=0,n=0;const forms=e.tokens.filter(t=>t.meta).map(t=>t.w);for(let i=0;i<90;i++){const r=g.generate({game:e.game==="2"?"2":"1",tone:["epic","mixed","silly"][i%3],cls:"any",chips:[e.id],avoid:[...s].slice(-6)});if(!r||!/^[A-Za-z]{3,23}$/.test(r.name)){bad++;continue}n++;if(!r.parts.some(p=>p.source&&p.source.id===e.id)){lost++;console.log("LOST",e.name,e.cat,r.name,r.template,r.parts.map(p=>p.word+":"+(p.source&&p.source.name)).join(", "))};s.add(r.name);if(forms.some(f=>r.name.includes(f)))ab++}
 console.log(e.name,"["+forms+"]",s.size+"/90 short "+Math.round(ab/n*100)+"%:",[...s].slice(0,7).join(" "))}
console.log({entries:list.length,bad,lost,ms:Date.now()-t0});
