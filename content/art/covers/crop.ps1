Add-Type -A System.Drawing
$root='C:\Users\Dviry\Documents\sefer-hakodesh-local\book'
$sheet=New-Object System.Drawing.Bitmap(1500,1000); $g=[System.Drawing.Graphics]::FromImage($sheet)
# name, x, y, w, h  (coordinates of the 1500x2000 picture)
$list=@(@('melachim',1090,1320,250,200),@('yirmiyahu',380,1060,260,210),@('eicha',650,1060,260,210),@('kohelet',300,1070,260,210),@('esther',300,1150,260,210),@('esther',950,1150,260,210))
$i=0
foreach($r in $list){$s=[System.Drawing.Image]::FromFile("$root\backgrounds\$($r[0]).jpg"); $k=$s.Width/1500
 $src=New-Object System.Drawing.Rectangle([int]($r[1]*$k),[int]($r[2]*$k),[int]($r[3]*$k),[int]($r[4]*$k))
 $dst=New-Object System.Drawing.Rectangle((($i%3)*500),([math]::Floor($i/3)*500),500,404)
 $g.DrawImage($s,$dst,$src,2); $s.Dispose(); $i++}
$sheet.Save("$root\covers\crop.png")
