const fs=require('fs'),cp=require('child_process');
const src=fs.readFileSync('assemble.cjs','utf8');
const d=process.cwd()+'\\covers\\preview\\';
for(const k of ['ys','sf','sa','sb','ma','mb']){
  const line=src.split('\n').find(l=>l.startsWith(' '+k+':{'));
  const get=f=>(line.match(new RegExp(f+":'([^']*)'"))||[])[1];
  const out=get('out'); const old=['yehoshua-1','shoftim-1'].find(n=>n.startsWith(out));
  const j=old?JSON.parse(fs.readFileSync(`covers/${old}.json`,'utf8')):null;
  const cfg={color:get('color'),name:get('he'),tagline:get('title')||'',verse:'',vol:'חלק א',range:get('he'),cover:d+out+'-1.png',frame:d+'frame.png',...(j?{tagline:j.tagline,range:j.range}:{})};
  fs.writeFileSync(d+out+'.json',JSON.stringify(cfg));
  cp.execFileSync('powershell',['-NoProfile','-ExecutionPolicy','Bypass','-File','cover.ps1',d+out+'.json'],{stdio:'inherit'});
  console.log(out,cfg.tagline,'|',cfg.range);
}
