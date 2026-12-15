Add-Type -A System.Drawing
$p='C:\Users\Dviry\Documents\sefer-hakodesh-local\book\backgrounds\melachim.jpg'
$src=[System.Drawing.Image]::FromFile($p); $b=New-Object System.Drawing.Bitmap($src); $src.Dispose()
$g=[System.Drawing.Graphics]::FromImage($b); $g.SmoothingMode='AntiAlias'
$k=$b.Width/1500; $cx=1202.5*$k; $cy=1348*$k; $r=20*$k
$path=New-Object System.Drawing.Drawing2D.GraphicsPath
$path.AddEllipse([single]($cx-$r),[single]($cy-$r),[single](2*$r),[single](2*$r))
$br=New-Object System.Drawing.Drawing2D.PathGradientBrush($path)
$br.CenterPoint=New-Object System.Drawing.PointF([single]($cx-$r/3),[single]($cy-$r/3))
$br.CenterColor=[System.Drawing.Color]::FromArgb(255,255,240,170)
$br.SurroundColors=[System.Drawing.Color[]]@([System.Drawing.Color]::FromArgb(255,176,122,36))
$g.FillPath($br,$path)
$g.DrawPath((New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(255,92,58,22),[single](2*$k))),$path)
$b.Save($p,[System.Drawing.Imaging.ImageFormat]::Jpeg)
