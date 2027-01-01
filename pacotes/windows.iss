; Instalador do Windows (Inno Setup 6). Instala só para o usuário atual, sem pedir administrador.
; Uso: ISCC /DVersao=0.1.0 pacotes\windows.iss
[Setup]
; Cada programa da família tem o seu AppId. O Programaqui usava, até a 1.0.0, o mesmo do Clicaqui.
AppId={{C7F3B30D-8B1E-45B4-B5C8-F9E0533AE555}
AppName=Programaqui
AppVersion={#Versao}
AppPublisher=elias-rs
AppPublisherURL=https://github.com/elias-rs/programaqui
DefaultDirName={autopf}\Programaqui
DisableProgramGroupPage=yes
DisableDirPage=yes
PrivilegesRequired=lowest
PrivilegesRequiredOverridesAllowed=dialog
ArchitecturesAllowed=x64compatible
ArchitecturesInstallIn64BitMode=x64compatible
MinVersion=10.0
LicenseFile=..\LICENSE
SetupIconFile=..\icones\programaqui.ico
UninstallDisplayIcon={app}\programaqui.exe
OutputDir=..\entrega
OutputBaseFilename=Programaqui-{#Versao}-Windows-instalador
Compression=lzma2
SolidCompression=yes
WizardStyle=modern
CloseApplications=yes

[Languages]
Name: "pt"; MessagesFile: "compiler:Languages\BrazilianPortuguese.isl"

[Tasks]
Name: "atalho"; Description: "Criar atalho na área de trabalho"

[Files]
Source: "..\target\release\programaqui.exe"; DestDir: "{app}"; Flags: ignoreversion
Source: "..\LICENSE"; DestDir: "{app}"; DestName: "LICENSE.txt"
Source: "..\ui\fontes\LICENCA-*.txt"; DestDir: "{app}\licencas"

[Icons]
Name: "{autoprograms}\Programaqui"; Filename: "{app}\programaqui.exe"
Name: "{autodesktop}\Programaqui"; Filename: "{app}\programaqui.exe"; Tasks: atalho

[Run]
Filename: "{app}\programaqui.exe"; Description: "Abrir o Programaqui"; Flags: nowait postinstall skipifsilent

; Desinstalar não apaga os perfis: eles ficam em %LOCALAPPDATA%\Programaqui.

; Quem tinha a 1.0.0 ou anterior ficaria com dois Programaqui na lista de aplicativos.
; Tira o registro antigo só se ele for do Programaqui e desta pasta: o do Clicaqui nunca é tocado.
[Code]
procedure CurStepChanged(CurStep: TSetupStep);
var
  Chave, Nome, Pasta: String;
begin
  if CurStep <> ssPostInstall then Exit;
  Chave := 'Software\Microsoft\Windows\CurrentVersion\Uninstall\{A41F7D52-88C3-4E0B-B1C7-52E9C06F3B18}_is1';
  if RegQueryStringValue(HKA, Chave, 'DisplayName', Nome) and (Pos('Programaqui', Nome) = 1) and
     RegQueryStringValue(HKA, Chave, 'Inno Setup: App Path', Pasta) and (CompareText(Pasta, ExpandConstant('{app}')) = 0) then
    RegDeleteKeyIncludingSubkeys(HKA, Chave);
end;
