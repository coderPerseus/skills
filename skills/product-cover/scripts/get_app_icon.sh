#!/usr/bin/env bash
# Export a macOS app's icon as a PNG (1024px when the .icns has it).
# Usage: get_app_icon.sh /Applications/Foo.app out.png
set -euo pipefail
APP="${1:?usage: get_app_icon.sh /Applications/Foo.app out.png}"
OUT="${2:?usage: get_app_icon.sh /Applications/Foo.app out.png}"
PLIST="$APP/Contents/Info.plist"
[[ -f "$PLIST" ]] || { echo "not an app bundle: $APP" >&2; exit 1; }
NAME="$(/usr/libexec/PlistBuddy -c 'Print :CFBundleIconFile' "$PLIST" 2>/dev/null || true)"
[[ -z "$NAME" ]] && NAME="$(/usr/libexec/PlistBuddy -c 'Print :CFBundleIconName' "$PLIST" 2>/dev/null || true)"
ICNS="$APP/Contents/Resources/${NAME%.icns}.icns"
if [[ ! -f "$ICNS" ]]; then
  ICNS="$(ls "$APP"/Contents/Resources/*.icns 2>/dev/null | head -1 || true)"
fi
[[ -f "$ICNS" ]] || { echo "no .icns found in $APP (icon may live only in Assets.car; use the website's apple-touch-icon or press kit instead)" >&2; exit 1; }
sips -s format png -Z 1024 "$ICNS" --out "$OUT" >/dev/null
sips -g pixelWidth -g pixelHeight "$OUT" | tail -2
