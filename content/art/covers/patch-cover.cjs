const fs=require('fs');let s=fs.readFileSync('cover.ps1','utf8');
s=s.replace("  # erase old band text by stretching each row's clean pixel\n",()=>`  # erase old band text by stretching each row's clean pixel. Judges has its bands higher than the other pictures
  if($base0 -eq 'shoftim'){ $rows=@(@(0.790,0.832,0.22,0.62),@(0.852,0.895,0.14,0.86),@(0.912,0.954,0.14,0.86)); $ys=0.811,0.873,0.933 }
  else { $rows=@(@(0.790,0.838,0.22,0.62),@(0.865,0.912,0.14,0.86),@(0.938,0.975,0.14,0.86)); $ys=0.811,0.886,0.956 }
`);
s=s.replace(/foreach\(\$r in @\(@\(0\.790.*\)\)\)\{/,()=>'foreach($r in $rows){');
s=s.replace('(0.811*$H-45)','($ys[0]*$H-45)').replace('(0.886*$H-45)','($ys[1]*$H-45)').replace('(0.956*$H-42)','($ys[2]*$H-42)');
fs.writeFileSync('cover.ps1',s);
