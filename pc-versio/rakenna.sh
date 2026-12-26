#!/bin/bash
# Rakentaa Windows-asennustiedoston live-pelistä: pc-versio/rakenna.sh [--nopea]
# Tarvitaan: python3 + Pillow, node + npm, unzip, curl ja makensis (Ubuntussa: apt-get install nsis)
set -e
S="$(cd "$(dirname "$0")" && pwd)"; T="${TYO:-/tmp/pc-versio-tyo}"; V=35.7.5
SUMMA=b87b2d6167845ece1d373eb37f5ce49868a07ec90203de44b6bd415d6c673c6d
mkdir -p "$T"; cd "$T"
[ -f electron.zip ] || curl -fsSL -o electron.zip "https://github.com/electron/electron/releases/download/v$V/electron-v$V-win32-x64.zip"
echo "$SUMMA  electron.zip" | sha256sum -c -
[ -d node_modules/resedit ] || { npm init -y >/dev/null; npm i --no-audit --no-fund @electron/asar resedit @electron/fuses; }
python3 "$S/kokoa.py" app
python3 -c "from PIL import Image;Image.open('$S/../ta-kuvake-512.png').convert('RGBA').save('kuvake.ico',sizes=[(n,n) for n in (16,24,32,48,64,128,256)])"
rm -rf win; mkdir win; unzip -q electron.zip -d win
mkdir win/lisenssit; cp "$S"/fontit/OFL-*.txt win/lisenssit/
cp "$S/paketoi.mjs" "$S/asennus.nsi" .
node paketoi.mjs
makensis -V2 $([ "$1" = "--nopea" ] && echo -DNOPEA) asennus.nsi
ls -la "$T/Sharpshooter-3D-koeversio.exe"
