$mysqlExe = 'C:\Program Files\MySQL\MySQL Server 8.0\bin\mysqld.exe'
$dataDirectory = Join-Path $PSScriptRoot '..\..\.local\mysql\data'
if (-not (Test-Path -LiteralPath $dataDirectory)) {
    throw 'Local MySQL data directory is missing.'
}
Start-Process -FilePath $mysqlExe -ArgumentList '--no-defaults --datadir=. --bind-address=127.0.0.1 --port=3306 --mysqlx=OFF' -WorkingDirectory $dataDirectory -WindowStyle Hidden
Write-Output 'MySQL started locally on port 3306. Open Workbench and test the connection.'
