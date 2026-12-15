// node covers/fix.cjs file "old=>new" ... : exact replacements, fails loudly
const fs=require('fs');const [f,...r]=process.argv.slice(2);let s=fs.readFileSync(f,'utf8');
for(const x of r){const [a,b]=x.split('=>');if(!s.includes(a)){console.log('MISSING',a);process.exit(1)}s=s.split(a).join(b)}
fs.writeFileSync(f,s);
