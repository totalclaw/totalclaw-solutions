param([switch]$NoBrowser)
$ErrorActionPreference = 'Stop'
$root = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$origin = 'http://127.0.0.1:47835'
$keyPath = Join-Path $root 'work/personal-studio/browser.key'
function Test-StudioReady {
    try {
        $reply = Invoke-RestMethod -Uri ($origin + '/local-health') -TimeoutSec 2
        return $reply.service -eq 'frame-personal-studio'
    } catch { return $false }
}
if (-not (Test-StudioReady)) {
    $cli = Join-Path $root 'work/dreamina.exe'
    if (-not $env:FRAME_LOCAL_DREAMINA -and -not (Test-Path -LiteralPath $cli)) {
        $cmd = Get-Command dreamina.exe -ErrorAction SilentlyContinue
        if ($cmd) { $env:FRAME_LOCAL_DREAMINA = $cmd.Source }
    }
    $nodeCmd = Get-Command node.exe -ErrorAction SilentlyContinue
    if ($nodeCmd) { $node = $nodeCmd.Source }
    else {
        $pkg = Get-AppxPackage -Name 'OpenAI.CodexPrimaryRuntime*' | Sort-Object Version -Descending | Select-Object -First 1
        if (-not $pkg) { throw 'Node.js 22 or the Codex Node runtime is required.' }
        $node = Join-Path $pkg.InstallLocation 'dependencies/node/bin/node.exe'
    }
    $cacheDir = Join-Path $root 'work/personal-studio'
    [void][IO.Directory]::CreateDirectory($cacheDir)
    $entry = Join-Path $PSScriptRoot 'server.mjs'
    $process = Start-Process -FilePath $node -ArgumentList ('"' + $entry + '"') -WorkingDirectory $root -WindowStyle Hidden -PassThru -RedirectStandardError (Join-Path $cacheDir 'server.err') -RedirectStandardOutput (Join-Path $cacheDir 'server.log')
    for ($i=0; $i -lt 24; $i++) {
        if (Test-StudioReady) { break }
        if ($process.HasExited) { throw 'The local server could not start. See work/personal-studio/server.err.' }
        Start-Sleep -Milliseconds 250
    }
}
if (-not (Test-StudioReady)) { throw 'Local studio did not become ready.' }
if (-not $NoBrowser) {
    $key = [IO.File]::ReadAllText($keyPath).Trim()
    if ($key -notmatch '^[a-f0-9]{64}$') { throw 'Unable to open this local workspace.' }
    $headers = @{ Origin = $origin; 'X-Local-Session' = $key }
    $ticket = Invoke-RestMethod -Method Post -Uri ($origin + '/api/local-launch') -Headers $headers
    Start-Process $ticket.url
}
Write-Output "Frame Studio is ready at $origin"

