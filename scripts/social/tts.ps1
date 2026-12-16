param(
  [Parameter(Mandatory = $true)][string]$InputJson,
  [Parameter(Mandatory = $true)][string]$OutputDir,
  [int]$Rate = 1,
  [int]$Volume = 100
)

$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Speech
$items = Get-Content -Raw -Encoding UTF8 -LiteralPath $InputJson | ConvertFrom-Json
New-Item -ItemType Directory -Force -Path $OutputDir | Out-Null

$synth = New-Object System.Speech.Synthesis.SpeechSynthesizer
$voice = $synth.GetInstalledVoices() | Where-Object { $_.VoiceInfo.Culture.Name -eq 'en-US' } | Select-Object -First 1
if (-not $voice) { throw 'No English (en-US) text-to-speech voice is installed.' }
$synth.SelectVoice($voice.VoiceInfo.Name)
$synth.Rate = $Rate
$synth.Volume = $Volume

foreach ($item in $items) {
  if ($item.id -notmatch '^[a-z0-9-]+$') { throw "Unsafe scene id: $($item.id)" }
  $path = Join-Path $OutputDir ("raw-" + $item.id + ".wav")
  $synth.SetOutputToWaveFile($path)
  $synth.Speak([string]$item.text)
  $synth.SetOutputToNull()
  Write-Output ("tts " + $item.id + " -> " + $path)
}
$synth.Dispose()
