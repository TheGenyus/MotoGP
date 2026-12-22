#!/bin/bash
set -euo pipefail

# Public check annotations should identify the failing tool without logging environment variables.
trap 'echo "::error file=scripts/ios.sh,line=$LINENO::iPhone packaging failed at line $LINENO"' ERR

output="$PWD/mobile/release/roll-and-race-unsigned.ipa"
build=$(mktemp -d)
app="$build/Payload/RollRace.app"
mkdir -p "$app"
sdk=$(xcrun --sdk iphoneos --show-sdk-path)
if ! xcrun --sdk iphoneos clang -isysroot "$sdk" -target arm64-apple-ios16.0 \
    -fobjc-arc -fblocks -O2 -framework Foundation -framework CoreGraphics -framework UIKit -framework WebKit \
    mobile/ios/main.m -o "$app/RollRace" 2>"$build/clang.log"; then
  cat "$build/clang.log" >&2
  detail=$(grep -m 1 -E 'error:|^ld:|^Undefined symbols' "$build/clang.log" || true)
  echo "::error file=mobile/ios/main.m::${detail:-iPhone compilation failed}"
  exit 1
fi
cp mobile/ios/Info.plist "$app/Info.plist"
plutil -replace CFBundleVersion -string "${GITHUB_RUN_NUMBER:-1}" "$app/Info.plist"
plutil -lint "$app/Info.plist"
cp web/icon-180.png "$app/Icon60@3x.png"
sips -z 120 120 web/icon-180.png --out "$app/Icon60@2x.png"
# Reuse the exact offline files already verified against source in the Linux job.
for file in index.html font-license.txt; do
  unzip -p mobile/release/roll-and-race.apk "assets/$file" > "$app/$file"
  test -s "$app/$file"
done
test -x "$app/RollRace"
xcrun lipo "$app/RollRace" -verify_arch arm64
xcrun otool -L "$app/RollRace"
(cd "$build" && zip -qr build.ipa Payload)
unzip -t "$build/build.ipa"
cp "$build/build.ipa" "$output"
