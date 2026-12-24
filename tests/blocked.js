// Blocked words never appear, and harmless ones are not blocked
const g=require("./load.js");const hits=g.entries.filter(e=>g.blocked(e.full)||e.tokens.some(t=>g.blocked(t.w)));console.log("game words caught:",hits.map(e=>e.name+":"+e.tokens.filter(t=>g.blocked(t.w)).map(t=>t.w)).join(", ")||"none");
const yes=["Trump","trump","TRUMP","ElonMusk","elon musk","Epstein","TrumpsBane","McTrump","Hitler","bin laden","PutinDidIt"],no=["Trumpet","Musket","Melon","Muskrat","Nazir","Bundle","Maori","Modifier","Therapist","NightGigs","Tyranny","Assassin","McFly","Slave","Stalinger"];
console.log("should block, didn't:",yes.filter(x=>!g.blocked(x)).join()||"none","| shouldn't, did:",no.filter(x=>g.blocked(x)).join()||"none","| own Trump:",g.ownWord("trump"),"own Trumpet:",!!g.ownWord("trumpet"));
let n=0,leak=[],nul=0;const T=Date.now();while(Date.now()-T<20000){n++;const o={game:n%2?"1":"2",cls:"any",tone:["epic","mixed","silly"][n%3],chips:[],avoid:[]};const r=g.generate(o);if(!r){nul++;continue}const v=g.vaal(r.name,{...o,from:r});for(const x of [r.name,...r.variants,v?v.name:""])if(g.blocked(x))leak.push(x)}
console.log("rolls",n,"no name",nul,"leaks",leak.length,leak.slice(0,5).join());
