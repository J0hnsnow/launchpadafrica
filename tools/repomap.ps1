# Regenerates docs/REPO_MAP.md (compact snapshot of what exists). Set $env:PGPASSWORD first for the DB sections.
Set-Location (Split-Path $PSScriptRoot -Parent)
$env:Path += ";C:\Program Files\PostgreSQL\16\bin"
$root = (Get-Location).Path + '\'
$o = New-Object System.Collections.Generic.List[string]
$src = @(Get-ChildItem src -Recurse -Include *.ts,*.tsx -File)
$all = $src + @(Get-Item server.js)
$mounted = @(Select-String -Path server.js -Pattern "src/server/([\w-]+)\.ts" -AllMatches | ForEach-Object { $_.Matches } | ForEach-Object { $_.Groups[1].Value + ".ts" })
$srv = @(Get-Item server.js) + @(Get-ChildItem src\server -Filter *.ts -File -ErrorAction SilentlyContinue | Where-Object { $mounted -contains $_.Name })

$o.Add("# REPO MAP (generated $(Get-Date -Format 'yyyy-MM-dd HH:mm'); do not edit)")
$o.Add("branch: $(git branch --show-current)")

$o.Add("## Pages")
Get-ChildItem src\pages -Recurse -Include *.tsx -File | ForEach-Object { $o.Add("- " + $_.FullName.Replace($root,'')) }

$o.Add("## UI routes")
Select-String -Path src\App.tsx -Pattern 'path=' | ForEach-Object { $o.Add("- " + $_.Line.Trim()) }

$o.Add("## server.js imports (shows which route files are actually mounted)")
Select-String -Path server.js -Pattern "^\s*(import|const .*require|const .*await import)\b" | ForEach-Object { $o.Add("- " + $_.Line.Trim()) }

$o.Add("## Unmounted files in src/server (dead code)")
Get-ChildItem src\server -Filter *.ts -File | Where-Object { $mounted -notcontains $_.Name } | ForEach-Object { $o.Add("- " + $_.Name) }
$o.Add("## API endpoints (live only)")
$srv | Select-String -Pattern "(app|router)\.(get|post|put|patch|delete)\(" | ForEach-Object { $o.Add("- $($_.Filename):$($_.LineNumber) " + $_.Line.Trim()) }

$o.Add("## Auth + event coverage (reference counts per server file)")
foreach ($t in 'verifyToken|requireAuth|requireRole|authenticate','logEvent') {
  $o.Add("- pattern [$t]")
  $srv | Select-String -Pattern $t | Group-Object Filename | ForEach-Object { $o.Add("  - $($_.Name): $($_.Count)") }
}

$o.Add("## Files importing mock-data")
$src | Select-String -Pattern "mock-data" -List | ForEach-Object { $o.Add("- " + $_.Path.Replace($root,'')) }

$o.Add("## Money / crypto / infra signals (number of files mentioning each)")
foreach ($t in 'mpesa','daraja','cardano','metamask','ethers','escrow','wallet','stripe','jsonwebtoken','bcrypt','node-cron','nodemailer') {
  $n = @($all | Select-String -Pattern $t -List).Count
  $o.Add("- ${t}: $n")
}
$o.Add("## package.json (relevant dependencies)")
Select-String -Path package.json -Pattern 'jsonwebtoken|bcrypt|node-cron|nodemailer|ethers|web3|wagmi|viem|mesh|lucid|stripe|helmet|joi|zod|"express"|vitest' | ForEach-Object { $o.Add("- " + $_.Line.Trim()) }

$o.Add("## DB (local) exact row counts")
if ($env:PGPASSWORD) {
  $q1 = 'select table_schema||''.''||table_name||'' | ''||(xpath(''/row/c/text()'', query_to_xml(format(''select count(*) as c from %I.%I'', table_schema, table_name), false, true, '''')))[1]::text from information_schema.tables where table_schema in (''public'',''intelligence'') and table_type=''BASE TABLE'' order by 1'
  psql -U postgres -h localhost -d lift -At -c $q1 | ForEach-Object { $o.Add("- $_") }
  $o.Add("## DB key table columns")
  $q2 = 'select table_name||'': ''||string_agg(column_name, '', '' order by ordinal_position) from information_schema.columns where table_schema=''public'' and table_name in (''users'',''startups'',''investments'',''project_wallets'',''hackathon_participants'') group by table_name order by table_name'
  psql -U postgres -h localhost -d lift -At -c $q2 | ForEach-Object { $o.Add("- $_") }
} else { $o.Add("- skipped: run  `$env:PGPASSWORD = 'lift_local'  first") }

$o | Out-File docs\REPO_MAP.md -Encoding utf8
"wrote docs\REPO_MAP.md ($($o.Count) lines)"

