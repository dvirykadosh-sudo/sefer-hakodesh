param($doc,$out)
Add-Type -A System.Drawing
Add-Type 'using System;using System.Runtime.InteropServices;public class E{[StructLayout(LayoutKind.Sequential)]public struct R{public int l,t,r,b;}[DllImport("gdi32.dll")]public static extern IntPtr SetEnhMetaFileBits(uint n,byte[] d);[DllImport("gdi32.dll")]public static extern bool PlayEnhMetaFile(IntPtr h,IntPtr m,ref R r);[DllImport("gdi32.dll")]public static extern bool DeleteEnhMetaFile(IntPtr m);}'
$w=New-Object -ComObject Word.Application; $w.Visible=$false
$d=$w.Documents.Open($doc,$false,$true); $i=0
foreach($p in $d.ActiveWindow.Panes.Item(1).Pages){ $i++; if($i -eq 10){ $bytes=[byte[]]$p.EnhMetaFileBits
 $m=[E]::SetEnhMetaFileBits($bytes.Length,$bytes); $b=New-Object System.Drawing.Bitmap(900,1275); $g=[System.Drawing.Graphics]::FromImage($b); $g.Clear('White'); $h=$g.GetHdc()
 $r=New-Object E+R; $r.r=900; $r.b=1275; [void][E]::PlayEnhMetaFile($h,$m,[ref]$r); $g.ReleaseHdc($h); [void][E]::DeleteEnhMetaFile($m); $b.Save("$out.png"); break } }
$d.Close($false); $w.Quit()
