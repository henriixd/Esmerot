Unicode true
!include MUI2.nsh
Name "Esmerot"
OutFile "/home/claude/app/out/Esmerot-Instalador.exe"
InstallDir "$LOCALAPPDATA\Programs\Esmerot"
RequestExecutionLevel user
SetCompressor /SOLID lzma
SetCompressorDictSize 64
!define MUI_ICON "/home/claude/app/pc/icon.ico"
!define MUI_UNICON "/home/claude/app/pc/icon.ico"
!define MUI_FINISHPAGE_RUN "$INSTDIR\Esmerot.exe"
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "PortugueseBR"
!define U "Software\Microsoft\Windows\CurrentVersion\Uninstall\Esmerot"
Section
SetOutPath "$INSTDIR"
File /r "/home/claude/app/pc/win/*"
WriteUninstaller "$INSTDIR\Desinstalar.exe"
CreateShortcut "$DESKTOP\Esmerot.lnk" "$INSTDIR\Esmerot.exe"
CreateShortcut "$SMPROGRAMS\Esmerot.lnk" "$INSTDIR\Esmerot.exe"
WriteRegStr HKCU "${U}" "DisplayName" "Esmerot"
WriteRegStr HKCU "${U}" "DisplayIcon" "$INSTDIR\Esmerot.exe"
WriteRegStr HKCU "${U}" "Publisher" "Esmerot"
WriteRegStr HKCU "${U}" "UninstallString" '"$INSTDIR\Desinstalar.exe"'
SectionEnd
Section Uninstall
Delete "$DESKTOP\Esmerot.lnk"
Delete "$SMPROGRAMS\Esmerot.lnk"
RMDir /r "$INSTDIR\resources"
RMDir /r "$INSTDIR\locales"
Delete "$INSTDIR\*.*"
RMDir "$INSTDIR"
DeleteRegKey HKCU "${U}"
SectionEnd
