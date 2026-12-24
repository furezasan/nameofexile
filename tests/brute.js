// Rolls names over every class, ascendancy, tone and kind of pick and looks for what is always wrong: crashes, undefined, wrong pieces to pick,
// kept words lost, rows and patterns that do not fit the name. node tests/brute.js [part] [seconds]
const g=require("./load.js"),part=+process.argv[2]||0,MS=(+process.argv[3]||45)*1000,T=Date.now();
const C=window.NOE_GAME_CLASSES,plain=a=>a.replace(/[@+]/g," ").trim().replace(/\s+/g," "),jobs=[];
for(const G of["1","2"]){jobs.push([G,"any",null]);for(const c of C[G]){jobs.push([G,c.key,null]);for(const a of c.asc)jobs.push([G,c.key,plain(a)])}}
const R=a=>a[Math.floor(Math.random()*a.length)],cats={};for(const e of g.entries)if(!e.hidden)(cats[e.cat]=cats[e.cat]||[]).push(e);const K=Object.keys(cats),OWN=["McFly","good","WasI","JJ","mageblood","Grimbeard"];
const GL="Of|The|In|An|A|To|And|For|From|On|At|My|Is|With|By|I|Or|Your|Im",flat=s=>s.toLowerCase().replace(/[^a-z]/g,"");
const f={},add=(k,r,x)=>{const o=f[k]=f[k]||{n:0,t:{},ex:[]};o.n++;o.t[r.template]=(o.t[r.template]||0)+1;if(o.ex.length<400)o.ex.push([r.template,r.name,x||""])};let n=0,locks=0,vaals=0;
const small=/^(?:The|An?|Of|In|On|To|And|Or|But|My|Your|Me|I|Is|It|Its|For|With|No|Not|At|By|Be|Was|Are|Am|So|As|If|We|You|He|She|This|That|From|His|Her|Our|Us)$/;
const camel=s=>s.match(/[A-Z]?[a-z]+|[A-Z]+(?![a-z])/g)||[];
function check(r,o){
 const nm=r.name,ex=k=>JSON.stringify(o.chips.map(i=>(g.byId.get(i)||{}).name))+" "+(k||"");
 if(/undefined|NaN|null(?![a-z])/.test((r.parts||[]).reduce((s,p)=>p.source&&p.word&&p.whole?s.split(p.word).join(" "):s,nm)))add("UNDEFINED",r,ex());if(!/^[A-Za-z]{3,23}$/.test(nm))add("odd letters or length",r,ex());
 if(new RegExp("(?:Of|The|An|And|For|From|My|Your|With|Or)$").test(nm)&&!/told-(?:line|voice|picked)|quote/.test(r.template))add("ends on a small word",r,ex());
 if(!/^MyMy/.test(nm)&&/(?:The|My|Your|Our)(?:The|My|Your|Our|An|A)(?=[A-Z])|(?:Of|For|With|From|To)(?:Of|For|With|From|To)(?=[A-Z])/.test(nm))add("two small words clash",r,ex());
 if(/(?:^|[a-z])A(?:[AEIO][a-z])/.test(nm)&&!/(?:One|Once|Eu|Uni)/.test(nm))add("a before a vowel",r,ex());if(/(?:^|[a-z])An(?=[BCDFGJKLMNPQRSTVWXYZ][a-z])/.test(nm))add("an before a consonant",r,ex());
 const cw=camel(nm);for(let i=1;i<cw.length;i++)if(cw[i].length>2&&cw[i].toLowerCase()===cw[i-1].toLowerCase())add("same word twice in a row",r,ex());
 if(/(?:Of|For|With|From|To)(?:They|We|He|She|I)$/.test(nm))add("of they",r,ex());
 // pieces to pick
 const s=g.segments(r,[]);if(s.map(x=>x.w).join("")!==nm)add("pieces do not make the name",r,JSON.stringify(s));
 for(const x of s)if(!x.plain){if(new RegExp("^(?:"+GL+")(?=[A-Z][a-z]|(?<=[a-z])[A-Z])").test(x.w)&&!o.chips.some(i=>(g.byId.get(i)||{}).name===x.w))add("small word stuck to a pick",r,x.w);if(new RegExp("^(?:"+GL+"|IA)$").test(x.w))add("small word can be picked",r,x.w);else if(x.w.length<2)add("one letter can be picked",r,x.w);else if(camel(x.w).length>1&&!g.entries.some(e=>flat(e.name)===flat(x.w)||flat(e.name)+"s"===flat(x.w)||flat(e.name)===flat(x.w)+"s")&&!OWN.includes(x.w)&&!/McFly|WasI/.test(x.w))add("two words in one pick",r,x.w);if(/^[a-z]/.test(x.w))add("pick starts small",r,x.w)}
 // rows
 const ps=(r.parts||[]).filter(p=>p.source&&p.word),lit=(r.pattern||"").replace(/\{[^}]*\}/g," ");
 if(!/^(?:remix|mix-overlap)$/.test(r.template)&&!ps.some(p=>p.source.cat==="quote")){let rest=nm;for(const p of ps.slice().sort((a,b)=>b.word.length-a.word.length))rest=rest.split(p.word).join(" ");if(!r.pattern&&camel(rest).some(w=>w.length>2&&!small.test(w)))add("word not explained",r,JSON.stringify(ps.map(p=>p.word)))}
 if(ps.some(p=>p.source.cat==="quote")&&!r.pattern&&r.template!=="remix"){let rest=nm;for(const p of ps.slice().sort((a,b)=>b.word.length-a.word.length))rest=rest.split(p.word).join(" ");if(camel(rest).some(w=>w.length>2&&!small.test(w)))add("word not explained beside a line",r,rest.trim()+" | "+ps.map(p=>p.word))}
 if(!ps.length&&!r.pattern)add("nothing explained",r);
 for(const p of ps){if(!nm.includes(p.word)&&!nm.toLowerCase().includes(flat(p.word)))if(r.template!=="remix")add("row for a word not in the name",r,p.word+" < "+p.source.name);
  if(r.pattern&&p.word.length>3&&camel(lit).includes(p.word))add("pattern repeats a row",r,r.pattern);
  if(p.source.cat==="quote"&&!p.kin&&!flat((g.byId.get(p.source.id).desc||"")).includes(flat(p.word))&&r.template!=="remix"){const q=flat(g.byId.get(p.source.id).name),miss=camel(p.word).filter(w=>w.length>3&&!q.includes(flat(w).slice(0,Math.max(3,flat(w).length-2))));if(miss.filter(w=>!small.test(w)&&!ps.some(x=>x!==p&&x.word.includes(w))).length&&r.template!=="quote-twist")add("line credited for a word it lacks",r,miss+" < "+p.source.name)}}
 if(r.pattern&&/undefined|\bnull\b|[\u0001\u0002\ue000-\uf8ff]|\{\}|  /.test(r.pattern))add("broken pattern",r,r.pattern);
 if(r.pattern&&/\}[a-z]{3,}/.test(r.pattern)===false&&/[a-z][A-Z]/.test(lit))add("pattern words run together",r,r.pattern);
 const seen=new Set;for(const p of ps){const k=p.word+"|"+p.source.id;if(seen.has(k)&&!/mix-(?:echo|mirror|count|beat)|doubled/.test(r.template)&&p.source.cat!=="quote")add("same row twice",r,p.word);seen.add(k)}
 for(const v of r.variants||[])if(!/^[A-Za-z_]{3,23}$/.test(v)||v===nm)add("bad alternative",r,v);
 return s}
if(/\(\?<[=!]/.test(["generator","app","themes"].map(f=>require("fs").readFileSync(__dirname+"/../js/"+f+".js","utf8")).join("")))add("CRASH",{template:"-",name:"a lookbehind: Safari before 16.4 can't read it"});
let i=part;while(Date.now()-T<MS){const [G,cls,asc]=jobs[(i*7+part)%jobs.length],np=[0,0,0,1,1,2][(i>>1)%6],chips=[];for(let k=0;k<np;k++){const e=Math.random()<0.12?g.ownWord(R(OWN)):R(cats[R(K)]);if(e&&(e.game==="b"||e.game===G||e.cat==="own"))chips.push(e.id)}
 const o={game:G,cls,asc:asc||undefined,tone:["mixed","epic","silly"][i%3],chips:[...new Set(chips)],avoid:[]};i++;let r;
 try{r=g.generate(o)}catch(e){add("CRASH",{template:"-",name:e.message},JSON.stringify(o.chips.map(i=>g.byId.get(i).name))+String(e.stack).split("\n")[1]);continue}
 n++;if(!r){add("no name",{template:"-",name:G+cls+(asc||"")},JSON.stringify(o.chips.map(i=>g.byId.get(i).name)));continue}
 let s;try{s=check(r,o)}catch(e){add("CRASH in pieces",r,e.message+String(e.stack).split("\n")[1]);continue}
 if(i%4===0){const b=s.filter(x=>!x.plain);if(b.length>1){const p=R(b);locks++;try{const l=g.generate({...o,from:r,locks:[{w:p.w,id:p.id}]});if(!l)add("keeping gives nothing",r,p.w);else{if(!l.name.includes(p.w))add("kept word lost",r,p.w+" -> "+l.name);check(l,o)}}catch(e){add("CRASH when keeping",r,p.w+" "+e.message+String(e.stack).split("\n")[1])}}}
 if(i%9===0){vaals++;try{const v=g.vaal(r.name,{...o,from:r,locks:[]});if(!v||!v.name)add("vaal gives nothing",r);else{if(!/^[A-Za-z_]{1,23}$/.test(v.name))add("vaal odd name",r,v.name);if(!(v.notes||[]).length||v.notes.some(x=>!x||/undefined|\bnull\b|NaN/.test(x)))add("vaal note",r,JSON.stringify(v.notes));if(g.segments(v,[]).map(x=>x.w).join("")!==v.name)add("vaal pieces",r,v.name)}}catch(e){add("CRASH in vaal",r,e.message+String(e.stack).split("\n")[1])}}
}
const HARD=["UNDEFINED","CRASH","CRASH in pieces","CRASH when keeping","CRASH in vaal","odd letters or length","no name","pieces do not make the name","small word stuck to a pick","small word can be picked","one letter can be picked","pick starts small","nothing explained","broken pattern","pattern words run together","pattern repeats a row","row for a word not in the name","same row twice","word not explained","bad alternative","keeping gives nothing","kept word lost","vaal gives nothing","vaal odd name","vaal note","vaal pieces","two small words clash","an before a consonant"];let bad=0;
for(const k of HARD)if(f[k]){bad+=f[k].n;console.log(k+": "+f[k].n+"  "+f[k].ex.slice(0,6).map(x=>x.join(" | ")).join("  //  "))}
// one odd name in thousands is the game's own wording; anything more is a mistake of ours
console.log("names",n,"kept",locks,"vaal",vaals,"bad",bad);
if(bad>Math.max(1,n/1000)||["UNDEFINED","CRASH","CRASH in pieces","CRASH when keeping","CRASH in vaal","pieces do not make the name"].some(k=>f[k]))process.exit(1);
