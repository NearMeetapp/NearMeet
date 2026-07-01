# Requires Administrator — resets local PostgreSQL 17 password to 'postgres' and creates nearmeet DB
$ErrorActionPreference = "Stop"
$pgHba = "C:\Program Files\PostgreSQL\17\data\pg_hba.conf"
$psql = "C:\Program Files\PostgreSQL\17\bin\psql.exe"
$service = "postgresql-x64-17"

Write-Host "Stopping PostgreSQL..."
Stop-Service $service -Force

Write-Host "Backing up pg_hba.conf..."
Copy-Item $pgHba "$pgHba.nearmeet.bak" -Force

$content = Get-Content $pgHba -Raw
$content = $content -replace '(?m)^(local\s+all\s+all\s+)scram-sha-256', '${1}trust'
$content = $content -replace '(?m)^(host\s+all\s+all\s+127\.0\.0\.1/32\s+)scram-sha-256', '${1}trust'
$content = $content -replace '(?m)^(host\s+all\s+all\s+::1/128\s+)scram-sha-256', '${1}trust'
Set-Content $pgHba $content -NoNewline

Write-Host "Starting PostgreSQL..."
Start-Service $service
Start-Sleep -Seconds 3

Write-Host "Setting postgres password and creating database..."
& $psql -U postgres -h localhost -d postgres -c "ALTER USER postgres PASSWORD 'postgres';"
$dbExists = & $psql -U postgres -h localhost -d postgres -tAc "SELECT 1 FROM pg_database WHERE datname='nearmeet'"
if ($dbExists -ne "1") {
  & $psql -U postgres -h localhost -d postgres -c "CREATE DATABASE nearmeet;"
} else {
  Write-Host "Database nearmeet already exists"
}

Write-Host "Restoring pg_hba.conf..."
Copy-Item "$pgHba.nearmeet.bak" $pgHba -Force
Restart-Service $service
Start-Sleep -Seconds 2

Write-Host "Verifying connection with password..."
$env:PGPASSWORD = "postgres"
& $psql -U postgres -h localhost -d nearmeet -c "SELECT current_database();"
Remove-Item Env:PGPASSWORD

Write-Host "Done. PostgreSQL ready: postgres/postgres @ localhost:5432/nearmeet"
