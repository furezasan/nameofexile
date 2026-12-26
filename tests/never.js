// Never include holds in rolls, Vaal and variants. Part 0-3
const g=require("./load.js"),part=+process.argv[2];const f=(n,c)=>{const e=g.entries.find(e=>e.name===n&&(!c||e.cat===c));if(!e)throw new Error(n);return e.id};
const PL=f("Private League");const S=[[["Kitava"],[]],[["feet"],[]],[["the"],[]],[["Kitava","Totem","Skill Issue","Died"],[PL]],[["Private League"],[f("Cyclone","skill")]],[["Chaos Inoculation"],[]],[["Atziri"],[PL]],[["rat"],[]]];
const T=g.clock(),lim=24000;const st=S.map(()=>({n:0,nul:0,leak:0,vleak:0,varleak:0,vnul:0,ms:0,worst:0}));const ex=[];
while(g.clock()-T<lim)S.forEach(([nv,ch],i)=>{const s=st[i],never=nv.map(n=>{const e=g.entries.find(e=>e.name===n);return e&&i!==1&&i!==2?e.id:n});const tone=["epic","mixed","silly"][s.n%3],t=performance.now();const game=s.n%2?"1":"2";
 const r=g.generate({game,cls:s.n%4?"any":"witch",tone,chips:ch,never,avoid:[]});const d=performance.now()-t;s.ms+=d;s.worst=Math.max(s.worst,d);s.n++;if(!r){s.nul++;return}
 const re=[/kit(t)?ava/i,/Feet/,/The(?=[A-Z]|$)/,/kitava|totem|skillissue/i,/PrivateLeague|PL(?=[A-Z][a-z]|$)|PrivLeague/,/chaosinoc|CI(?=[A-Z][a-z]|$)/,/atziri/i,/Rat(s)?(?=[A-Z]|$)/,/cyclone/i][i];
 if(re.test(r.name)){s.leak++;ex.push(nv+">"+r.name)}if(r.variants.some(v=>re.test(v.replace(/_/g,""))))s.varleak++;
 const v=g.vaal(r.name,{game,cls:"any",from:r,never});if(!v)s.vnul++;else if(re.test(v.name)){s.vleak++;ex.push(nv+" vaal>"+v.name)}});
S.forEach(([nv,ch],i)=>{const s=st[i];console.log(nv.join("+"),ch.length?"with pick":"",JSON.stringify({...s,ms:+(s.ms/s.n).toFixed(1)}))});console.log(ex.slice(0,12).join(" | "));
