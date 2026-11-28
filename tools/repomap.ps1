# Regenerates docs/REPO_MAP.md. Run from anywhere. Needs $env:PGPASSWORD for the DB section.
Set-Location (Split-Path $PSScriptRoot -Parent)
$env:Path += ";C:\Program Files\PostgreSQL\16\bin"
$o = New-Object System.Collections.Generic.List[string]
$o.Add("# REPO MAP (generated $(Get-Date -Format 'yyyy-MM-dd HH:mm'); do not edit)")
$o.Add("branch: $(git branch --show-current)")
$o.Add("## Pages")
Get-ChildItem src\pages -Recurse -Include *.tsx | ForEach-Object { $o.Add("- " + $_.FullName.Replace((Get-Location).Path + '\','')) }
$o.Add("## UI routes")
Select-String -Path src\App.tsx -Pattern 'path=' | ForEach-Object { $o.Add("- " + $_.Line.Trim()) }
$o.Add("## API endpoints")
$srv = @('server.js') + (Get-ChildItem src\server\*.ts -ErrorAction SilentlyContinue | ForEach-Object { $_.FullName })
Select-String -Path $srv -Pattern "(app|router)\.(get|post|put|patch|delete)\(" -ErrorAction SilentlyContinue |
  ForEach-Object { $o.Add("- $($_.Filename):$($_.LineNumber) " + $_.Line.Trim()) }
$o.Add("## Auth coverage (count of guard references per server file)")
Select-String -Path $srv -Pattern "verifyToken|requireAuth|requireRole|authenticate" -ErrorAction SilentlyContinue |
  Group-Object Filename | ForEach-Object { $o.Add("- $($_.Name): $($_.Count)") }
$o.Add("## logEvent usage (DAT-1)")
Select-String -Path $srv -Pattern "logEvent" -ErrorAction SilentlyContinue | Group-Object Filename | ForEach-Object { $o.Add("- $($_.Name): $($_.Count)") }
$o.Add("## Files still importing mock-data")
Select-String -Path src\**\*.ts*,src\*.ts* -Pattern "mock-data" -List -ErrorAction SilentlyContinue | ForEach-Object { $o.Add("- " + $_.Path.Replace((Get-Location).Path + '\','')) }
$o.Add("## Money / crypto signals (files)")
Select-String -Path src\**\*.ts*,server.js -Pattern "mpesa|daraja|wallet|ethers|web3|cardano|escrow|stripe" -List -ErrorAction SilentlyContinue | ForEach-Object { $o.Add("- " + $_.Path.Replace((Get-Location).Path + '\','')) }
$o.Add("## DB tables (approx rows)")
if ($env:PGPASSWORD) {
  psql -U postgres -h localhost -d lift -At -F " | " -c "select schemaname||'.'||relname, n_live_tup from pg_stat_user_tables order by 1" |
    ForEach-Object { $o.Add("- $_") }
} else { $o.Add("- skipped: set `$env:PGPASSWORD first") }
$o | Out-File docs\REPO_MAP.md -Encoding utf8
"wrote docs\REPO_MAP.md ($($o.Count) lines)"
