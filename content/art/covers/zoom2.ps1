Add-Type -A System.Drawing
$root='C:\Users\Dviry\Documents\sefer-hakodesh-local\book'
$list=@(@('shmuel',1100,1480,240,150),@('shoftim',1230,1535,180,110),@('devarim',670,1285,150,120),@('devarim',1340,1570,130,100),@('divrei-hayamim',1090,1490,220,150),@('yirmiyahu',290,950,120,100),@('shemot',360,1030,170,120),@('shemot',1200,1380,200,140))
$sheet=New-Object System.Drawing.Bitmap(1500,1600); $g=[System.Drawing.Graphics]::FromImage($sheet); $g.InterpolationMode='HighQualityBicubic'
$i=0
foreach($r in $list){$s=[System.Drawing.Image]::FromFile("$root\backgrounds\$($r[0]).jpg"); $k=$s.Width/1500; $z=[math]::Min(750/$r[3],400/$r[4])
 $g.DrawImage($s,(New-Object System.Drawing.Rectangle((($i%2)*750),([math]::Floor($i/2)*400),[int]($r[3]*$z),[int]($r[4]*$z))),(New-Object System.Drawing.Rectangle([int]($r[1]*$k),[int]($r[2]*$k),[int]($r[3]*$k),[int]($r[4]*$k))),2); $s.Dispose(); $i++}
$sheet.Save("$root\covers\crop.png")
