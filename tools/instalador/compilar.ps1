# Compila el instalador de Soniqus en la máquina Windows (Inno Setup 6) y lo firma con Certum (SimplySign con sesión abierta).
# Uso: compilar.ps1 -Version 1.AA.MMDD.HHMM -AppDir C:\soniqus\<v>\pkg\app [-SinFirma]
param([Parameter(Mandatory)][string]$Version, [Parameter(Mandatory)][string]$AppDir, [switch]$SinFirma)
$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
$iscc = 'C:\Program Files (x86)\Inno Setup 6\ISCC.exe'
$st = Get-ChildItem 'C:\Program Files (x86)\Windows Kits\10\bin\*\x64\signtool.exe' | Sort-Object FullName | Select-Object -Last 1 -ExpandProperty FullName
$out = Join-Path $PSScriptRoot 'salida'; New-Item -ItemType Directory -Force $out | Out-Null
if ($SinFirma) { & $iscc /Q "/DVersion=$Version" "/DAppDir=$AppDir" "/DOutDir=$out" soniqus.iss; if ($LASTEXITCODE) { throw "ISCC $LASTEXITCODE" } }
else {
  $c = Get-ChildItem Cert:\CurrentUser\My -CodeSigningCert | Where-Object { $_.Subject -like '*Jordi Ruiz Bover*' -and $_.NotAfter -gt (Get-Date) } | Sort-Object NotAfter | Select-Object -Last 1
  if (-not $c) { throw 'No hay certificado Certum (¿sesión de SimplySign abierta?)' }
  # Inno Setup: $q = comillas y $f = fichero a firmar (las comillas de PowerShell no llegan bien a ISCC)
  $firma = "certum=`$q" + $st + "`$q sign /sha1 $($c.Thumbprint) /tr http://time.certum.pl /td sha256 /fd sha256 `$f"
  # El ejecutable de la app también va firmado (dentro del instalador)
  & $st sign /sha1 $c.Thumbprint /tr http://time.certum.pl /td sha256 /fd sha256 (Join-Path $AppDir 'Soniqus.exe'); if ($LASTEXITCODE) { throw "signtool app $LASTEXITCODE" }
  & $iscc /Q "/DVersion=$Version" "/DAppDir=$AppDir" "/DOutDir=$out" /DFirmar "/S$firma" soniqus.iss; if ($LASTEXITCODE) { throw "ISCC $LASTEXITCODE" }
}
$exe = Join-Path $out "Soniqus-Setup-$Version.exe"
(Get-AuthenticodeSignature $exe).Status
Get-Item $exe | Select-Object Name, Length
