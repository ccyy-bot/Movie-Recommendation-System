<# Format source code for soft copyright submission #>
param(
  [string]$ProjectRoot = "d:\VSCode project",
  [string]$FileListPath = "",
  [string]$OutputPath = "",
  [int]$LinesPerPage = 50,
  [int]$TotalPages = 60,
  [string]$SoftwareName = "影荐元智能电影推荐系统V1.0"
)

if ($FileListPath -eq "") {
  $FileListPath = Join-Path $ProjectRoot "soft-copyright-analysis\source-files-list.txt"
}
if ($OutputPath -eq "") {
  $OutputPath = Join-Path $ProjectRoot "soft-copyright-analysis\formatted-source-code.txt"
}

$HeaderLine = "----------------------------------------------------------------------"

function Write-PageHeader {
  param([int]$Num)
  @(
    "",
    "$SoftwareName -- Page $Num / $TotalPages",
    $HeaderLine,
    ""
  )
}

function Read-FileList {
  param([string]$Path)
  if (-not (Test-Path $Path)) {
    throw "File list not found: $Path"
  }
  $result = @()
  Get-Content $Path | ForEach-Object {
    $line = $_.Trim()
    if ($line -eq "" -or $line.StartsWith("#") -or $line.StartsWith("====")) { return }
    $fname = ($line -split "#")[0].Trim()
    $full = Join-Path $ProjectRoot $fname
    if (Test-Path $full) {
      $result += $full
    } else {
      Write-Warning "Missing: $full"
    }
  }
  return $result
}

# ===== Main =====
$divider = "=" * 60
Write-Host $divider -ForegroundColor Cyan
Write-Host "  Source Code Formatter for Soft Copyright" -ForegroundColor Cyan
Write-Host "  Software: $SoftwareName" -ForegroundColor Cyan
$strInfo = "  Pages: $TotalPages  ($LinesPerPage lines each)"
Write-Host $strInfo -ForegroundColor Cyan
Write-Host $divider -ForegroundColor Cyan
Write-Host ""

$files = Read-FileList $FileListPath
if ($files.Count -eq 0) {
  Write-Error "No source files found."
  exit 1
}

Write-Host "Processing $($files.Count) files:" -ForegroundColor White
$files | ForEach-Object {
  $r = $_.Replace($ProjectRoot, "").TrimStart("\")
  Write-Host "  + $r" -ForegroundColor DarkGray
}
Write-Host ""

# Read all lines
$allLines = New-Object System.Collections.Generic.List[string]
$totalSrc = 0
foreach ($fp in $files) {
  $r = $fp.Replace($ProjectRoot, "").TrimStart("\")
  $allLines.Add("// ---------------------------------------------------------")
  $allLines.Add("// File: $r")
  $allLines.Add("// ---------------------------------------------------------")
  $fls = Get-Content $fp -Encoding UTF8 -ErrorAction SilentlyContinue
  foreach ($l in $fls) { $allLines.Add($l); $totalSrc++ }
  $allLines.Add("")
  $totalSrc++
}

Write-Host "Total source lines collected: $totalSrc" -ForegroundColor White
Write-Host ""

# Generate pages
$out = New-Object System.Collections.Generic.List[string]
$idx = 0
for ($pg = 1; $pg -le $TotalPages; $pg++) {
  $hd = Write-PageHeader $pg
  foreach ($h in $hd) { $out.Add($h) }
  $toWrite = $LinesPerPage - $hd.Count
  for ($j = 0; $j -lt $toWrite; $j++) {
    if ($idx -lt $allLines.Count) {
      $out.Add($allLines[$idx])
      $idx++
    } else {
      $out.Add("")
    }
  }
  Write-Progress -Activity "Formatting source pages" -Status "Page $pg of $TotalPages" -PercentComplete (($pg / $TotalPages) * 100)
}

$out | Out-File -FilePath $OutputPath -Encoding UTF8

Write-Host ""
Write-Host $divider -ForegroundColor Green
Write-Host "  DONE" -ForegroundColor Green
Write-Host "  Output: $OutputPath" -ForegroundColor Green
Write-Host "  Pages: $TotalPages, Lines per page: $LinesPerPage" -ForegroundColor Green
$fsize = [math]::Round((Get-Item $OutputPath).Length / 1024, 1)
Write-Host "  File size: $fsize KB" -ForegroundColor Green
Write-Host $divider -ForegroundColor Green
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Yellow
Write-Host "  1. Open in VS Code or Notepad++" -ForegroundColor White
Write-Host "  2. Set mono font (Consolas), size 9pt" -ForegroundColor White
Write-Host "  3. Print to PDF (A4, 2cm margins)" -ForegroundColor White
Write-Host "  4. Verify each page has header + ~50 lines" -ForegroundColor White
Write-Host "  5. Submit PDF as source code document" -ForegroundColor White