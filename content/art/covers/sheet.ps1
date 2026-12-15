$root='C:\Users\Dviry\Documents\sefer-hakodesh-local\book\covers'
Add-Type -A System.Drawing
$sheet=New-Object System.Drawing.Bitmap(1506,1417); $g=[System.Drawing.Graphics]::FromImage($sheet); $g.InterpolationMode='HighQualityBicubic'
$i=0
foreach($k in 'yehoshua','shoftim','shmuel-a','shmuel-b','melachim-a','melachim-b'){
  $src=[System.Drawing.Image]::FromFile("$root\preview\$k-1.png")
  $g.DrawImage($src,(($i%3)*502),([math]::Floor($i/3)*709),500,707); $src.Dispose(); $i++ }
$sheet.Save("$root\preview.png")
