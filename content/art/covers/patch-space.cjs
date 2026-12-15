const fs=require('fs');let s=fs.readFileSync('book-word.js','utf8');
// body: one fixed line height so lines with nikud or small citations don't jump
s=s.replace('<w:spacing w:after="40" w:line="247" w:lineRule="auto"/>','<w:spacing w:after="0" w:line="300" w:lineRule="exact"/>');
// every other style keeps automatic height so large letters are not clipped
const body=['Normal','Intro','Moral','Passage','Comment','ListItem'];
s=s.split('\n').map(l=>{const m=l.match(/^\$\{style\('(\w+)',/);if(!m||body.includes(m[1])||l.includes('w:line='))return l;
 if(l.includes('<w:spacing '))return l.replace('<w:spacing ','<w:spacing w:line="240" w:lineRule="auto" ');
 if(l.includes('<w:ind '))return l.replace('<w:ind ','<w:spacing w:line="240" w:lineRule="auto"/><w:ind ');
 console.log('no place',m[1]);return l}).join('\n');
fs.writeFileSync('book-word.js',s);
