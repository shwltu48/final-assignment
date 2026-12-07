param(
    [Parameter(Mandatory = $true)][string]$ScriptPath,
    [Parameter(Mandatory = $true)][string]$OutputDirectory
)

$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Speech
$speaker = New-Object System.Speech.Synthesis.SpeechSynthesizer
try {
    $voice = $speaker.GetInstalledVoices() | Where-Object {
        $_.Enabled -and $_.VoiceInfo.Culture.Name -eq 'ko-KR'
    } | Select-Object -First 1
    if (-not $voice) { throw 'Install a Korean Windows desktop speech voice before rendering.' }

    $speaker.SelectVoice($voice.VoiceInfo.Name)
    $speaker.Rate = 0
    $format = New-Object System.Speech.AudioFormat.SpeechAudioFormatInfo(24000, 'Sixteen', 'Mono')
    $lines = Get-Content -LiteralPath $ScriptPath -Raw -Encoding UTF8 | ConvertFrom-Json
    for ($i = 0; $i -lt $lines.Count; $i++) {
        $file = Join-Path $OutputDirectory ('{0:00}.wav' -f $i)
        $speaker.SetOutputToWaveFile($file, $format)
        $speaker.Speak($lines[$i])
        $speaker.SetOutputToNull()
    }
} finally {
    $speaker.Dispose()
}
