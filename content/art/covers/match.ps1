Add-Type -A System.Drawing
$u='C:\Users\Dviry\.claude\uploads\86508fe5-d95c-4d19-b30c-1f19fcd769fb'
$b=New-Object System.Drawing.Bitmap(1100,900); $g=[System.Drawing.Graphics]::FromImage($b); $g.Clear('White'); $g.TextRenderingHint='AntiAliasGridFit'; $g.InterpolationMode='HighQualityBicubic'
$src=[System.Drawing.Image]::FromFile("$u\704a88d0-image.jpg")
$src.RotateFlip("Rotate90FlipNone")
$g.DrawImage($src,(New-Object System.Drawing.Rectangle(40,5,1020,170)),(New-Object System.Drawing.Rectangle(300,715,870,140)),'Pixel')
$f=New-Object System.Drawing.StringFormat; $f.FormatFlags='DirectionRightToLeft'
$t=[string]::new([char[]](0x5D1,0x5DE,0x5D0,0x5DE,0x5E8,0x20,0x5D6,0x5D4,0x20,0x5E0,0x5E2,0x5E1,0x5D5,0x5E7,0x20,0x5D1,0x5EA,0x5D9,0x5D0,0x5D5,0x5E8,0x20,0x5D1,0x5D9,0x5EA,0x5D5,0x20,0x5E9,0x5DC,0x20,0x5E9,0x5DC,0x5DE,0x5D4,0x20,0x5D4,0x5DE,0x5DC,0x5DA,0x2C,0x20,0x5D1,0x5DB,0x5DE,0x5D4,0x20,0x5E9,0x5E0,0x5D9,0x5DD,0x20,0x5D1,0x5E0,0x5D0,0x5D5,0x3F))
$y=190
foreach($n in 'David','FrankRuehl','Narkisim','Times New Roman','Guttman Frank'){
 $g.DrawString($n,(New-Object System.Drawing.Font('Arial',20,[System.Drawing.FontStyle]::Bold,[System.Drawing.GraphicsUnit]::Pixel)),[System.Drawing.Brushes]::DarkRed,40,$y)
 $g.DrawString($t,(New-Object System.Drawing.Font($n,40,[System.Drawing.FontStyle]::Regular,[System.Drawing.GraphicsUnit]::Pixel)),[System.Drawing.Brushes]::Black,(New-Object System.Drawing.RectangleF(40,($y+28),1020,70)),$f)
 $y+=135 }
$b.Save((Join-Path $PSScriptRoot 'match.png'))
