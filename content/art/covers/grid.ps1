param($name,[int]$x,[int]$y,[int]$w,[int]$h,$orig='original')
Add-Type -A System.Drawing
$root='C:\Users\Dviry\Documents\sefer-hakodesh-local\book'
$p="$root\backgrounds\$orig\$name.jpg"; if(-not (Test-Path $p)){$p="$root\backgrounds\$name.jpg"}
$s=[System.Drawing.Image]::FromFile($p); $k=$s.Width/1500; $z=1200/[int]$w
$b=New-Object System.Drawing.Bitmap(1200,[int]($h*$z)); $g=[System.Drawing.Graphics]::FromImage($b); $g.InterpolationMode='HighQualityBicubic'
$g.DrawImage($s,(New-Object System.Drawing.Rectangle(0,0,$b.Width,$b.Height)),(New-Object System.Drawing.Rectangle([int]($x*$k),[int]($y*$k),[int]($w*$k),[int]($h*$k))),2)
$pen=New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(120,0,90,255),1); $f=New-Object System.Drawing.Font('Arial',11)
for($v=[math]::Ceiling($x/20)*20;$v -lt [int]$x+[int]$w;$v+=20){$q=($v-$x)*$z; $g.DrawLine($pen,[single]$q,0,[single]$q,$b.Height); $g.DrawString("$v",$f,[System.Drawing.Brushes]::Blue,[single]$q,0)}
for($v=[math]::Ceiling($y/20)*20;$v -lt [int]$y+[int]$h;$v+=20){$q=($v-$y)*$z; $g.DrawLine($pen,0,[single]$q,1200,[single]$q); $g.DrawString("$v",$f,[System.Drawing.Brushes]::Blue,0,[single]$q)}
$b.Save("$root\covers\crop.png"); "$($s.Width)x$($s.Height)"; $s.Dispose()
