// Every capsule with every kind of must-include (skills, bosses, terms, voice lines...). Part 0-7, picks per tone, rolls per pick, seed
// One JSON line each: [game, class, ascendancy, tone, kind, pick, names, pick shown, capsule shown, both, empty, different, names without the pick, without the capsule, samples]
const g=require("./load.js"),part=+process.argv[2],PER=+process.argv[3]||1,ROLLS=+process.argv[4]||8;
const C=window.NOE_GAME_CLASSES,plain=a=>a.replace(/[@+]/g," ").trim().replace(/\s+/g," "),stem=w=>w.toLowerCase().replace(/([^s])s$/,"$1");
const words=n=>n.split(/(?=[A-Z])/).map(stem),set=l=>new Set(l.flatMap(w=>String(w).split(/[^A-Za-z]+/)).flatMap(words).filter(w=>w.length>2&&!/^(?:the|and|for|of)$/.test(w)));
let seed=(+process.argv[5]||0)+31+part*97;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
const jobs=[];for(const G of ["1","2"]){jobs.push([G,"any",""]);for(const c of C[G]){jobs.push([G,c.key,""]);for(const a of c.asc)jobs.push([G,c.key,plain(a)])}}
const kinds=[...new Set(g.entries.filter(e=>e.cat!=="class").map(e=>e.cat))];
const pool={};for(const G of ["1","2"])for(const k of kinds)pool[G+k]=g.entries.filter(e=>e.cat===k&&e.game!==(G==="1"?"2":"1")&&!e.hidden);

const near=new Map();
jobs.forEach(([G,cls,asc],i)=>{if(i%8!==part)return;const key=C[G].find(c=>c.key===cls),mine=set(asc?g.capsule(asc,G):cls==="any"?g.capsule("game "+G,G):[...g.capsule(cls,G),...key.asc.flatMap(a=>[plain(a),...g.capsule(plain(a),G)]),...g.gearOf(cls,G)]);
const nodes=g.passives(cls,G,asc);for(const k of kinds){const P=pool[G+k];if(!P.length)continue;for(const tone of ["epic","mixed","silly"])for(let q=0;q<PER;q++){const e=P[Math.floor(rnd()*P.length)];
const own=set([e.name,...e.tokens.map(t=>t.w)]);if(!near.has(G+e.id))near.set(G+e.id,set(g.around(e.id,G).flatMap(m=>[...m.n,...m.a,...m.who,...m.hues,...m.jokes])));const nr=near.get(G+e.id);
let n=0,u=0,c=0,b=0,fail=0;const names=[],un=[],cn=[];
for(let j=0;j<ROLLS;j++){const r=g.generate({game:G,cls,asc:asc||undefined,tone,chips:[e.id],avoid:names.slice(-8)});if(!r){fail++;continue}names.push(r.name);n++;const w=words(r.name);
const x=!!r.via&&r.tells===e.id||r.parts.some(p=>p.source&&p.source.id===e.id)||w.some(z=>own.has(z)||nr.has(z)),y=w.some(z=>mine.has(z)&&!own.has(z))||r.parts.some(p=>p.source&&!p.kin&&p.source.id!==e.id&&(p.source.cat==="class"||nodes.has(p.source.id)));u+=x;c+=y;b+=x&&y;if(!x)un.push(r.name);if(!y)cn.push(r.name+"~"+r.template)}
console.log(JSON.stringify([G,cls,asc,tone,k,e.name,n,u,c,b,fail,new Set(names).size,un.slice(0,2),cn.slice(0,3),names.slice(0,3)]))}}});
