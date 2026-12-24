# Optional reproducible acquisition of the fixed teaching dataset. No account, API keys or live trading.
# PowerShell 7+. Download in memory, verify published digests, then keep only plain-text market data.
$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
$base = 'https://data.binance.vision/data/spot'
$dir = Join-Path (Split-Path -Parent $PSScriptRoot) 'market'
[void][IO.Directory]::CreateDirectory($dir)
$files = @(
    foreach ($pair in 'BTCUSDT','ETHUSDT') {
        foreach ($month in 1..12) {
            'monthly/klines/{0}/1h/{0}-1h-2024-{1:00}.zip' -f $pair,$month
        }
    }
    'daily/klines/BTCUSDT/1m/BTCUSDT-1m-2024-03-05.zip'
)
foreach ($key in $files) {
    $url = "$base/$key"
    $name = [IO.Path]::GetFileNameWithoutExtension($key)
    $out = Join-Path $dir "$name.csv"
    $check = Join-Path $dir "$name.json"
    if ([IO.File]::Exists($out) -and [IO.File]::Exists($check)) {
        $stored = [IO.File]::ReadAllText($check) | ConvertFrom-Json
        if ($stored.url -eq $url -and (Get-FileHash -LiteralPath $out -Algorithm SHA256).Hash -eq $stored.csv) { continue }
    }
    for ($attempt=1; $attempt -le 3; $attempt++) {
        try {
            $digest = Invoke-WebRequest -Uri "$url.CHECKSUM" -TimeoutSec 30 -UseBasicParsing
            $value = if ($digest.Content -is [byte[]]) { [Text.Encoding]::UTF8.GetString($digest.Content) } else { $digest.Content }
            $expected = ($value -split '\s+')[0]
            if ($expected -notmatch '^[0-9a-fA-F]{64}$') { throw "Invalid checksum file for $name" }
            $result = Invoke-WebRequest -Uri $url -TimeoutSec 55 -UseBasicParsing
            $bytes = $result.Content
            if ($bytes -isnot [byte[]]) { throw "Non-binary response for $name" }
            $actual = [Convert]::ToHexString([Security.Cryptography.SHA256]::HashData($bytes)).ToLowerInvariant()
            if ($actual -ne $expected) { throw "Archive mismatch for $name" }
            $stream = [IO.MemoryStream]::new($bytes)
            $archive = [IO.Compression.ZipArchive]::new($stream,[IO.Compression.ZipArchiveMode]::Read)
            try {
                if ($archive.Entries.Count -ne 1) { throw "Unexpected file count in $name" }
                $entry = $archive.GetEntry("$name.csv")
                if (!$entry -or $entry.Length -gt 2000000) { throw "Expected one small CSV file in $name" }
                $reader = $entry.Open()
                $csv = [IO.MemoryStream]::new()
                try {
                    $reader.CopyTo($csv)
                    $payload = $csv.ToArray()
                    $body = [Text.Encoding]::UTF8.GetString($payload)
                    if ($body -notmatch '^\d{13},' -or $body -match '[^0-9.,\r\n]') { throw "Unexpected rows in $name" }
                    $record = [ordered]@{url=$url;archive=$actual;csv=[Convert]::ToHexString([Security.Cryptography.SHA256]::HashData($payload)).ToLowerInvariant()}
                    [IO.File]::WriteAllBytes($out,$payload)
                    [IO.File]::WriteAllText($check,($record | ConvertTo-Json -Compress))
                    Write-Output "$name $($body.Trim().Split([char]10).Count) rows, checksum verified."
                } finally { $reader.Dispose(); $csv.Dispose() }
            } finally { $archive.Dispose(); $stream.Dispose() }
            break
        } catch {
            Write-Warning "$name $attempt $($_.Exception.Message)"
            if ($attempt -eq 3) { throw }
        }
    }
}
