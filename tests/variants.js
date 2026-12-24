// The Taken? list: valid, different, and still with the pick
const g=require("./load.js");const f=n=>g.entries.find(e=>e.name===n);const T=Date.now();const S={};let n=0,bad=[],long=0,ms=0;
const near=(a,b)=>{const x=s=>s.replace(/_/g,"").replace(/^The(?=[A-Z])/,"").toLowerCase().replace(/(.)\1+/g,"$1");return x(b).startsWith(x(a))||x(a).startsWith(x(b))};
const own=g.ownWord("McFly");const sets=[["none","any",[]],["witch","witch",[]],["PL","any",[f("Private League").id]],["Cyclone","any",[f("Cyclone").id]],["McFly","any",[own.id]]];
while(Date.now()-T<20000){const [k,cls,chips]=sets[n%5],tone=["epic","mixed","silly"][n%3];const t=performance.now(),r=g.generate({game:n%2?"2":"1",cls,tone,chips,avoid:[]});ms+=performance.now()-t;n++;if(!r)continue;const s=S[k]=S[k]||{n:0,v:0,diff:0,none:0,few:0};s.n++;const d=r.variants.filter(v=>!near(r.name,v)).length;s.v+=r.variants.length;s.diff+=d;if(!d)s.none++;if(r.variants.length<4)s.few++;
 const low=r.variants.map(v=>v.toLowerCase()),once=x=>{const l=(x.match(/[A-Z][a-z]{3,}/g)||[]);return new Set(l).size===l.length};if(new Set(low).size<low.length)bad.push(r.name+" twice: "+r.variants);
 for(const v of r.variants){if(once(r.name)&&!once(v)&&!/^Your/.test(v)||/WhoSunken/.test(v))bad.push(r.name+" clumsy: "+v);if(!/^[A-Z][A-Za-z_]{2,22}$/.test(v)||v===r.name)bad.push(r.name+">"+v);if(k==="McFly"&&!v.replace(/_/g,"").toLowerCase().includes("mcfl"))bad.push(r.name+">"+v)}}
for(const k in S){const s=S[k];console.log(k,"different per name",(s.diff/s.n).toFixed(2),"of",(s.v/s.n).toFixed(2),"| none different",(100*s.none/s.n|0)+"%","| fewer than 4",(100*s.few/s.n|0)+"%")}
console.log("n",n,"ms",(ms/n).toFixed(1),"bad",bad.length,bad.slice(0,6).join(" "));
// Most of what is offered is a real other name: not a number on the end, a longer last letter or a vowel short
let real=0,all=0;const T2=Date.now(),kinds=["unique","boss","place","skill","card","base","notable"],es=g.entries.filter(e=>kinds.includes(e.cat)),flat=s=>s.replace(/_/g,"").toLowerCase(),plain=s=>flat(s).replace(/(.)\1+/g,"$1").replace(/[aeiou]/g,"");
while(Date.now()-T2<12000){const e=es[Math.floor(Math.random()*es.length)],r=g.generate({game:e.game==="b"?"1":e.game,cls:"any",tone:["epic","mixed","silly"][all%3],chips:[e.id],avoid:[]});if(!r)continue;for(const v of r.variants){all++;real+=!/_/.test(v)&&!/(?:One|Two|Three|Four)$/.test(v)&&plain(v)!==plain(r.name)}}
console.log("real others",(100*real/all).toFixed(0)+"%","bad",real/all<0.72?1:0);
