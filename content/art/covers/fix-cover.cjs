const fs=require('fs');let s=fs.readFileSync('cover.ps1','utf8');
const a=s.indexOf('$base0 = '), end=s.indexOf('\n',a); const line=s.slice(a,end);
// the earlier replacement pasted the rest of the file (everything after $') into this line
const good="$base0 = ([IO.Path]::GetFileNameWithoutExtension($c.cover)) -replace '(-\\d+)+$',''";
const cut=s.indexOf("-replace '(-\\d+)+",a)+"-replace '(-\\d+)+".length;
const tail=s.slice(cut);
// after the pasted copy, the original remainder starts again at the newline followed by $art =
const last=s.lastIndexOf('\n$art = ');
s=s.slice(0,a)+good+s.slice(last);
fs.writeFileSync('cover.ps1',s);
