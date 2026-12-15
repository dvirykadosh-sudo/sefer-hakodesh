const fs=require('fs');let s=fs.readFileSync('book-word.js','utf8').replace(/"Arial"/g,'"David"');
const ids=['Head','ChapterTitle','Mikra','EssayKicker','Essay','Heading3','TitleBig','TitleSub','TitleMid'];let n=0;
s=s.split('\n').map(l=>{const m=l.match(/^\$\{style\('(\w+)',/);if(m&&ids.includes(m[1])&&/\)\}\r?$/.test(l)&&!l.includes("'FrankRuehl'")){n++;return l.replace(/\)\}(\r?)$/,(a,r)=>",'FrankRuehl')}"+r)}return l}).join('\n');
fs.writeFileSync('book-word.js',s);console.log('patched',n);
