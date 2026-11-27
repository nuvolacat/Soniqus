; Instalador de Soniqus para Windows (Inno Setup 6). © NUVOLACAT
; Lo compila tools/dist-exe.mjs en la máquina Windows: ISCC /DVersion=<1.AA.MMDD.HHMM> /DAppDir=<carpeta de la app> /DOutDir=<salida> [/DFirmar]
#ifndef Version
  #define Version "0.0.0.0"
#endif
#ifndef AppDir
  #define AppDir "app"
#endif
#ifndef OutDir
  #define OutDir "."
#endif

[Setup]
AppId={{8C2E6C51-3F7A-4B5E-9A0D-50A1C9E2B7F3}
AppName=Soniqus
AppVersion={#Version}
AppVerName=Soniqus {#Version}
AppPublisher=NUVOLACAT
AppPublisherURL=https://soniqus.com
AppSupportURL=https://soniqus.com
AppCopyright=© 2026 NUVOLACAT
VersionInfoVersion={#Version}
VersionInfoCompany=NUVOLACAT
VersionInfoDescription=Instalador de Soniqus
DefaultDirName={autopf}\Soniqus
DefaultGroupName=Soniqus
DisableProgramGroupPage=yes
DisableDirPage=no
DisableWelcomePage=no
LicenseFile=LICENSE.txt
PrivilegesRequired=admin
ArchitecturesAllowed=x64compatible
ArchitecturesInstallIn64BitMode=x64compatible
MinVersion=10.0.17763
ChangesAssociations=yes
CloseApplications=yes
SetupIconFile=soniqus.ico
UninstallDisplayIcon={app}\Soniqus.exe
UninstallDisplayName=Soniqus
WizardStyle=modern
WizardImageFile=lateral.bmp
WizardSmallImageFile=pequena.bmp
OutputDir={#OutDir}
OutputBaseFilename=Soniqus-Setup-{#Version}
Compression=lzma2/max
SolidCompression=yes
ShowLanguageDialog=auto
#ifdef Firmar
SignTool=certum
SignedUninstaller=yes
#endif

[Languages]
Name: "spanish"; MessagesFile: "compiler:Languages\Spanish.isl"
Name: "catalan"; MessagesFile: "compiler:Languages\Catalan.isl"
Name: "english"; MessagesFile: "compiler:Default.isl"

[Messages]
spanish.WizardSelectTasks=Formatos de archivo
spanish.SelectTasksDesc=¿Qué archivos quiere abrir con Soniqus?
spanish.SelectTasksLabel2=Marque los formatos que quiere abrir con Soniqus al hacer doble clic y pulse Siguiente.
catalan.WizardSelectTasks=Formats de fitxer
catalan.SelectTasksDesc=Quins fitxers voleu obrir amb Soniqus?
catalan.SelectTasksLabel2=Marqueu els formats que voleu obrir amb Soniqus en fer doble clic i premeu Següent.
english.WizardSelectTasks=File formats
english.SelectTasksDesc=Which files do you want to open with Soniqus?
english.SelectTasksLabel2=Tick the formats you want to open with Soniqus when you double-click them, then click Next.

[CustomMessages]
spanish.GrupoAudio=Abrir estos formatos de audio con Soniqus:
catalan.GrupoAudio=Obre aquests formats d'àudio amb Soniqus:
english.GrupoAudio=Open these audio formats with Soniqus:
spanish.GrupoListas=Abrir estas listas de reproducción con Soniqus:
catalan.GrupoListas=Obre aquestes llistes de reproducció amb Soniqus:
english.GrupoListas=Open these playlist formats with Soniqus:
spanish.GrupoOtros=Accesos directos:
catalan.GrupoOtros=Dreceres:
english.GrupoOtros=Shortcuts:
spanish.Escritorio=Crear un acceso directo en el escritorio
catalan.Escritorio=Crea una drecera a l'escriptori
english.Escritorio=Create a desktop shortcut
spanish.SelTodo=Seleccionar todo
catalan.SelTodo=Selecciona-ho tot
english.SelTodo=Select all
spanish.DeselTodo=Deseleccionar todo
catalan.DeselTodo=Desselecciona-ho tot
english.DeselTodo=Deselect all
spanish.TipoAudio=Archivo de audio
catalan.TipoAudio=Fitxer d'àudio
english.TipoAudio=Audio file
spanish.TipoLista=Lista de reproducción
catalan.TipoLista=Llista de reproducció
english.TipoLista=Playlist
spanish.Descripcion=Reproductor de música de escritorio con visuales y ecualizador de 20 bandas.
catalan.Descripcion=Reproductor de música d'escriptori amb visuals i equalitzador de 20 bandes.
english.Descripcion=Desktop music player with visuals and a 20-band equalizer.

[Tasks]
Name: "fmt_mp3"; Description: ".mp3  —  MP3"; GroupDescription: "{cm:GrupoAudio}"
Name: "fmt_wav"; Description: ".wav  —  WAV"; GroupDescription: "{cm:GrupoAudio}"
Name: "fmt_ogg"; Description: ".ogg  —  Ogg Vorbis"; GroupDescription: "{cm:GrupoAudio}"
Name: "fmt_flac"; Description: ".flac  —  FLAC"; GroupDescription: "{cm:GrupoAudio}"
Name: "fmt_m4a"; Description: ".m4a  —  M4A / AAC"; GroupDescription: "{cm:GrupoAudio}"
Name: "fmt_aac"; Description: ".aac  —  AAC"; GroupDescription: "{cm:GrupoAudio}"
Name: "fmt_opus"; Description: ".opus  —  Opus"; GroupDescription: "{cm:GrupoAudio}"
Name: "fmt_m3u"; Description: ".m3u  —  M3U"; GroupDescription: "{cm:GrupoListas}"
Name: "fmt_m3u8"; Description: ".m3u8  —  M3U8"; GroupDescription: "{cm:GrupoListas}"
Name: "fmt_pls"; Description: ".pls  —  PLS"; GroupDescription: "{cm:GrupoListas}"
Name: "fmt_cue"; Description: ".cue  —  CUE"; GroupDescription: "{cm:GrupoListas}"
Name: "escritorio"; Description: "{cm:Escritorio}"; GroupDescription: "{cm:GrupoOtros}"

[Files]
Source: "{#AppDir}\*"; DestDir: "{app}"; Flags: ignoreversion recursesubdirs createallsubdirs

[Icons]
Name: "{autoprograms}\Soniqus"; Filename: "{app}\Soniqus.exe"
Name: "{autodesktop}\Soniqus"; Filename: "{app}\Soniqus.exe"; Tasks: escritorio

[Registry]
; Tipos de archivo de Soniqus (los formatos elegidos apuntan aquí)
Root: HKA; Subkey: "Software\Classes\Soniqus.Audio"; ValueType: string; ValueName: ""; ValueData: "{cm:TipoAudio}"; Flags: uninsdeletekey
Root: HKA; Subkey: "Software\Classes\Soniqus.Audio\DefaultIcon"; ValueType: string; ValueName: ""; ValueData: "{app}\Soniqus.exe,0"
Root: HKA; Subkey: "Software\Classes\Soniqus.Audio\shell\open\command"; ValueType: string; ValueName: ""; ValueData: """{app}\Soniqus.exe"" ""%1"""
Root: HKA; Subkey: "Software\Classes\Soniqus.Playlist"; ValueType: string; ValueName: ""; ValueData: "{cm:TipoLista}"; Flags: uninsdeletekey
Root: HKA; Subkey: "Software\Classes\Soniqus.Playlist\DefaultIcon"; ValueType: string; ValueName: ""; ValueData: "{app}\Soniqus.exe,0"
Root: HKA; Subkey: "Software\Classes\Soniqus.Playlist\shell\open\command"; ValueType: string; ValueName: ""; ValueData: """{app}\Soniqus.exe"" ""%1"""
Root: HKA; Subkey: "Software\Classes\Applications\Soniqus.exe"; ValueType: string; ValueName: "FriendlyAppName"; ValueData: "Soniqus"; Flags: uninsdeletekey
Root: HKA; Subkey: "Software\Classes\Applications\Soniqus.exe\shell\open\command"; ValueType: string; ValueName: ""; ValueData: """{app}\Soniqus.exe"" ""%1"""
; «Aplicaciones predeterminadas» de Windows
Root: HKA; Subkey: "Software\Soniqus"; Flags: uninsdeletekey
Root: HKA; Subkey: "Software\Soniqus\Capabilities"; ValueType: string; ValueName: "ApplicationName"; ValueData: "Soniqus"
Root: HKA; Subkey: "Software\Soniqus\Capabilities"; ValueType: string; ValueName: "ApplicationDescription"; ValueData: "{cm:Descripcion}"
Root: HKA; Subkey: "Software\RegisteredApplications"; ValueType: string; ValueName: "Soniqus"; ValueData: "Software\Soniqus\Capabilities"; Flags: uninsdeletevalue
Root: HKA; Subkey: "Software\Classes\.mp3\OpenWithProgids"; ValueType: string; ValueName: "Soniqus.Audio"; ValueData: ""; Flags: uninsdeletevalue; Tasks: fmt_mp3
Root: HKA; Subkey: "Software\Classes\.mp3"; ValueType: string; ValueName: ""; ValueData: "Soniqus.Audio"; Flags: uninsdeletevalue; Tasks: fmt_mp3
Root: HKA; Subkey: "Software\Soniqus\Capabilities\FileAssociations"; ValueType: string; ValueName: ".mp3"; ValueData: "Soniqus.Audio"; Tasks: fmt_mp3
Root: HKA; Subkey: "Software\Classes\Applications\Soniqus.exe\SupportedTypes"; ValueType: string; ValueName: ".mp3"; ValueData: ""; Tasks: fmt_mp3
Root: HKA; Subkey: "Software\Classes\.wav\OpenWithProgids"; ValueType: string; ValueName: "Soniqus.Audio"; ValueData: ""; Flags: uninsdeletevalue; Tasks: fmt_wav
Root: HKA; Subkey: "Software\Classes\.wav"; ValueType: string; ValueName: ""; ValueData: "Soniqus.Audio"; Flags: uninsdeletevalue; Tasks: fmt_wav
Root: HKA; Subkey: "Software\Soniqus\Capabilities\FileAssociations"; ValueType: string; ValueName: ".wav"; ValueData: "Soniqus.Audio"; Tasks: fmt_wav
Root: HKA; Subkey: "Software\Classes\Applications\Soniqus.exe\SupportedTypes"; ValueType: string; ValueName: ".wav"; ValueData: ""; Tasks: fmt_wav
Root: HKA; Subkey: "Software\Classes\.ogg\OpenWithProgids"; ValueType: string; ValueName: "Soniqus.Audio"; ValueData: ""; Flags: uninsdeletevalue; Tasks: fmt_ogg
Root: HKA; Subkey: "Software\Classes\.ogg"; ValueType: string; ValueName: ""; ValueData: "Soniqus.Audio"; Flags: uninsdeletevalue; Tasks: fmt_ogg
Root: HKA; Subkey: "Software\Soniqus\Capabilities\FileAssociations"; ValueType: string; ValueName: ".ogg"; ValueData: "Soniqus.Audio"; Tasks: fmt_ogg
Root: HKA; Subkey: "Software\Classes\Applications\Soniqus.exe\SupportedTypes"; ValueType: string; ValueName: ".ogg"; ValueData: ""; Tasks: fmt_ogg
Root: HKA; Subkey: "Software\Classes\.flac\OpenWithProgids"; ValueType: string; ValueName: "Soniqus.Audio"; ValueData: ""; Flags: uninsdeletevalue; Tasks: fmt_flac
Root: HKA; Subkey: "Software\Classes\.flac"; ValueType: string; ValueName: ""; ValueData: "Soniqus.Audio"; Flags: uninsdeletevalue; Tasks: fmt_flac
Root: HKA; Subkey: "Software\Soniqus\Capabilities\FileAssociations"; ValueType: string; ValueName: ".flac"; ValueData: "Soniqus.Audio"; Tasks: fmt_flac
Root: HKA; Subkey: "Software\Classes\Applications\Soniqus.exe\SupportedTypes"; ValueType: string; ValueName: ".flac"; ValueData: ""; Tasks: fmt_flac
Root: HKA; Subkey: "Software\Classes\.m4a\OpenWithProgids"; ValueType: string; ValueName: "Soniqus.Audio"; ValueData: ""; Flags: uninsdeletevalue; Tasks: fmt_m4a
Root: HKA; Subkey: "Software\Classes\.m4a"; ValueType: string; ValueName: ""; ValueData: "Soniqus.Audio"; Flags: uninsdeletevalue; Tasks: fmt_m4a
Root: HKA; Subkey: "Software\Soniqus\Capabilities\FileAssociations"; ValueType: string; ValueName: ".m4a"; ValueData: "Soniqus.Audio"; Tasks: fmt_m4a
Root: HKA; Subkey: "Software\Classes\Applications\Soniqus.exe\SupportedTypes"; ValueType: string; ValueName: ".m4a"; ValueData: ""; Tasks: fmt_m4a
Root: HKA; Subkey: "Software\Classes\.aac\OpenWithProgids"; ValueType: string; ValueName: "Soniqus.Audio"; ValueData: ""; Flags: uninsdeletevalue; Tasks: fmt_aac
Root: HKA; Subkey: "Software\Classes\.aac"; ValueType: string; ValueName: ""; ValueData: "Soniqus.Audio"; Flags: uninsdeletevalue; Tasks: fmt_aac
Root: HKA; Subkey: "Software\Soniqus\Capabilities\FileAssociations"; ValueType: string; ValueName: ".aac"; ValueData: "Soniqus.Audio"; Tasks: fmt_aac
Root: HKA; Subkey: "Software\Classes\Applications\Soniqus.exe\SupportedTypes"; ValueType: string; ValueName: ".aac"; ValueData: ""; Tasks: fmt_aac
Root: HKA; Subkey: "Software\Classes\.opus\OpenWithProgids"; ValueType: string; ValueName: "Soniqus.Audio"; ValueData: ""; Flags: uninsdeletevalue; Tasks: fmt_opus
Root: HKA; Subkey: "Software\Classes\.opus"; ValueType: string; ValueName: ""; ValueData: "Soniqus.Audio"; Flags: uninsdeletevalue; Tasks: fmt_opus
Root: HKA; Subkey: "Software\Soniqus\Capabilities\FileAssociations"; ValueType: string; ValueName: ".opus"; ValueData: "Soniqus.Audio"; Tasks: fmt_opus
Root: HKA; Subkey: "Software\Classes\Applications\Soniqus.exe\SupportedTypes"; ValueType: string; ValueName: ".opus"; ValueData: ""; Tasks: fmt_opus
Root: HKA; Subkey: "Software\Classes\.m3u\OpenWithProgids"; ValueType: string; ValueName: "Soniqus.Playlist"; ValueData: ""; Flags: uninsdeletevalue; Tasks: fmt_m3u
Root: HKA; Subkey: "Software\Classes\.m3u"; ValueType: string; ValueName: ""; ValueData: "Soniqus.Playlist"; Flags: uninsdeletevalue; Tasks: fmt_m3u
Root: HKA; Subkey: "Software\Soniqus\Capabilities\FileAssociations"; ValueType: string; ValueName: ".m3u"; ValueData: "Soniqus.Playlist"; Tasks: fmt_m3u
Root: HKA; Subkey: "Software\Classes\Applications\Soniqus.exe\SupportedTypes"; ValueType: string; ValueName: ".m3u"; ValueData: ""; Tasks: fmt_m3u
Root: HKA; Subkey: "Software\Classes\.m3u8\OpenWithProgids"; ValueType: string; ValueName: "Soniqus.Playlist"; ValueData: ""; Flags: uninsdeletevalue; Tasks: fmt_m3u8
Root: HKA; Subkey: "Software\Classes\.m3u8"; ValueType: string; ValueName: ""; ValueData: "Soniqus.Playlist"; Flags: uninsdeletevalue; Tasks: fmt_m3u8
Root: HKA; Subkey: "Software\Soniqus\Capabilities\FileAssociations"; ValueType: string; ValueName: ".m3u8"; ValueData: "Soniqus.Playlist"; Tasks: fmt_m3u8
Root: HKA; Subkey: "Software\Classes\Applications\Soniqus.exe\SupportedTypes"; ValueType: string; ValueName: ".m3u8"; ValueData: ""; Tasks: fmt_m3u8
Root: HKA; Subkey: "Software\Classes\.pls\OpenWithProgids"; ValueType: string; ValueName: "Soniqus.Playlist"; ValueData: ""; Flags: uninsdeletevalue; Tasks: fmt_pls
Root: HKA; Subkey: "Software\Classes\.pls"; ValueType: string; ValueName: ""; ValueData: "Soniqus.Playlist"; Flags: uninsdeletevalue; Tasks: fmt_pls
Root: HKA; Subkey: "Software\Soniqus\Capabilities\FileAssociations"; ValueType: string; ValueName: ".pls"; ValueData: "Soniqus.Playlist"; Tasks: fmt_pls
Root: HKA; Subkey: "Software\Classes\Applications\Soniqus.exe\SupportedTypes"; ValueType: string; ValueName: ".pls"; ValueData: ""; Tasks: fmt_pls
Root: HKA; Subkey: "Software\Classes\.cue\OpenWithProgids"; ValueType: string; ValueName: "Soniqus.Playlist"; ValueData: ""; Flags: uninsdeletevalue; Tasks: fmt_cue
Root: HKA; Subkey: "Software\Classes\.cue"; ValueType: string; ValueName: ""; ValueData: "Soniqus.Playlist"; Flags: uninsdeletevalue; Tasks: fmt_cue
Root: HKA; Subkey: "Software\Soniqus\Capabilities\FileAssociations"; ValueType: string; ValueName: ".cue"; ValueData: "Soniqus.Playlist"; Tasks: fmt_cue
Root: HKA; Subkey: "Software\Classes\Applications\Soniqus.exe\SupportedTypes"; ValueType: string; ValueName: ".cue"; ValueData: ""; Tasks: fmt_cue

[Run]
Filename: "{app}\Soniqus.exe"; Description: "{cm:LaunchProgram,Soniqus}"; Flags: nowait postinstall skipifsilent

[UninstallDelete]
Type: filesandordirs; Name: "{app}"

[Code]
// Botones «Seleccionar todo» / «Deseleccionar todo» para la lista de formatos (página de tareas)
var
  BotonTodo, BotonNada: TNewButton;

procedure MarcarFormatos(Valor: Boolean);
var
  I: Integer;
begin
  for I := 0 to WizardForm.TasksList.Items.Count - 1 do
    if Copy(WizardForm.TasksList.ItemCaption[I], 1, 1) = '.' then
      WizardForm.TasksList.Checked[I] := Valor;
  WizardForm.TasksList.Invalidate;
end;

procedure BotonTodoClick(Sender: TObject);
begin
  MarcarFormatos(True);
end;

procedure BotonNadaClick(Sender: TObject);
begin
  MarcarFormatos(False);
end;

procedure InitializeWizard;
var
  Lista: TNewCheckListBox;
begin
  Lista := WizardForm.TasksList;
  Lista.Height := Lista.Height - ScaleY(34);
  BotonTodo := TNewButton.Create(WizardForm);
  BotonTodo.Parent := Lista.Parent;
  BotonTodo.Caption := CustomMessage('SelTodo');
  BotonTodo.Left := Lista.Left;
  BotonTodo.Top := Lista.Top + Lista.Height + ScaleY(8);
  BotonTodo.Width := ScaleX(140);
  BotonTodo.Height := ScaleY(26);
  BotonTodo.OnClick := @BotonTodoClick;
  BotonNada := TNewButton.Create(WizardForm);
  BotonNada.Parent := Lista.Parent;
  BotonNada.Caption := CustomMessage('DeselTodo');
  BotonNada.Left := BotonTodo.Left + BotonTodo.Width + ScaleX(8);
  BotonNada.Top := BotonTodo.Top;
  BotonNada.Width := ScaleX(140);
  BotonNada.Height := ScaleY(26);
  BotonNada.OnClick := @BotonNadaClick;
end;
