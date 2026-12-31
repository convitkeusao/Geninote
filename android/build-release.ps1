# Dựng bản cài đặt GeniNote, ký bằng khóa riêng của bạn.
# Mật khẩu chỉ nằm trong bộ nhớ lúc chạy, không ghi ra tệp nào.
param([string]$Key = "$env:USERPROFILE\geninote-keys\geninote.p12")
$ErrorActionPreference = 'Stop'

function Stop-Build([string]$Message) { Write-Host $Message -ForegroundColor Red; exit 1 }

$keytool = "$env:JAVA_HOME\bin\keytool.exe"
if (-not $env:JAVA_HOME -or -not (Test-Path $keytool)) { Stop-Build 'Chưa có JDK 17, hoặc JAVA_HOME trỏ sai chỗ.' }
$signer = "$env:ANDROID_HOME\build-tools\36.0.0\apksigner.bat"
if (-not $env:ANDROID_HOME -or -not (Test-Path $signer)) { Stop-Build 'Chưa có Android SDK (build-tools 36.0.0), hoặc ANDROID_HOME trỏ sai chỗ.' }

$repo = (Resolve-Path "$PSScriptRoot\..").Path
$Key = $ExecutionContext.SessionState.Path.GetUnresolvedProviderPathFromPSPath($Key)
if ($Key.StartsWith("$repo\", [StringComparison]::OrdinalIgnoreCase)) { Stop-Build 'Hãy để khóa ngoài thư mục dự án để không lỡ đưa lên GitHub.' }

if (-not (Test-Path $Key)) {
    Write-Host "Chưa có khóa. Tạo khóa mới tại $Key"
    New-Item -ItemType Directory -Force (Split-Path $Key) | Out-Null
    & $keytool -genkeypair -storetype PKCS12 -keystore $Key -alias geninote -keyalg RSA -keysize 4096 -validity 10000 -dname 'CN=GeniNote'
    if ($LASTEXITCODE -ne 0) { Stop-Build 'Không tạo được khóa.' }
    Write-Host 'Hãy sao lưu tệp khóa và mật khẩu. Mất khóa thì không cập nhật đè lên bản đã cài được.' -ForegroundColor Yellow
}

$secret = Read-Host 'Mật khẩu khóa' -AsSecureString
$apk = "$PSScriptRoot\app\build\outputs\apk\release\app-release.apk"
if (Test-Path $apk) { Remove-Item $apk }
Push-Location $PSScriptRoot
try {
    $env:GENINOTE_KEYSTORE = $Key
    $env:GENINOTE_PASSWORD = (New-Object Net.NetworkCredential('', $secret)).Password
    & .\gradlew.bat assembleRelease --no-daemon '-PreactNativeArchitectures=arm64-v8a'
    $built = $LASTEXITCODE
} finally {
    Remove-Item Env:GENINOTE_KEYSTORE, Env:GENINOTE_PASSWORD -ErrorAction SilentlyContinue
    Pop-Location
}
if ($built -ne 0 -or -not (Test-Path $apk)) { Stop-Build 'Dựng thất bại. Xem lỗi ở trên.' }

$certs = & $signer verify --print-certs $apk
if ($LASTEXITCODE -ne 0) { Stop-Build 'Chữ ký không hợp lệ. Đừng cài tệp này.' }
if ($certs -match 'CN=Android Debug') { Stop-Build 'Tệp đang ký bằng khóa thử nghiệm. Đừng cài.' }
$sha1 = [regex]::Match(($certs -join "`n"), 'SHA-1 digest: ([0-9a-f]{40})').Groups[1].Value.ToUpper()
Write-Host "Xong: $apk" -ForegroundColor Green
Write-Host ('SHA-1 để khai báo ở Google Cloud: ' + (($sha1 -split '(..)' | Where-Object { $_ }) -join ':'))
