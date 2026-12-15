param([string]$out,[string]$spec)
Add-Type -A System.Drawing
$root='C:\Users\Dviry\Documents\sefer-hakodesh-local\book'
$rs=$spec -split ';'
$sheet=New-Object System.Drawing.Bitmap(1500,([math]::Ceiling($rs.Count/2)*600)); $g=[System.Drawing.Graphics]::FromImage($sheet); $g.InterpolationMode='HighQualityBicubic'
$font=New-Object System.Drawing.Font('Arial',11); $pen=New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(110,255,0,255))
$i=0
foreach($r in $rs){$p=$r -split ','; $x=[int]$p[1];$y=[int]$p[2];$w=[int]$p[3];$h=[int]$p[4]
 $s=[System.Drawing.Image]::FromFile("$root\backgrounds\original\$($p[0]).jpg"); $k=$s.Width/1500
 $z=[math]::Min(750/$w,600/$h); $ox=($i%2)*750; $oy=[math]::Floor($i/2)*600
 $g.DrawImage($s,(New-Object System.Drawing.Rectangle($ox,$oy,[int]($w*$z),[int]($h*$z))),(New-Object System.Drawing.Rectangle([int]($x*$k),[int]($y*$k),[int]($w*$k),[int]($h*$k))),2); $s.Dispose()
 for($u=[math]::Ceiling($x/20)*20;$u -lt $x+$w;$u+=20){$px=[single]($ox+($u-$x)*$z); $g.DrawLine($pen,$px,$oy,$px,[single]($oy+$h*$z)); $g.DrawString("$u",$font,[System.Drawing.Brushes]::Yellow,$px,$oy)}
 for($v=[math]::Ceiling($y/20)*20;$v -lt $y+$h;$v+=20){$py=[single]($oy+($v-$y)*$z); $g.DrawLine($pen,$ox,$py,[single]($ox+$w*$z),$py); $g.DrawString("$v",$font,[System.Drawing.Brushes]::Cyan,$ox,$py)}
 $i++}
$sheet.Save("$root\covers\$out")
