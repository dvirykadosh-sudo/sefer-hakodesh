$root='C:\Users\Dviry\Documents\sefer-hakodesh-local\book'
Add-Type -A System.Drawing
$sheet=New-Object System.Drawing.Bitmap(1606,1066); $g=[System.Drawing.Graphics]::FromImage($sheet); $g.InterpolationMode='HighQualityBicubic'
$i=0
foreach($k in 'bereshit','shemot','vayikra','bamidbar','devarim','daniel','ezra-nechemya','divrei-hayamim'){
  $s=[System.Drawing.Image]::FromFile("$root\backgrounds\$k.jpg")
  $g.DrawImage($s,((3-($i%4))*402),([math]::Floor($i/4)*533),400,531); $s.Dispose(); $i++ }
$sheet.Save("$root\covers\preview-torah.png")
