# PowerShell 7. Build *only* the named course files, with UTF-8 entry names and portable ZIP paths.
$ErrorActionPreference = 'Stop'
$root = $PSScriptRoot
foreach ($check in 'build.cjs','tests/primer.cjs','tests/content.cjs','tests/foundation.cjs','tests/history.cjs','tests/handouts.cjs','tests/jianghe.cjs','tests/conditions.cjs') {
    & node (Join-Path $root $check)
    if ($LASTEXITCODE -ne 0) { throw "Failed $check" }
}
$files = @(
    '条件论.md','figures/conditions-eth.svg','tools/print-conditions.cjs','tests/conditions.cjs','tests/conditions-ui.cjs',
    'src/conditions.js','src/conditions-ui.js','src/conditions-actions.js','src/conditions.css',
    '零基础入门.md','tools/print-primer.cjs','tests/primer.cjs','tests/primer-ui.cjs',
    'figures/primer-candle.svg','figures/primer-time.svg','figures/primer-trend.svg',
    'figures/primer-volume.svg','figures/primer-methods.svg','figures/primer-read.svg',
    'src/primer.js','src/primer.css','src/primer-lessons.js','src/primer-demos.js','src/primer-practice.js',
    'src/primer-chart.js','src/primer-chart.css','src/real-studies.js',
    '江河专项.md','tools/jianghe-sources.cjs','tools/jianghe-coach.cjs','tools/print-jianghe.cjs',
    'tests/jianghe.cjs','tests/jianghe-ui.cjs','src/jianghe.css','src/jianghe.js','src/jianghe-lessons.js',
    'src/jianghe-actions.js','src/jianghe-ui.js','src/jianghe-study.js',
    '.agents/skills/jianghe-coach/SKILL.md','.agents/skills/jianghe-coach/agents/openai.yaml',
    'references/jianghe/NOTICE.md','references/jianghe/SHA256SUMS',
    'index.html','README.md','从零开始.md','历史研判.md','行情来源.md','交易小词典.md','技术课库.md','课程讲义.md','AGENTS.md',
    'learning/学习进度模板.md','learning/作业模板.md','learning/手册示范.md',
    'build.cjs','package.ps1','.gitignore','.gitattributes',
    'tools/compile-history.cjs','tools/get-history.ps1','tools/print-history.cjs',
    'tests/field.cjs','tests/history.cjs','tests/content.cjs','tests/foundation.cjs','tests/handouts.cjs','tests/smoke.cjs','tests/library.cjs','tests/beginners.cjs',
    'src/actions.js','src/activities.css','src/activities.js','src/app.js','src/art.js','src/basic-activities.js',
    'src/basics-graphics.js','src/basics-judgment.js','src/basics-tools.js','src/basics.js','src/cases.js',
    'src/catalog.js','src/chart.js','src/comparison.js','src/course.js','src/diagnosis.js','src/dictionary.css','src/dictionary.js','src/guides.js',
    'src/field-answers.js','src/field-examples.js','src/field-studies.js','src/field.css','src/field.js',
    'src/history.css','src/history.js','src/market.js','src/marking.js','src/seminar.js','src/solutions.js',
    'src/introductions.js','src/labs-indicators.js','src/labs-price.js','src/labs-review.js','src/labs-volume.js',
    'src/labs.css','src/labs.js','src/lessons.js','src/library.css','src/library.js','src/navigation.js',
    'src/notebook.js','src/references.js','src/screen.css','src/screen.js','src/start.css','src/start.js',
    'src/step-examples.js','src/style.css','src/system.js','src/template.html','src/topics-application.js',
    'src/topics-indicators.js','src/topics-methods.js','src/topics-pairs.js','src/topics-price.js','src/topics-schools.js',
    'src/topics-volume.js','src/words.js','src/workshop.js'
)
# Include just the 57 verified source texts, never local notes or arbitrary neighboring files.
foreach ($line in Get-Content -LiteralPath (Join-Path $root 'references/jianghe/SHA256SUMS')) {
    if ($line -cnotmatch '^[a-f0-9]{64}  (LICENSE|(?:capabilities/)?[a-z][a-z-]+\.md)$') { throw 'Unexpected Jianghe source path' }
    $files += 'references/jianghe/' + $Matches[1]
}
if (($files | Sort-Object -Unique).Count -ne $files.Count) { throw 'Duplicate package entry' }
foreach ($file in $files) {
    $item = Get-Item -LiteralPath (Join-Path $root $file) -Force
    if ($item.PSIsContainer -or $item.LinkType) { throw "Expected a regular file for $file" }
}
$out = Join-Path $root '看盘练习室-条件论版.zip'
$temp = [IO.MemoryStream]::new()
try {
    $zip = [IO.Compression.ZipArchive]::new($temp, [IO.Compression.ZipArchiveMode]::Create, $true, [Text.Encoding]::UTF8)
    try {
        foreach ($file in $files) {
            $entry = $zip.CreateEntry($file,[IO.Compression.CompressionLevel]::Optimal)
            $entry.LastWriteTime = [DateTimeOffset]::new(2020,1,1,0,0,0,[TimeSpan]::Zero)
            $stream = $entry.Open()
            try { $stream.Write([IO.File]::ReadAllBytes((Join-Path $root $file))) }
            finally { $stream.Dispose() }
        }
    } finally { $zip.Dispose() }
    $temp.Position = 0
    $verify = [IO.Compression.ZipArchive]::new($temp, [IO.Compression.ZipArchiveMode]::Read, $true, [Text.Encoding]::UTF8)
    try {
        if ($verify.Entries.Count -ne $files.Count) { throw 'Incorrect entry count' }
        foreach ($file in $files) {
            $src = [IO.File]::ReadAllBytes((Join-Path $root $file))
            $stream = $verify.GetEntry($file).Open()
            $copy = [IO.MemoryStream]::new()
            try {
                $stream.CopyTo($copy)
                if (-not [Linq.Enumerable]::SequenceEqual[byte]($src,$copy.ToArray())) { throw "Bad entry $file" }
            } finally { $stream.Dispose(); $copy.Dispose() }
        }
    } finally { $verify.Dispose() }
    [IO.File]::WriteAllBytes($out,$temp.ToArray())
    Write-Output "Verified $($files.Count) entries in $out ($($temp.Length) bytes)."
} finally { $temp.Dispose() }
