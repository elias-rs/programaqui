; Instalador montado fora do Windows (NSIS). Instala só para o usuário atual, sem pedir administrador.
Unicode true
SetCompressor /SOLID lzma
Name "Programaqui"
OutFile "${SAIDA}"
InstallDir "$LOCALAPPDATA\Programs\Programaqui"
RequestExecutionLevel user
Icon "..\icones\programaqui.ico"
UninstallIcon "..\icones\programaqui.ico"
!include MUI2.nsh
!define MUI_ICON "..\icones\programaqui.ico"
!define MUI_UNICON "..\icones\programaqui.ico"
!define MUI_FINISHPAGE_RUN "$INSTDIR\Programaqui.exe"
!define MUI_FINISHPAGE_RUN_TEXT "Abrir o Programaqui"
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "PortugueseBR"
!define CHAVE "Software\Microsoft\Windows\CurrentVersion\Uninstall\Programaqui"
Section
  SetOutPath "$INSTDIR"
  File "${ORIGEM}\Programaqui.exe"
  File "${ORIGEM}\WebView2Loader.dll"
  File "${ORIGEM}\LICENSE.txt"
  WriteUninstaller "$INSTDIR\Desinstalar.exe"
  CreateShortcut "$SMPROGRAMS\Programaqui.lnk" "$INSTDIR\Programaqui.exe"
  CreateShortcut "$DESKTOP\Programaqui.lnk" "$INSTDIR\Programaqui.exe"
  ; O Windows guarda ícones antigos: pede para desenhar de novo
  System::Call 'shell32::SHChangeNotify(i 0x08000000, i 0, p 0, p 0)'
  WriteRegStr HKCU "${CHAVE}" "DisplayName" "Programaqui"
  WriteRegStr HKCU "${CHAVE}" "DisplayVersion" "0.3.0"
  WriteRegStr HKCU "${CHAVE}" "DisplayIcon" "$INSTDIR\Programaqui.exe"
  WriteRegStr HKCU "${CHAVE}" "UninstallString" '"$INSTDIR\Desinstalar.exe"'
SectionEnd
; Os perfis ficam em %LOCALAPPDATA%\Programaqui e não são apagados
Section "Uninstall"
  Delete "$INSTDIR\Programaqui.exe"
  Delete "$INSTDIR\WebView2Loader.dll"
  Delete "$INSTDIR\LICENSE.txt"
  Delete "$INSTDIR\Desinstalar.exe"
  RMDir "$INSTDIR"
  Delete "$SMPROGRAMS\Programaqui.lnk"
  Delete "$DESKTOP\Programaqui.lnk"
  DeleteRegKey HKCU "${CHAVE}"
SectionEnd
