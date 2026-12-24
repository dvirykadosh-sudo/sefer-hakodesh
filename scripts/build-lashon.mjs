// בונה את content/lashon/tanakh-words.json מקובץ JSON של התנ״ך המנוקד ({ספר: {t: [פרקים][פסוקים]}}).
// הרצה מתיקיית app:  node scripts/build-lashon.mjs <path-to-tanakh.json>
import fs from "node:fs";
const t=JSON.parse(fs.readFileSync(process.argv[2]));
const bare=s=>s.replace(/[\u0591-\u05c7]/g,"");
const W={};const T=["Genesis","Exodus","Leviticus","Numbers","Deuteronomy"];
Object.entries(t).sort((a,b)=>(T.indexOf(a[0])+6)%6-(T.indexOf(b[0])+6)%6);
const order=[...T,...Object.keys(t).filter(b=>!T.includes(b))];
for(const b of order)t[b].t.forEach((c,ci)=>c.forEach((v,vi)=>{for(let w of v.replace(/<[^>]+>/g," ").replace(/&[a-z]+;/g," ").replace(/\{[פס]\}|\([^)]*\)/g," ").replace(/[\[\]]/g,"").split(/[\s־׀]+/)){w=w.replace(/[^\u05b0-\u05ea]/g,"").replace(/[\u05bd\u05be\u05c0\u05c3\u05c6]/g,"");const k=bare(w);if(!k)continue;const e=W[k]??={n:0,p:{},f:0,l:0};e.n++;e.p[w]=(e.p[w]||0)+1;const ti=T.indexOf(b);if(ti>=0){const r=`${ti}.${ci+1}.${vi+1}`;e.f||=r;e.l=r}}}));
const out={};let amb=0;for(const[k,e]of Object.entries(W)){const[b,n]=Object.entries(e.p).sort((x,y)=>y[1]-x[1])[0];const sure=n/e.n>=.6;if(!sure)amb++;out[k]=[b.normalize("NFC")===k?0:b,e.n,...(e.f?[e.f,...(e.l!==e.f?[e.l]:[])]:[])]}
fs.mkdirSync("content/lashon",{recursive:true});fs.writeFileSync("content/lashon/tanakh-words.json",JSON.stringify(out));
console.log(Object.keys(out).length,amb,fs.statSync("content/lashon/tanakh-words.json").size,out["בראשית"],out["ברא"],Object.values(out).filter(x=>x[1]===1).length);
