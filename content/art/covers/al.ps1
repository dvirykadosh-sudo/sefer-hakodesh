param($doc)
$w=New-Object -ComObject Word.Application; $w.Visible=$false
$d=$w.Documents.Open($doc,$false,$true); $n=0
foreach($p in $d.Paragraphs){ if($p.Range.Text.Length -gt 300){ $p.Format.Alignment; $p.Format.ReadingOrder; $p.Style.NameLocal; $x=$p.Range.Text; ($x.ToCharArray() | ?{ [int]$_ -eq 11 }).Count; $n++; if($n -ge 3){break} } }
$d.Close($false); $w.Quit()
