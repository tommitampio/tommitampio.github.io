Unicode true
!include "x64.nsh"
!include "WinVer.nsh"
!include "LogicLib.nsh"
!define NIMI "Sharpshooter 3D koeversio"
!define OHJELMA "Sharpshooter 3D.exe"
!define REK "Software\Microsoft\Windows\CurrentVersion\Uninstall\Sharpshooter3DKoe"
Name "${NIMI}"
Caption "Sharpshooter 3D"
OutFile "Sharpshooter-3D-koeversio.exe"
InstallDir "$LOCALAPPDATA\Programs\Sharpshooter 3D koeversio"
RequestExecutionLevel user
!ifdef NOPEA
SetCompressor zlib
!else
SetCompressor /SOLID lzma
SetCompressorDictSize 64
!endif
AutoCloseWindow true
ShowInstDetails nevershow
ShowUninstDetails nevershow
BrandingText " "
Icon "kuvake.ico"
UninstallIcon "kuvake.ico"
LoadLanguageFile "${NSISDIR}/Contrib/Language files/Finnish.nlf"
VIProductVersion "0.4.0.0"
VIAddVersionKey /LANG=1035 "ProductName" "${NIMI}"
VIAddVersionKey /LANG=1035 "FileDescription" "Sharpshooter 3D, asennus"
VIAddVersionKey /LANG=1035 "CompanyName" "Tommi Tampio"
VIAddVersionKey /LANG=1035 "LegalCopyright" "© 2026 Tommi Tampio"
VIAddVersionKey /LANG=1035 "FileVersion" "0.4.0"
VIAddVersionKey /LANG=1035 "ProductVersion" "0.4.0"
Page instfiles
UninstPage uninstConfirm
UninstPage instfiles

!macro SULJE
  StrCpy $1 0
  ${Do}
    FindWindow $0 "Chrome_WidgetWin_1" "Sharpshooter 3D"
    ${If} $0 = 0
      ${ExitDo}
    ${EndIf}
    SendMessage $0 16 0 0 /TIMEOUT=2000
    Sleep 700
    IntOp $1 $1 + 1
  ${LoopUntil} $1 > 8
!macroend

Function .onInit
  ${IfNot} ${RunningX64}
    MessageBox MB_ICONSTOP "Peli tarvitsee 64-bittisen Windowsin."
    Abort
  ${EndIf}
  ${IfNot} ${AtLeastWin10}
    MessageBox MB_ICONSTOP "Peli tarvitsee Windows 10:n tai uudemman."
    Abort
  ${EndIf}
FunctionEnd

Section
  !insertmacro SULJE
  SetOutPath "$INSTDIR"
  File /r "win/*.*"
  WriteUninstaller "$INSTDIR\Poista peli.exe"
  CreateShortCut "$DESKTOP\Sharpshooter 3D.lnk" "$INSTDIR\${OHJELMA}"
  CreateShortCut "$SMPROGRAMS\Sharpshooter 3D.lnk" "$INSTDIR\${OHJELMA}"
  WriteRegStr HKCU "${REK}" "DisplayName" "${NIMI}"
  WriteRegStr HKCU "${REK}" "DisplayIcon" "$INSTDIR\${OHJELMA}"
  WriteRegStr HKCU "${REK}" "DisplayVersion" "0.4.0"
  WriteRegStr HKCU "${REK}" "Publisher" "Tommi Tampio"
  WriteRegStr HKCU "${REK}" "UninstallString" '"$INSTDIR\Poista peli.exe"'
  WriteRegDWORD HKCU "${REK}" "NoModify" 1
  WriteRegDWORD HKCU "${REK}" "NoRepair" 1
  WriteRegDWORD HKCU "${REK}" "EstimatedSize" 360000
  Exec '"$INSTDIR\${OHJELMA}"'
SectionEnd

Section "Uninstall"
  !insertmacro SULJE
  Delete "$DESKTOP\Sharpshooter 3D.lnk"
  Delete "$SMPROGRAMS\Sharpshooter 3D.lnk"
  RMDir /r "$INSTDIR"
  DeleteRegKey HKCU "${REK}"
SectionEnd
