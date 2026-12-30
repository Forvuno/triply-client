#!/bin/sh
# Builds a Release app and uploads it to TestFlight, with the Apple account signed in to Xcode.
# Run it through npm, which loads .env.production: npm run ios:testflight
# --no-upload stops at an .ipa signed for the App Store, in a temporary folder.
set -eu
cd "$(dirname "$0")/.."
# CocoaPods fails without a UTF-8 locale.
export LANG=en_US.UTF-8 LC_ALL=en_US.UTF-8

out=$(mktemp -d)
case "${1-}" in
  '') # in this folder the archive shows up in Xcode's Organizer
    destination=upload
    archive="$HOME/Library/Developer/Xcode/Archives/$(date +%F)/Tripvuno-$(date +%H%M%S).xcarchive" ;;
  --no-upload)
    destination=export
    archive="$out/Tripvuno.xcarchive" ;;
  *) echo "Unknown option: $1. Only --no-upload is supported." >&2; exit 1 ;;
esac

urls="${EXPO_PUBLIC_USER_SERVICE_URL:?} ${EXPO_PUBLIC_TRAVEL_SERVICE_URL:?} ${EXPO_PUBLIC_RECOMMENDATION_SERVICE_URL:?}"
for url in $urls; do
  case "$url" in
    https://*) ;;
    *) echo "iOS blocks $url in a Release build. Use an https address in .env.production." >&2; exit 1 ;;
  esac
done

echo "==> Generating ios/ from app.json"
expo prebuild --platform ios

echo "==> Archiving a Release build (takes several minutes), log: $out/archive.log"
if ! xcodebuild -workspace ios/Tripvuno.xcworkspace -scheme Tripvuno -configuration Release \
  -destination generic/platform=iOS -archivePath "$archive" -allowProvisioningUpdates \
  archive > "$out/archive.log" 2>&1; then
  grep -E 'error:' "$out/archive.log" >&2 || tail -30 "$out/archive.log" >&2
  exit 1
fi

for url in $urls; do
  if ! grep -aqF "$url" "$archive/Products/Applications/Tripvuno.app/main.jsbundle"; then
    echo "The app was built without $url, so it was not uploaded." >&2
    exit 1
  fi
done

echo "==> Signing for the App Store ($destination)"
# By default Xcode signs with the archive's team and sets the next build number App Store Connect accepts.
options="$out/options.plist"
plutil -create xml1 "$options"
plutil -insert method -string app-store-connect "$options"
plutil -insert destination -string "$destination" "$options"
xcodebuild -exportArchive -archivePath "$archive" -exportOptionsPlist "$options" -exportPath "$out" -allowProvisioningUpdates

if [ "$destination" = upload ]; then
  echo "Uploaded. Apple processes the build for 5 to 15 minutes, then it shows up in App Store Connect > TestFlight."
else
  echo "Not uploaded. Signed app: $out/Tripvuno.ipa"
fi
