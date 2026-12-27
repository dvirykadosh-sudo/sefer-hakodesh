# Word: fills the table of contents, saves docx to public/word and PDF to public/pdf.  powershell -File scripts/gen-word.ps1 <dir> [wordDir] [pdfDir]
param($In,$Word="public/word",$Pdf="public/pdf")
$In=(Resolve-Path $In).Path;$null=New-Item -ItemType Directory -Force $Word,$Pdf;$Word=(Resolve-Path $Word).Path;$Pdf=(Resolve-Path $Pdf).Path
$w=New-Object -ComObject Word.Application;$w.Visible=$false;$w.DisplayAlerts=0
try{foreach($f in Get-ChildItem $In -Filter *.docx){
 $d=$w.Documents.Open($f.FullName,$false,$false,$false)
 $d.TablesOfContents.Item(1).Update();
 # the empty paragraph that closes the table must not spill to a page of its own
 $q=$d.TablesOfContents.Item(1).Range.Paragraphs.Last;if($q.Range.Text.Trim().Length -eq 0){$q.Range.Font.Size=1;$q.Range.Font.SizeBi=1;$q.SpaceBefore=0;$q.SpaceAfter=0;$q.LineSpacingRule=4;$q.LineSpacing=1;$v=$q.Previous(1);$v.SpaceAfter=0;$v.LineSpacingRule=4;$v.LineSpacing=13}
 $d.TablesOfContents.Item(1).UpdatePageNumbers()
 $d.SaveAs2("$Word\$($f.Name)",16)
 $d.ExportAsFixedFormat("$Pdf\$($f.BaseName).pdf",17,$false,0,0,1,1,0,$true,$true,1,$true,$true,$false)
 "$($f.BaseName) $($d.ComputeStatistics(2))";$d.Close([ref]0)}}
finally{$w.Quit([ref]0)}
node scripts/word-private.mjs "$Word"
