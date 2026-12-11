$root = "c:\Users\user\Desktop\TGiPASS-main\admin"
$pattern = '(?s)(?<indent>[ \t]*)<li class="uh-dropdown">\s*<a href="#"><i data-lucide="grid-2x2"></i> Other''s <i data-lucide="chevron-down"></i></a>\s*<ul class="uh-submenu">.*?</ul>\s*</li>'
$regex = [regex]::new($pattern)
$count = 0
Get-ChildItem -Path $root -Filter *.html -Recurse | Where-Object { $_.FullName -notmatch '\\_tx\\' } | ForEach-Object {
  $text = [IO.File]::ReadAllText($_.FullName)
  if ($text -notmatch "Other's") { return }
  $updated = $regex.Replace($text, {
    param($m)
    $block = $m.Value.Trim()
    if ($block.StartsWith('<!--')) { return $m.Value }
    return $m.Groups['indent'].Value + '<!-- ' + $block + ' -->'
  })
  if ($updated -ne $text) {
    [IO.File]::WriteAllText($_.FullName, $updated)
    $count++
    $_.FullName
  }
}
Write-Host "updated $count files"