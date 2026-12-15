Add-Type -A System.Drawing
$root='C:\Users\Dviry\Documents\sefer-hakodesh-local\book'
$list=@(@('shmuel',980,1570,260,190),@('divrei-hayamim',1050,1490,260,180),@('devarim',1340,1560,130,120),@('yirmiyahu',150,940,330,200),@('ezra-nechemya',1150,880,340,220),@('eicha',960,1040,330,260))
$sheet=New-Object System.Drawing.Bitmap(1500,840); $g=[System.Drawing.Graphics]::FromImage($sheet); $g.InterpolationMode='HighQualityBicubic'
$i=0
foreach($r in $list){$s=[System.Drawing.Image]::FromFile("$root\backgrounds\$($r[0]).jpg"); $k=$s.Width/1500
 $g.DrawImage($s,(New-Object System.Drawing.Rectangle((($i%3)*500),([math]::Floor($i/3)*420),500,417)),(New-Object System.Drawing.Rectangle([int]($r[1]*$k),[int]($r[2]*$k),[int]($r[3]*$k),[int]($r[4]*$k))),2); $s.Dispose(); $i++}
$sheet.Save("$root\covers\crop.png")
