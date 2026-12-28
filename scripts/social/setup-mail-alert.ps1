# Sets up private Gmail SMTP credentials for the You & Me Kitchen daily failure alert.
# The app password is typed hidden, DPAPI-encrypted for this Windows user, and
# written outside the repository. It is never printed and never committed.
[CmdletBinding()]
param(
  [string]$Account = 'zfw1989@gmail.com',
  [string]$Recipient = 'zfw1989@gmail.com'
)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Security
$configPath = Join-Path $env:LOCALAPPDATA 'Wokwise\mail-alert.json'

Write-Host 'You & Me Kitchen failure-alert email setup'
Write-Host 'Google requires 2-Step Verification. Create an app password at:'
Write-Host '  https://myaccount.google.com/apppasswords'
Write-Host 'Choose the app-password option (not your normal Google password).'
Write-Host "Alert sender and recipient: $Account -> $Recipient"
Write-Host "Encrypted config file: $configPath"
$secure = Read-Host -AsSecureString 'Paste the 16-character Gmail app password (input is hidden)'
$bstr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
try {
  $plain = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($bstr)
} finally {
  [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr)
  if ($null -ne $secure) { $secure.Dispose() }
}
$normalized = $plain -replace '\s', ''
$plain = $null
if ($normalized -notmatch '^[A-Za-z0-9]{16}$') {
  throw 'That does not look like a Gmail app password (expected 16 letters after removing spaces). Nothing was saved.'
}
$bytes = [Text.Encoding]::UTF8.GetBytes($normalized)
$normalized = $null
try {
  $protected = [Security.Cryptography.ProtectedData]::Protect($bytes, $null, [Security.Cryptography.DataProtectionScope]::CurrentUser)
} finally {
  [Array]::Clear($bytes, 0, $bytes.Length)
}
New-Item -ItemType Directory -Force -Path (Split-Path -Parent $configPath) | Out-Null
$config = [ordered]@{
  version = 1
  account = $Account
  recipient = $Recipient
  passwordDpapi = [Convert]::ToBase64String($protected)
  createdAt = (Get-Date).ToUniversalTime().ToString('o')
}
$encoding = New-Object Text.UTF8Encoding($false)
[IO.File]::WriteAllText($configPath, ($config | ConvertTo-Json), $encoding)
Write-Host 'Saved the DPAPI-encrypted config for this Windows user. Now run: pnpm run social:test-alert'
