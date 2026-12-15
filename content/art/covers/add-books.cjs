const fs=require('fs');let s=fs.readFileSync('assemble.cjs','utf8');
const rows=fs.readFileSync('books.txt','utf8').trim().split(/\r?\n/).map(l=>l.split(' '));
const meta={IS:['yeshayahu','נַחֲמוּ נַחֲמוּ עַמִּי','5A1A24'],JR:['yirmiyahu','נְבוּאוֹת הַחֻרְבָּן וְהַנֶּחָמָה','14484A'],EZ:['yechezkel','מַרְאוֹת אֱלֹהִים','241C4A'],
HO:['trei-asar-1','תְּרֵי עָשָׂר','3A3020'],JL:['trei-asar-2','תְּרֵי עָשָׂר','3A3020'],AM:['trei-asar-3','תְּרֵי עָשָׂר','3A3020'],OB:['trei-asar-4','תְּרֵי עָשָׂר','3A3020'],JN:['trei-asar-5','תְּרֵי עָשָׂר','3A3020'],MI:['trei-asar-6','תְּרֵי עָשָׂר','3A3020'],NA:['trei-asar-7','תְּרֵי עָשָׂר','3A3020'],HB:['trei-asar-8','תְּרֵי עָשָׂר','3A3020'],ZP:['trei-asar-9','תְּרֵי עָשָׂר','3A3020'],HG:['trei-asar-10','תְּרֵי עָשָׂר','3A3020'],ZC:['trei-asar-11','תְּרֵי עָשָׂר','3A3020'],ML:['trei-asar-12','תְּרֵי עָשָׂר','3A3020'],
PS:['tehillim','שִׁירוֹת וְתִשְׁבָּחוֹת','1F3566'],PR:['mishlei','מוּסַר וְחָכְמָה','4A3416'],JB:['iyov','צַדִּיק וֶאֱמוּנָתוֹ','2A2A3A'],SS:['shir-hashirim','שִׁיר הַשִּׁירִים אֲשֶׁר לִשְׁלֹמֹה','5A2440'],RU:['rut','חֶסֶד וּמַלְכוּת','4A4A1A'],LM:['eicha','קִינוֹת עַל חֻרְבַּן יְרוּשָׁלַיִם','30201C'],EC:['kohelet','דִּבְרֵי חָכְמָה וְיִרְאַת ה׳','4A3416'],ES:['esther','מְגִלַּת הַנֵּס','3A1C50'],DN:['daniel','חֶזְיוֹנוֹת וְנִסִּים','1C2450'],
ER:['ezra-nechemya-1','שִׁיבַת צִיּוֹן','14484A'],NE:['ezra-nechemya-2','חוֹמוֹת יְרוּשָׁלַיִם','14484A'],CA:['divrei-hayamim-1','שַׁרְשֶׁרֶת הַדּוֹרוֹת','4A1C30'],CB:['divrei-hayamim-2','מַלְכוּת וּמִקְדָּשׁ','4A1C30'],
GN:['bereshit','מַעֲשֵׂה בְרֵאשִׁית וְהָאָבוֹת','1C2450'],EX:['shemot','מֵעַבְדוּת לְחֵרוּת','241C4A'],LV:['vayikra','תּוֹרַת הַקָּרְבָּנוֹת וְהַקְּדֻשָּׁה','5A1A24'],NU:['bamidbar','בְּמַסְעוֹת הַמִּדְבָּר','4A3416'],DT:['devarim','מִשְׁנֵה תוֹרָה','1F3566']};
const add=rows.filter(r=>meta[r[0]]).map(([c,src,he,n])=>{const [out,title,color]=meta[c],k=c.toLowerCase();
 return ` ${k}:{he:'${he.replace(/_/g,' ')}',title:'${title}',color:'${color}',gold:'B08D3C',tint:'EFEDE4',out:'${out}',src:'${src}',n:${n},dir:'${k}/'}`});
s=s.replace("src:'II_Kings',n:25,dir:'mb/'}};",()=>"src:'II_Kings',n:25,dir:'mb/'},\n"+add.join(',\n')+'};');
s=s.replace("REF=BK.src.replace('_',' ');","REF=BK.src.replace(/_/g,' ');");
s=s.replace(/^const PERAKIM=\[.*\];$/m,()=>`const PERAKIM=Array.from({length:176},(_,i)=>{let n=i+1,r='ק'.repeat(Math.floor(n/100));n%=100;if(n===15)return r+'טו';if(n===16)return r+'טז';return r+['','י','כ','ל','מ','נ','ס','ע','פ','צ'][Math.floor(n/10)]+['','א','ב','ג','ד','ה','ו','ז','ח','ט'][n%10]});`);
fs.writeFileSync('assemble.cjs',s);
let c=fs.readFileSync('cover.ps1','utf8').replace("-replace '-\\d+$',''","-replace '(-\\d+)+$',''");fs.writeFileSync('cover.ps1',c);
