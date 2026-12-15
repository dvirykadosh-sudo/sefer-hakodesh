// ===== Word: מבנה לפי ספרי הדוגמה =====
const cp=require('child_process');
const VOL=+process.env.VOL||0;
const volName=VOL?`חלק ${PERAKIM[VOL-1]}`:'ספר שלם';
const range=chapters.length>1?`פרקים ${chapters[0].p} – ${chapters.at(-1).p}`:`פרק ${chapters[0].p}`;
const OUT=(process.env.NAME||BK.out+(VOL?'-'+VOL:''));
fs.mkdirSync('covers',{recursive:true});
const firstVerse=chapters[0].verses[0].split(' ').slice(0,6).join(' ').replace(/[:׃]/g,'');
const cfg={color:BK.color,name:BK.he,tagline:TITLE,verse:firstVerse,vol:volName,range:`${BK.he}   ${range}`,cover:`${process.cwd()}\\covers\\${OUT}.png`,frame:`${process.cwd()}\\covers\\${OUT}-frame.png`};
fs.writeFileSync(`covers/${OUT}.json`,JSON.stringify(cfg));
cp.execFileSync('powershell',['-NoProfile','-ExecutionPolicy','Bypass','-File','cover.ps1',`covers\\${OUT}.json`],{stdio:'inherit'});

const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const run=(t,rpr='')=>`<w:r><w:rPr>${rpr}<w:rtl/></w:rPr><w:t xml:space="preserve">${esc(t.replace(/[«»]/g,'"'))}</w:t></w:r>`;
const sz=n=>`<w:sz w:val="${n}"/><w:szCs w:val="${n}"/>`;
const B='<w:b/><w:bCs/>';
const para=(runs,style,ppr='')=>`<w:p><w:pPr><w:pStyle w:val="${style}"/>${ppr}<w:bidi/></w:pPr>${runs}</w:p>`;
const P=(t,s)=>para(run(t),s);
// מקורות בסוגריים בכתב קטן
const rich=t=>t.split(/(\([^()]{2,90}\))/).filter(Boolean).map((x,i)=>/^\(.*\)$/.test(x)?run(x,sz(17)):run(x)).join('');

const PW=481.9,PH=680.3,EMU=12700;
const picture=(rid,id)=>{const cx=Math.round(PW*EMU),cy=Math.round(PH*EMU);return `<w:r><w:drawing><wp:anchor distT="0" distB="0" distL="0" distR="0" simplePos="0" relativeHeight="0" behindDoc="1" locked="0" layoutInCell="1" allowOverlap="1"><wp:simplePos x="0" y="0"/><wp:positionH relativeFrom="page"><wp:posOffset>0</wp:posOffset></wp:positionH><wp:positionV relativeFrom="page"><wp:posOffset>0</wp:posOffset></wp:positionV><wp:extent cx="${cx}" cy="${cy}"/><wp:wrapNone/><wp:docPr id="${id}" name="p${id}"/><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic><pic:nvPicPr><pic:cNvPr id="${id}" name="p${id}.png"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="${rid}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:anchor></w:drawing></w:r>`};

// ---- כותרות רצות
const series=`ספר ${BK.he}`;
const W2=W;
const xml=(tag,c)=>`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:${tag} ${W2}>${c}</w:${tag}>`;
const fld=(i,ph)=>`<w:r><w:rPr><w:rtl/></w:rPr><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:instrText xml:space="preserve"> ${i} </w:instrText></w:r><w:r><w:fldChar w:fldCharType="separate"/></w:r><w:r><w:rPr><w:rtl/></w:rPr><w:t>${ph||' '}</w:t></w:r><w:r><w:fldChar w:fldCharType="end"/></w:r>`;
const headers={},refs=[];
const addPart=(kind,name,body)=>{const rid='r_'+name;headers[name]={kind,rid,body};return rid};
const headLine=left=>`<w:p><w:pPr><w:pStyle w:val="Head"/><w:bidi/></w:pPr>${left}${'<w:r><w:rPr><w:rtl/></w:rPr><w:tab/></w:r>'}${run('❧  '+series,B+sz(26)+`<w:color w:val="7F7A70"/>`)}</w:p>`;
const emptyHdr=addPart('hdr','header_empty','<w:p/>');
const footer=addPart('ftr','footer1',`<w:p><w:pPr><w:pStyle w:val="Foot"/><w:bidi/></w:pPr>${run('☙  ')}${fld('PAGE','1')}${run('  ❧')}</w:p>`);
const emptyFtr=addPart('ftr','footer_empty','<w:p/>');

// ---- מקטעים
const sect=({h=emptyHdr,f=footer,type='nextPage',cols=1,first=false,start})=>`<w:sectPr><w:headerReference w:type="default" r:id="${h}"/><w:footerReference w:type="default" r:id="${f}"/><w:type w:val="${type}"/><w:pgSz w:w="9638" w:h="13606"/><w:pgMar w:top="1304" w:bottom="1134" w:left="1134" w:right="1134" w:header="624" w:footer="510" w:gutter="0"/>${start?`<w:pgNumType w:start="${start}"/>`:''}<w:cols w:num="${cols}" w:space="454"/><w:bidi/></w:sectPr>`;
const endSect=o=>`<w:p><w:pPr>${sect(o)}</w:pPr></w:p>`;

let body='';
// כריכה
body+=`<w:p><w:pPr>${sect({f:emptyFtr})}</w:pPr>${picture('rCover',1)}</w:p>`;
// שער
body+=`<w:p><w:pPr><w:pStyle w:val="TitleSmall"/><w:bidi/></w:pPr>${picture('rFrame',2)}</w:p>`
 +P(BK.he,'TitleBig')+P(TITLE,'TitleSub')+P('ליקוט מפרשים, מדרשי חז״ל ומאמרים','TitleSmall')+P('❦','Orn')
 +P(`על פי סדר הפרקים – ${BK.he}`,'TitleMid')+P(volName,'TitleMid')+P(range,'TitleMid')+P('תשפ״ז','TitleSmall')
 +endSect({f:emptyFtr});
// תוכן עניינים
body+=P('תוכן העניינים','ChapterTitle')+`<w:p><w:pPr><w:bidi/></w:pPr><w:r><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:instrText xml:space="preserve"> TOC \\o "1-2" \\h \\z </w:instrText></w:r><w:r><w:fldChar w:fldCharType="separate"/></w:r><w:r><w:t> </w:t></w:r><w:r><w:fldChar w:fldCharType="end"/></w:r></w:p>`+endSect({});

let id=10;
chapters.forEach((c,i)=>{
 const hv=addPart('hdr','header_v'+i,headLine(run(`פרק ${c.p}`,B)));
 const hm=addPart('hdr','header_m'+i,headLine(run(`פרק ${c.p}  ✦  `,B)+fld('STYLEREF "Essay Title"')));
 // כותרת הפרק
 body+=P(`❧  פרק ${c.p}  ☙`,'ChapterTitle')+endSect({h:hv});
 // נוסח הפרק בשתי עמודות
 body+=para(c.verses.map((v,k)=>run(`(${PERAKIM[k]||gem(k+1)}) `,sz(15))+run(v.replace(/\s*[:׃]*$/,':')+' ')).join(''),'Mikra',`<w:sectPr><w:headerReference w:type="default" r:id="${hv}"/><w:footerReference w:type="default" r:id="${footer}"/><w:type w:val="continuous"/><w:pgSz w:w="9638" w:h="13606"/><w:pgMar w:top="1304" w:bottom="1134" w:left="1134" w:right="1134" w:header="624" w:footer="510" w:gutter="0"/><w:cols w:num="2" w:space="454"/><w:bidi/></w:sectPr>`);
 body+=endSect({h:hv,type:'continuous'});
 // מאמרים
 const lines=[...c.essays,...c.extra];
 let firstEssay=true,num=0,opening=[];
 const out=[];
 for(let k=0;k<lines.length;k++){const l=lines[k];
  if(l.startsWith('= '))continue;
  if(l==='## פתיחה'){for(k++;k<lines.length&&!lines[k].startsWith('## ');k++)opening.push(lines[k]);k--;continue}
  if(l.startsWith('## ')&&l!=='## סיכום'){
   const isEssay=l.startsWith('## מאמר');
   const title=l.slice(3).replace(/^מאמר[^:]*:\s*/,'');
   const subs=[];for(let j=k+1;j<lines.length&&!lines[j].startsWith('## ');j++)if(lines[j].startsWith('### '))subs.push(lines[j].slice(4).replace(/[?.:]$/,''));
   out.push(P(`פרק ${c.p}  ✦  ${isEssay?'מאמר '+(PERAKIM[num++]||num):'ליקוט'}`,'EssayKicker'),P(title,'Essay'),P('❦ ❧','Orn'));
   if(isEssay&&subs.length)out.push(P(`במאמר זה נעסוק: ${subs.join(' • ')}.`,'Intro'));
   if(firstEssay&&opening.length){out.push(P('פתיחה לפרק','Heading3'),...opening.map(x=>para(rich(x),'Normal')));if(subs.length)out.push(P('❦','Orn'))}
   firstEssay=false;continue}
  if(l==='## סיכום'){out.push(P('סיכום הפרק','Heading3'));continue}
  if(l.startsWith('### '))out.push(P(l.slice(4),'Heading3'));
  else if(l.startsWith('V '))out.push(P(l.slice(2),'Verse'));
  else if(l.startsWith('C ')){const j=l.indexOf('|');out.push(para(run(l.slice(2,j)+': ',B)+run(l.slice(j+1)),'Comment'))}
  else if(l.startsWith('S '))out.push(P(l.slice(2),'Source'));
  else if(l.startsWith('Q '))out.push(P(l.slice(2),'Passage'));
  else if(l.startsWith('> '))out.push(para(run('המסר: ',B)+rich(l.slice(2).replace(/^המסר:\s*/,'')),'Moral'));
  else if(l.startsWith('• '))out.push(P(l,'ListItem'));
  else out.push(para(rich(l),'Normal'));
 }
 body+=out.join('')+(i<chapters.length-1?endSect({h:hm}):sect({h:hm}));
});
function gem(n){const h=['','ק','ר'][Math.floor(n/100)],t=n%100;const s=t===15?'טו':t===16?'טז':['','י','כ','ל','מ','נ','ס','ע','פ','צ'][Math.floor(t/10)]+['','א','ב','ג','ד','ה','ו','ז','ח','ט'][t%10];return h+s}

const style=(id,nm,size,rpr='',ppr='',font)=>`<w:style w:type="paragraph" w:styleId="${id}"><w:name w:val="${nm}"/>${id==='Normal'?'':'<w:basedOn w:val="Normal"/><w:next w:val="Normal"/>'}<w:pPr>${ppr}</w:pPr><w:rPr>${font?`<w:rFonts w:ascii="${font}" w:hAnsi="${font}" w:cs="${font}"/>`:''}${rpr}${sz(size)}</w:rPr></w:style>`;
const C='<w:jc w:val="center"/>';
const rule=(side,w=8,space=8)=>`<w:${side} w:val="single" w:sz="${w}" w:space="${space}" w:color="8C8676"/>`;
const styles=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles ${W}><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/><w:rtl/><w:lang w:bidi="he-IL"/></w:rPr></w:rPrDefault></w:docDefaults>
${style('Normal','Normal',27,'','<w:bidi/><w:spacing w:after="40" w:line="247" w:lineRule="auto"/><w:ind w:firstLine="340"/><w:jc w:val="both"/>')}
${style('Head','Head',22,'',`<w:pBdr><w:bottom w:val="thickThinSmallGap" w:sz="12" w:space="4" w:color="8C8676"/></w:pBdr><w:tabs><w:tab w:val="right" w:pos="7370"/></w:tabs><w:spacing w:after="0"/><w:ind w:firstLine="0"/><w:jc w:val="left"/>`,'FrankRuehl')}
${style('Foot','Foot',24,B,C+'<w:ind w:firstLine="0"/>')}
${style('ChapterTitle','heading 1',56,B,`<w:keepNext/><w:spacing w:before="480" w:after="480"/><w:ind w:firstLine="0"/>${C}<w:outlineLvl w:val="0"/>`,'FrankRuehl')}
${style('Mikra','Mikra',30,B,'<w:spacing w:after="0" w:line="259" w:lineRule="auto"/><w:ind w:firstLine="0"/>','FrankRuehl')}
${style('EssayKicker','Essay Kicker',24,B,`<w:pageBreakBefore/><w:keepNext/><w:spacing w:before="600" w:after="60"/><w:ind w:firstLine="0"/>${C}`,'FrankRuehl')}
${style('Essay','Essay Title',48,B,`<w:keepNext/><w:spacing w:after="60"/><w:ind w:firstLine="0"/>${C}<w:outlineLvl w:val="1"/>`,'FrankRuehl')}
${style('Orn','Ornament',30,'<w:color w:val="7F7A70"/>',`<w:keepNext/><w:ind w:firstLine="0"/>${C}`)}
${style('Intro','Intro',26,'',`<w:pBdr>${rule('top')}${rule('bottom')}</w:pBdr><w:spacing w:before="200" w:after="240"/><w:ind w:start="340" w:end="340" w:firstLine="0"/>${C}`)}
${style('Heading3','heading 3',31,B,`<w:keepNext/><w:spacing w:before="280" w:after="100"/><w:ind w:firstLine="0"/>${C}`,'FrankRuehl')}
${style('Moral','Moral',26,'',`<w:pBdr>${rule('top',4,6)}${rule('bottom',4,6)}</w:pBdr><w:spacing w:before="160" w:after="200"/><w:ind w:firstLine="0"/>`)}
${style('Verse','Verse',27,B,'<w:keepNext/><w:spacing w:before="200" w:after="60"/><w:ind w:firstLine="0"/>','FrankRuehl')}
${style('Comment','Commentary Text',22,'','<w:ind w:start="284" w:firstLine="0"/>')}
${style('Source','Source',22,B,'<w:keepNext/><w:spacing w:before="160" w:after="40"/><w:ind w:firstLine="0"/>')}
${style('Passage','Passage',23,'','<w:ind w:start="227" w:end="227" w:firstLine="0"/>')}
${style('ListItem','List Item',27,'','<w:ind w:start="567" w:hanging="283"/>')}
${style('TitleBig','Title Big',110,B,`<w:spacing w:before="1700" w:after="120"/><w:ind w:firstLine="0"/>${C}`,'FrankRuehl')}
${style('TitleSub','Title Sub',36,B,`<w:spacing w:after="120"/><w:ind w:start="680" w:end="680" w:firstLine="0"/>${C}`,'FrankRuehl')}
${style('TitleMid','Title Mid',32,B,`<w:spacing w:after="40"/><w:ind w:firstLine="0"/>${C}`,'FrankRuehl')}
${style('TitleSmall','Title Small',24,'',`<w:spacing w:before="200" w:after="200"/><w:ind w:firstLine="0"/>${C}`)}
${style('TOC1','toc 1',28,B,'<w:tabs><w:tab w:val="right" w:leader="dot" w:pos="7360"/></w:tabs><w:spacing w:before="160" w:after="0"/><w:ind w:firstLine="0"/>')}
${style('TOC2','toc 2',24,'','<w:tabs><w:tab w:val="right" w:leader="dot" w:pos="7360"/></w:tabs><w:ind w:start="284" w:firstLine="0"/><w:spacing w:after="0"/>')}
</w:styles>`;
const rel=(id,type,t)=>`<Relationship Id="${id}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/${type}" Target="${t}"/>`;
const rels=x=>`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${x}</Relationships>`;
const parts=Object.entries(headers);
const ct=k=>`application/vnd.openxmlformats-officedocument.wordprocessingml.${k}+xml`;
const files={
'[Content_Types].xml':`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="png" ContentType="image/png"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="${ct('document.main')}"/><Override PartName="/word/styles.xml" ContentType="${ct('styles')}"/><Override PartName="/word/settings.xml" ContentType="${ct('settings')}"/>${parts.map(([n,p])=>`<Override PartName="/word/${n}.xml" ContentType="${ct(p.kind==='hdr'?'header':'footer')}"/>`).join('')}</Types>`,
'_rels/.rels':rels(rel('rId1','officeDocument','word/document.xml')),
'word/_rels/document.xml.rels':rels(rel('rId1','styles','styles.xml')+rel('rId2','settings','settings.xml')+rel('rCover','image','media/cover.png')+rel('rFrame','image','media/frame.png')+parts.map(([n,p])=>rel(p.rid,p.kind==='hdr'?'header':'footer',n+'.xml')).join('')),
'word/styles.xml':styles,
'word/settings.xml':`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:settings ${W}><w:updateFields w:val="false"/></w:settings>`,
'word/media/cover.png':fs.readFileSync(cfg.cover),
'word/media/frame.png':fs.readFileSync(cfg.frame),
'word/document.xml':`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document ${W}><w:body>${body}</w:body></w:document>`};
for(const [n,p] of parts)files[`word/${n}.xml`]=xml(p.kind,p.body);
