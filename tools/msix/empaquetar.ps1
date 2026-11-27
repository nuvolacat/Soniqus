# Crea el MSIX de Soniqus en la máquina Windows de compilación a partir de C:\soniqus\<versión>\pkg (lo sube tools/dist-win.mjs).
# Uso: empaquetar.ps1 -Dir C:\soniqus\<v> -Nombre Soniqus-<v>-x64.msix [-Firmar self]
#  - Para la Store va SIN firmar (la firma Microsoft al publicar).
#  - -Firmar self: firma de pruebas con certificado autofirmado del mismo editor (confiado en LocalMachine\TrustedPeople) para instalarlo aquí.
param([Parameter(Mandatory)][string]$Dir, [Parameter(Mandatory)][string]$Nombre, [ValidateSet('no', 'self')][string]$Firmar = 'no')
$ErrorActionPreference = 'Stop'
$kits = 'C:\Program Files (x86)\Windows Kits\10\bin'
$makeappx = Get-ChildItem "$kits\*\x64\makeappx.exe" | Sort-Object FullName | Select-Object -Last 1 -ExpandProperty FullName
$signtool = Get-ChildItem "$kits\*\x64\signtool.exe" | Sort-Object FullName | Select-Object -Last 1 -ExpandProperty FullName
$msix = Join-Path $Dir $Nombre
$makepri = Get-ChildItem "$kits\*\x64\makepri.exe" | Sort-Object FullName | Select-Object -Last 1 -ExpandProperty FullName
# resources.pri: índice de los logotipos por escala (scale-100/200, targetsize) para que el manifiesto los encuentre
$pkgDir = Join-Path $Dir 'pkg'; $cfg = Join-Path $Dir 'priconfig.xml'
& $makepri createconfig /cf $cfg /dq es-ES /pv 10.0.0 /o | Out-Null
& $makepri new /pr $pkgDir /cf $cfg /mn (Join-Path $pkgDir 'AppxManifest.xml') /of (Join-Path $pkgDir 'resources.pri') /o | Select-Object -Last 1
if ($LASTEXITCODE) { throw "makepri $LASTEXITCODE" }
& $makeappx pack /o /d (Join-Path $Dir 'pkg') /p $msix | Select-Object -Last 2
if ($LASTEXITCODE) { throw "makeappx $LASTEXITCODE" }
if ($Firmar -eq 'self') {
  # Certificado de pruebas del mismo editor, creado en el Mac (~/.nuvola-msix-pruebas) y copiado a C:\soniqus:
  # New-SelfSignedCertificate se cuelga por SSH en esta máquina. Se confía en LocalMachine\TrustedPeople para poder instalar.
  Import-Certificate -FilePath C:\soniqus\pruebas.cer -CertStoreLocation Cert:\LocalMachine\TrustedPeople | Out-Null
  & $signtool sign /fd sha256 /f C:\soniqus\pruebas.pfx /p $env:MSIX_PFX_PASS $msix | Select-Object -Last 1
  if ($LASTEXITCODE) { throw "signtool $LASTEXITCODE" }
}
Get-Item $msix | Select-Object Name, Length
