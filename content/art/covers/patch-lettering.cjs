const fs=require('fs');const p='covers/lettering.ps1';let s=fs.readFileSync(p,'utf8');
const body=`$right=@('אנכי','לא יהיה','לא תשא','זכור','כבד'); $left=@('לא תרצח','לא תנאף','לא תגנב','לא תענה','לא תחמד')
Fix 'shemot' @() @(
  @(468,1084,0,13.5,13.8,$right),@(413,1083,0,13.5,13.8,$left),@(1345,1447,7,17,19,$right),@(1262,1442,5,17,19,$left))
Fix 'devarim' @(@(744,1307,776,1302,792,1371,757,1378,16),@(693,1322,731,1314,750,1391,712,1399,16),@(1377,1586,1450,1602,1432,1655,1359,1637,14)) @(
  @(761,1315,-10,9.5,0,@($right[0])),@(764,1328,-10,9.5,0,@($right[1])),@(767,1341,-10,9.5,0,@($right[2])),@(770,1354,-10,9.5,0,@($right[3])),@(773,1367,-10,9.5,0,@($right[4])),
  @(713,1328,-10,9.5,0,@($left[0])),@(716,1341,-10,9.5,0,@($left[1])),@(720,1355,-10,9.5,0,@($left[2])),@(723,1369,-10,9.5,0,@($left[3])),@(726,1383,-10,9.5,0,@($left[4])),
  @(1405,1620,13,13,15,@('עשרת','הדברות')))
Fix 'shoftim' @(,@(1313,1555,1374,1580,1328,1626,1260,1600,22)) @(,@(1317,1590,18,13.5,15,@('שֹׁפְטִים','וְשֹׁטְרִים','תִּתֶּן לְךָ')))
Fix 'shmuel' @(,@(1172,1496,1312,1528,1274,1606,1130,1562,30)) @(,@(1224,1550,14,27,27,@('דַּבֵּר כִּי','שֹׁמֵעַ','עַבְדֶּךָ')))
`;
s=s.slice(0,s.indexOf("$right=@("))+body+s.slice(s.indexOf("Fix 'bereshit'"));
s=s.replace(/Fix 'divrei-hayamim'.*$/m,()=>`Fix 'divrei-hayamim' @(,@(1112,1551,1287,1591,1276,1626,1104,1581,30)) @(,@(1195,1588,13,19,0,@('ה׳ אֱלֹהָיו עִמּוֹ')))`);
s+=`
# remove the tower drawn behind the village on the Jeremiah cover
$p="$root\\yirmiyahu.jpg"; $src=[System.Drawing.Image]::FromFile("$root\\original\\yirmiyahu.jpg"); $b=New-Object System.Drawing.Bitmap($src); $src.Dispose(); $k=$b.Width/1500
$x0=[int](335*$k); $x1=[int](353*$k)
for($y=[int](978*$k);$y -le [int](1020*$k);$y++){ $a=$b.GetPixel($x0,$y); $c=$b.GetPixel($x1,$y)
  for($x=$x0+1;$x -lt $x1;$x++){ $t=($x-$x0)/($x1-$x0); $b.SetPixel($x,$y,[System.Drawing.Color]::FromArgb([int]($a.R+($c.R-$a.R)*$t),[int]($a.G+($c.G-$a.G)*$t),[int]($a.B+($c.B-$a.B)*$t))) } }
$b.Save($p,[System.Drawing.Imaging.ImageFormat]::Jpeg); $b.Dispose()
foreach($n in 'shmuel','melachim'){ Copy-Item "$root\\$n.jpg" "$root\\$n-a.jpg" -Force; Copy-Item "$root\\$n.jpg" "$root\\$n-b.jpg" -Force }
`;
fs.writeFileSync(p,s);
