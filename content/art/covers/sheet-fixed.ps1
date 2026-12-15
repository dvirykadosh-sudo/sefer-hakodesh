Add-Type -A System.Drawing
$root='C:\Users\Dviry\Documents\sefer-hakodesh-local\book'
$names='shoftim','shmuel','melachim','yirmiyahu','yeshayahu','yechezkel','daniel','eicha','esther','kohelet','shemot','devarim','ezra-nechemya','divrei-hayamim'
$sheet=New-Object System.Drawing.Bitmap(2800,1064); $g=[System.Drawing.Graphics]::FromImage($sheet); $g.InterpolationMode='HighQualityBicubic'; $g.Clear([System.Drawing.Color]::White)
$i=0
foreach($n in $names){$s=[System.Drawing.Image]::FromFile("$root\backgrounds\$n.jpg"); $g.DrawImage($s,(($i%7)*400),([math]::Floor($i/7)*536),396,528); $s.Dispose(); $i++}
$sheet.Save("$root\covers\preview-fixed.jpg",[System.Drawing.Imaging.ImageFormat]::Jpeg)
