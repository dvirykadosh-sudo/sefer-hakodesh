# fix wrong Hebrew lettering drawn into the pictures. All coordinates are in a 1500x2000 frame.
Add-Type -A System.Drawing
Add-Type -ReferencedAssemblies System.Drawing -TypeDefinition @"
using System; using System.Drawing; using System.Collections.Generic;
public static class Ink {
  static double L(Color c){ return 0.3*c.R+0.59*c.G+0.11*c.B; }
  // remove dark strokes inside a rectangle and fill from the surrounding paper or stone
  public static void Erase(Bitmap b, Point[] poly, double diff){
    var path=new System.Drawing.Drawing2D.GraphicsPath(); path.AddPolygon(poly); Rectangle r=Rectangle.Round(path.GetBounds());
    var lum=new double[r.Width,r.Height];
    for(int y=0;y<r.Height;y++) for(int x=0;x<r.Width;x++) lum[x,y]=L(b.GetPixel(r.X+x,r.Y+y));
    var m=new bool[r.Width,r.Height]; var ink=new bool[r.Width,r.Height]; int w=9;
    for(int y=0;y<r.Height;y++) for(int x=0;x<r.Width;x++){ double mx=0;
      for(int j=-w;j<=w;j+=2) for(int i=-w;i<=w;i+=2){ int u=x+i,v=y+j; if(u>=0&&v>=0&&u<r.Width&&v<r.Height && lum[u,v]>mx) mx=lum[u,v]; }
      if(mx-lum[x,y]>diff*0.6) ink[x,y]=true;
      if(mx-lum[x,y]>diff && path.IsVisible(r.X+x,r.Y+y)) for(int j=-2;j<=2;j++) for(int i=-2;i<=2;i++){ int u=x+i,v=y+j; if(u>=0&&v>=0&&u<r.Width&&v<r.Height) m[u,v]=true; } }
    var was=(bool[,])m.Clone();
    // fit a smooth quadratic shading surface to the clean pixels and paint the inked ones from it
    var A=new double[6,9];
    for(int y=0;y<r.Height;y++) for(int x=0;x<r.Width;x++){ if(ink[x,y]||!path.IsVisible(r.X+x,r.Y+y)) continue;
      double u=(double)x/r.Width, v=(double)y/r.Height; var t=new double[]{1,u,v,u*u,v*v,u*v}; var c=b.GetPixel(r.X+x,r.Y+y);
      for(int i=0;i<6;i++){ for(int j=0;j<6;j++) A[i,j]+=t[i]*t[j]; A[i,6]+=t[i]*c.R; A[i,7]+=t[i]*c.G; A[i,8]+=t[i]*c.B; } }
    for(int i=0;i<6;i++){ double p=A[i,i]+1e-9; for(int j=0;j<9;j++) A[i,j]/=p;
      for(int q=0;q<6;q++){ if(q==i) continue; double f=A[q,i]; for(int j=0;j<9;j++) A[q,j]-=f*A[i,j]; } }
    for(int y=0;y<r.Height;y++) for(int x=0;x<r.Width;x++){ if(!m[x,y]) continue; double u=(double)x/r.Width, v=(double)y/r.Height; var t=new double[]{1,u,v,u*u,v*v,u*v};
      var o=new int[3]; for(int ch=0;ch<3;ch++){ double z=0; for(int i=0;i<6;i++) z+=A[i,6+ch]*t[i]; o[ch]=(int)Math.Max(0,Math.Min(255,z)); }
      b.SetPixel(r.X+x,r.Y+y,Color.FromArgb(o[0],o[1],o[2])); }
    var rnd=new Random(5);
    for(int y=0;y<r.Height;y++) for(int x=0;x<r.Width;x++){ if(!was[x,y]) continue; var c=b.GetPixel(r.X+x,r.Y+y); int d=rnd.Next(-6,7);
      b.SetPixel(r.X+x,r.Y+y,Color.FromArgb(Math.Max(0,Math.Min(255,c.R+d)),Math.Max(0,Math.Min(255,c.G+d)),Math.Max(0,Math.Min(255,c.B+d)))); }
  }
}
"@
$root='C:\Users\Dviry\Documents\sefer-hakodesh-local\book\backgrounds'
function Fix($name,$areas,$texts){
  $src=[System.Drawing.Image]::FromFile("$root\original\$name.jpg"); $b=New-Object System.Drawing.Bitmap($src); $src.Dispose(); $k=$b.Width/1500
  foreach($a in $areas){
    if($a.Count -eq 5){ $q=@($a[0],$a[1],($a[0]+$a[2]),$a[1],($a[0]+$a[2]),($a[1]+$a[3]),$a[0],($a[1]+$a[3])) } else { $q=$a[0..7] }
    $pts=[System.Drawing.Point[]]@(0..3 | ForEach-Object { New-Object System.Drawing.Point([int]($q[2*$_]*$k),[int]($q[2*$_+1]*$k)) })
    [Ink]::Erase($b,$pts,$a[$a.Count-1]) }
  $g=[System.Drawing.Graphics]::FromImage($b); $g.SmoothingMode='AntiAlias'; $g.PixelOffsetMode='HighQuality'
  $f=New-Object System.Drawing.StringFormat; $f.FormatFlags='DirectionRightToLeft,NoWrap,NoClip'; $f.Alignment='Center'; $f.LineAlignment='Center'
  $br=New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(235,52,34,20))
  foreach($t in $texts){ # cx, cy, angle, size, lineHeight, lines
    $font=New-Object System.Drawing.Font('FrankRuehl',[single]($t[3]*$k),[System.Drawing.FontStyle]::Bold,[System.Drawing.GraphicsUnit]::Pixel)
    $st=$g.Save(); $g.TranslateTransform([single]($t[0]*$k),[single]($t[1]*$k)); $g.RotateTransform([single]$t[2])
    $n=$t[5].Count; for($i=0;$i -lt $n;$i++){ $y=($i-($n-1)/2)*$t[4]*$k; $gp=New-Object System.Drawing.Drawing2D.GraphicsPath; $line=$t[5][$i]; $tab=$line -notmatch '[\u0591-\u05C7]'; $fam=New-Object System.Drawing.FontFamily($(if($tab){'David'}else{'FrankRuehl'})); $gp.AddString($line,$fam,1,[single]($t[3]*$k),(New-Object System.Drawing.PointF(0,[single]$y)),$f); $g.FillPath($br,$gp) }
    $g.Restore($st) }
  $g.Dispose(); $b.Save("$root\$name.jpg",[System.Drawing.Imaging.ImageFormat]::Jpeg); $b.Dispose()
}
$right=@('אנכי','לא יהיה','לא תשא','זכור','כבד'); $left=@('לא תרצח','לא תנאף','לא תגנב','לא תענה','לא תחמד')
Fix 'shemot' @() @(
  @(468,1084,0,13.5,13.8,$right),@(413,1083,0,13.5,13.8,$left),@(1345,1447,7,17,19,$right),@(1262,1442,5,17,19,$left))
Fix 'devarim' @(@(744,1307,776,1302,792,1371,757,1378,16),@(693,1322,731,1314,750,1391,712,1399,16),@(1395,1590,1448,1601,1425,1656,1366,1644,14)) @(
  @(761,1315,-10,9.5,0,@($right[0])),@(764,1328,-10,9.5,0,@($right[1])),@(767,1341,-10,9.5,0,@($right[2])),@(770,1354,-10,9.5,0,@($right[3])),@(773,1367,-10,9.5,0,@($right[4])),
  @(713,1328,-10,9.5,0,@($left[0])),@(716,1341,-10,9.5,0,@($left[1])),@(720,1355,-10,9.5,0,@($left[2])),@(723,1369,-10,9.5,0,@($left[3])),@(726,1383,-10,9.5,0,@($left[4])),
  @(1405,1620,13,13,15,@('עשרת','הדברות')))
Fix 'shoftim' @(,@(1313,1555,1374,1580,1328,1626,1260,1600,22)) @(,@(1317,1590,18,13.5,15,@('שֹׁפְטִים','וְשֹׁטְרִים','תִּתֶּן לְךָ')))
Fix 'shmuel' @(@(1172,1496,1312,1528,1274,1606,1130,1562,30),@(1270,1520,1322,1531,1306,1568,1254,1556,30),@(1140,1570,1232,1590,1222,1620,1132,1600,30)) @(,@(1224,1550,14,27,27,@('דַּבֵּר כִּי','שֹׁמֵעַ','עַבְדֶּךָ')))
Fix 'bereshit' @(,@(1160,1497,1334,1534,1264,1616,1122,1578,30)) @(
  @(1243,1524,14,22,0,@('בְּרֵאשִׁית בָּרָא')),@(1222,1554,14,22,0,@('אֱלֹהִים אֵת הַשָּׁמַיִם')),@(1196,1583,14,22,0,@('וְאֵת הָאָרֶץ')))
Fix 'divrei-hayamim' @(,@(1108,1546,1291,1590,1280,1630,1100,1579,26)) @(,@(1195,1590,13,21,0,@('ה׳ אֱלֹהָיו עִמּוֹ')))

# remove the tower drawn behind the village on the Jeremiah cover
$p="$root\yirmiyahu.jpg"; $src=[System.Drawing.Image]::FromFile("$root\original\yirmiyahu.jpg"); $b=New-Object System.Drawing.Bitmap($src); $src.Dispose(); $k=$b.Width/1500
$x0=[int](335*$k); $x1=[int](353*$k)
for($y=[int](978*$k);$y -le [int](1020*$k);$y++){ $a=$b.GetPixel($x0,$y); $c=$b.GetPixel($x1,$y)
  for($x=$x0+1;$x -lt $x1;$x++){ $t=($x-$x0)/($x1-$x0); $b.SetPixel($x,$y,[System.Drawing.Color]::FromArgb([int]($a.R+($c.R-$a.R)*$t),[int]($a.G+($c.G-$a.G)*$t),[int]($a.B+($c.B-$a.B)*$t))) } }
$b.Save($p,[System.Drawing.Imaging.ImageFormat]::Jpeg); $b.Dispose()
foreach($n in 'shmuel','melachim'){ Copy-Item "$root\$n.jpg" "$root\$n-a.jpg" -Force; Copy-Item "$root\$n.jpg" "$root\$n-b.jpg" -Force }
