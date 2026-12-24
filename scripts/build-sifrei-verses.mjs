// הרצה מתיקיית app: node scripts/build-sifrei-verses.mjs (דורש רשת; טקסט התנ״ך ״Tanach with Text Only״, נחלת הכלל)
// שלב 1: טקסט התנ״ך (ל-scratch). שלב 2: זיהוי כל ציטוט פסוק במאמרים → content/library/verses/<code>.json
import fs from "fs";
const L=f=>JSON.parse(fs.readFileSync("content/library/"+f+".json","utf8"));
const books=L("index").sections.flatMap(s=>s.books);
const cache=".cache-tanakh.json";let T=fs.existsSync(cache)?JSON.parse(fs.readFileSync(cache)):{};
const get=async b=>{if(T[b.code])return;for(let k=0;k<6;k++){try{const r=await fetch("https://www.sefaria.org/api/v3/texts/"+encodeURIComponent(b.en.replace(/_/g," "))+"?version=hebrew|"+encodeURIComponent("Tanach with Text Only"));if(r.ok){const j=await r.json();const t=j.versions?.[0]?.text;if(t?.length){T[b.code]=t;return}}}catch{}await new Promise(s=>setTimeout(s,1500*(k+1)))}console.log("FAIL",b.en)};
const q=[...books];await Promise.all([0,1,2].map(async()=>{while(q.length)await get(q.shift())}));fs.writeFileSync(cache,JSON.stringify(T));
console.log(books.map(b=>b.code+":"+(T[b.code]?.length)+"/"+Array.isArray(T[b.code]?.[0])).join(" "));
const FIN={ך:"כ",ם:"מ",ן:"נ",ף:"פ",ץ:"צ"};
const words=s=>s.replace(/<[^>]+>/g," ").replace(/\([^)]*\)|\{[^}]*\}|\[[^\]]*\]/g," ").replace(/[\u0591-\u05bd\u05bf-\u05c7]/g,"").replace(/[־\-–—]/g," ").replace(/ה[׳'](?=[\s״"»,.:;]|$)/g,"יהוה").replace(/השם/g,"יהוה").replace(/אלקי/g,"אלהי").replace(/[^א-ת\s]/g," ").split(/\s+/).filter(Boolean);
const sk=w=>{const r=w.replace(/[ךםןףץ]/g,c=>FIN[c]);return r[0]+r.slice(1).replace(/[וי]/g,"")};
const idx=new Map();// 3-gram → [code,ch,v,wordpos]
const VW={};
for(const b of books)(T[b.code]||[]).forEach((c,ci)=>c.forEach((v,vi)=>{const w=words(v).map(sk);VW[`${b.code}/${ci+1}/${vi+1}`]=w;for(let i=0;i+2<w.length;i++){const k=w[i]+" "+w[i+1]+" "+w[i+2];(idx.get(k)||idx.set(k,[]).get(k)).push([b.code,ci+1,vi+1,i])}}));
fs.mkdirSync("content/library/verses",{recursive:true});
let tot=0,hit=0,local=0;const per={};
for(const b of books){const d=L(b.code);const units=d.parashot.length?d.parashot.flatMap(p=>p.items.map(i=>({key:p.id,ch:i.ch,blocks:i.blocks}))):d.chapters.map(c=>({key:String(c.ch),ch:c.ch,blocks:c.blocks}));
 const out={};
 for(const u of units)for(const bl of u.blocks){for(const m of bl.x.matchAll(/«([^»]{6,400})»|״([^״]{6,300})״/g)){const raw=m[1]??m[2];const w=words(raw).map(sk);if(w.length<3)continue;tot++;
   let best=null;
   for(const[c,ch,v,pos]of idx.get(w[0]+" "+w[1]+" "+w[2])||[]){const vw=VW[`${c}/${ch}/${v}`];let n=3;while(n<w.length&&vw[pos+n]===w[n])n++;let full=n===w.length;let end=v;
     if(!full&&pos+n===vw.length){const nx=VW[`${c}/${ch}/${v+1}`]||[];let k=0;while(n+k<w.length&&nx[k]===w[n+k])k++;if(n+k===w.length){full=true;end=v+1}}
     const sc=(full?1000:0)+(c===b.code?200:0)+(c===b.code&&ch===u.ch?300:0)+n;if(full&&(!best||sc>best.sc))best={sc,c,ch,v,end,n:0};else if(full&&best&&sc===best.sc)best.n++}
   if(best&&(best.n===0||(best.c===b.code&&best.ch===u.ch))){hit++;if(best.c===b.code&&best.ch===u.ch)local++;out[raw]=`${best.c}.${best.ch}.${best.v}${best.end!==best.v?"-"+best.end:""}`}}}
 per[b.code]=Object.keys(out).length;fs.writeFileSync(`content/library/verses/${b.code}.json`,JSON.stringify(out))}
// שלב 3: פסוקים שמובאים בלי מירכאות (רצף של 5 מילים ומעלה שנמצא בפסוק אחד בלבד) → verse-runs.json, רק למפתח ״מאמרים על הפסוק״
const runs={};let rn=0;
for(const b of books){const d=L(b.code);const units=d.parashot.length?d.parashot.map(p=>[p.id,p.items.flatMap(i=>i.blocks)]):d.chapters.map(c=>[String(c.ch),c.blocks]);
 for(const[u,bl]of units)bl.forEach((x,at)=>{const w=words(x.x).map(sk);const got=new Set();
  for(let i=0;i+4<w.length;){let best=null,amb=false;
   for(const v0 of [w[i],/^[ובכלמשה]./.test(w[i])?w[i].slice(1):null]){if(!v0)continue;for(const[c,ch,v,pos]of idx.get(v0+" "+w[i+1]+" "+w[i+2])||[]){const vw=VW[c+"/"+ch+"/"+v];let n=3;while(i+n<w.length&&pos+n<vw.length&&vw[pos+n]===w[i+n])n++;if(n<5)continue;if(!best||n>best.n){best={n,r:c+"."+ch+"."+v};amb=false}else if(n===best.n&&best.r!==c+"."+ch+"."+v)amb=true}}
   if(best&&!amb){got.add(best.r);rn++}i+=best?best.n:1}
  if(got.size)runs[b.code+"/"+u+"/"+at]=[...got]})}
fs.writeFileSync("content/library/verse-runs.json",JSON.stringify(runs));console.log({runs:rn});
console.log({tot,hit,local});console.log(JSON.stringify(per));
