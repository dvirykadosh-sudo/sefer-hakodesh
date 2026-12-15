param($doc,$out)
$w=New-Object -ComObject Word.Application; $w.Visible=$false
$d=$w.Documents.Open($doc,$false,$true)
Add-Type -A System.Drawing
$pages=@(9,10,11,12)
$i=0
foreach($p in $d.ActiveWindow.Panes.Item(1).Pages){ $i++; if($pages -contains $i){ [IO.File]::WriteAllBytes("$out-$i.emf",[byte[]]$p.EnhMetaFileBits); $m=New-Object System.Drawing.Imaging.Metafile("$out-$i.emf"); $b=New-Object System.Drawing.Bitmap(600,850); $g=[System.Drawing.Graphics]::FromImage($b); $g.Clear('White'); $g.DrawImage($m,0,0,600,850); $b.Save("$out-$i.png"); $g.Dispose(); $m.Dispose(); Remove-Item "$out-$i.emf" }; if($i -ge 12){break} }
$s=New-Object System.Drawing.Bitmap(2400,850); $g=[System.Drawing.Graphics]::FromImage($s); $x=1800
foreach($n in $pages){ $im=[System.Drawing.Image]::FromFile("$out-$n.png"); $g.DrawImage($im,$x,0,600,850); $im.Dispose(); Remove-Item "$out-$n.png"; $x-=600 }
$s.Save("$out.png"); $d.Close($false); $w.Quit()
