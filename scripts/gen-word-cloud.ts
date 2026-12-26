import { TANAKH, localBook } from "@/lib/tanakh-local";
import { writeFileSync } from "fs";
const W="תורה שבת שלום אהבה אמת צדק חסד משפט ברכה קרבן מלך ארץ שמים מים אור אש לב נפש רוח דרך חכמה כבוד ברית בית בן צאן לחם יין שמן מזבח כהן נביא מצוה חג עולם יום לילה שמחה תפלה ישועה גשם זהב כסף עץ הר ים מדבר עיר".split(" ");
const n=new Map(W.map(w=>[w,0]));
for(const b of TANAKH) for(const ch of localBook(b.en)??[]) for(const v of ch){ for(const x of v.replace(/<[^>]+>/g," ").replace(/־/g," ").replace(/[\u0591-\u05C7]/g,"").split(/[^א-ת]+/)){ for(const w of W) if(x===w||(x.endsWith(w)&&/^[והבלכ]{1,2}$/.test(x.slice(0,-w.length)))) n.set(w,n.get(w)!+1);}}
const l=[...n].filter(x=>x[1]>8).sort((a,b)=>b[1]-a[1]); console.log(l.map(x=>x.join(":")).join(" "));
// הגדולות באמצע
const out:[string,number][]=[]; l.forEach((x,i)=>i%2?out.push(x):out.unshift(x));
writeFileSync("src/data/word-cloud.json",JSON.stringify(out));
