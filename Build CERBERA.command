#!/bin/bash
# Builds and ad-hoc signs a Universal 2 application locally. No sudo or network downloads.
set -euo pipefail
cd "$(dirname "$0")"
ROOT="$PWD"
APP_NAME='CERBERA Type Studio.app'
if [[ "$(uname -s)" != Darwin ]]; then echo 'This build script must run on macOS.'; exit 1; fi
if ! /usr/bin/xcode-select -p >/dev/null 2>&1 || ! /usr/bin/xcrun --find swiftc >/dev/null 2>&1; then
  echo 'Apple Command Line Tools are required to compile the native app.'
  echo 'Select a working Xcode or Command Line Tools installation and try again.'
  exit 1
fi
SDK="$(/usr/bin/xcrun --sdk macosx --show-sdk-path)"
SWIFTC="$(/usr/bin/xcrun --find swiftc)"
LIPO="$(/usr/bin/xcrun --find lipo)"
TMP="$(/usr/bin/mktemp -d "${TMPDIR:-/tmp}/cerbera-build.XXXXXX")"
trap '/bin/rm -rf "$TMP"' EXIT
APP="$TMP/$APP_NAME"
mkdir -p "$APP/Contents/MacOS" "$APP/Contents/Resources" "$ROOT/dist"
/usr/bin/plutil -lint "$ROOT/Info.plist"
/bin/cp "$ROOT/Info.plist" "$APP/Contents/Info.plist"
/usr/bin/python3 "$ROOT/Scripts/pack_editor.py" "$APP/Contents/Resources/index.html"
/bin/cp "$ROOT/Resources/AppIcon.icns" "$APP/Contents/Resources/AppIcon.icns"
/bin/cp "$ROOT/Resources/Wordmark.svg" "$APP/Contents/Resources/"
/bin/cp -R "$ROOT/third-party/fonts" "$APP/Contents/Resources/Font Notices"
for ARCH in arm64 x86_64; do
  echo "Compiling ${ARCH}..."
  "$SWIFTC" -swift-version 5 -O -whole-module-optimization -sdk "$SDK" -target "$ARCH-apple-macos12.4" \
    -framework AppKit -framework WebKit -framework UniformTypeIdentifiers \
    "$ROOT/Sources/main.swift" -o "$TMP/CerberaStudio-$ARCH"
done
"$LIPO" -create "$TMP/CerberaStudio-arm64" "$TMP/CerberaStudio-x86_64" -output "$APP/Contents/MacOS/CerberaStudio"
chmod +x "$APP/Contents/MacOS/CerberaStudio"
printf 'APPL????' > "$APP/Contents/PkgInfo"
/usr/bin/codesign --force --sign - "$APP"
/usr/bin/codesign --verify --strict --verbose=2 "$APP"
"$LIPO" -archs "$APP/Contents/MacOS/CerberaStudio"
DEST="$ROOT/dist/$APP_NAME"
# Never silently replace a previous build; keep it in a timestamped backup directory.
if [[ -e "$DEST" ]]; then
  BACKUP="$ROOT/dist/Previous-$(date +%Y%m%d-%H%M%S)-$$"
  mkdir -p "$BACKUP"
  /bin/mv "$DEST" "$BACKUP/$APP_NAME"
fi
/usr/bin/ditto "$APP" "$DEST"
/usr/bin/codesign --verify --strict "$DEST"
echo "Built: $DEST"
ARCHIVE="$ROOT/dist/CERBERA-Type-Studio-macOS-Universal.zip"
if [[ -e "$ARCHIVE" ]]; then
  BACKUP="${BACKUP:-$ROOT/dist/Previous-$(date +%Y%m%d-%H%M%S)-$$}"
  mkdir -p "$BACKUP"
  /bin/mv "$ARCHIVE" "$BACKUP/"
fi
"$LIPO" "$DEST/Contents/MacOS/CerberaStudio" -verify_arch x86_64
"$LIPO" "$DEST/Contents/MacOS/CerberaStudio" -verify_arch arm64
/usr/bin/ditto -c -k --keepParent --norsrc "$DEST" "$ARCHIVE"
/usr/bin/ditto -x -k "$ARCHIVE" "$TMP/check"
/usr/bin/codesign --verify --strict "$TMP/check/$APP_NAME"
echo "Verified archive: $ARCHIVE"
if [[ "${1:-}" != '--no-open' ]]; then /usr/bin/open "$DEST"; fi
