Add-Type -A System.Drawing
$root='C:\Users\Dviry\Documents\sefer-hakodesh-local\book\covers'
$t=(Get-Content "$root\sample.txt" -Raw -Encoding UTF8).Trim()
if($t.Length -gt 260){ $t=$t.Substring(0,$t.LastIndexOf(' ',260)) }
$fonts=@(@('FrankRuehl','1 '),@('David','2 '),@('Narkisim','3 '),@('Arial','4 '))
$b=New-Object System.Drawing.Bitmap(1200,1240); $g=[System.Drawing.Graphics]::FromImage($b); $g.Clear([System.Drawing.Color]::White); $g.TextRenderingHint='AntiAliasGridFit'
$f=New-Object System.Drawing.StringFormat; $f.FormatFlags='DirectionRightToLeft'
$y=15
foreach($p in $fonts){
  $g.DrawString("$($p[1])$($p[0])",(New-Object System.Drawing.Font('Arial',26,[System.Drawing.FontStyle]::Bold,[System.Drawing.GraphicsUnit]::Pixel)),[System.Drawing.Brushes]::DarkRed,(New-Object System.Drawing.RectangleF(40,$y,1120,36)),$f)
  $g.DrawString($t,(New-Object System.Drawing.Font($p[0],34,[System.Drawing.FontStyle]::Regular,[System.Drawing.GraphicsUnit]::Pixel)),[System.Drawing.Brushes]::Black,(New-Object System.Drawing.RectangleF(40,($y+40),1120,250)),$f)
  $y+=305 }
$b.Save("$root\fonts.png")
