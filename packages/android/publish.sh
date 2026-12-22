#!/bin/sh
# Makes the file you upload to Maven Central: teqons/build/teqons-central.zip. It sends nothing by itself.
# Needs a signing key on this computer (gpg --list-secret-keys). Use --unsigned to rehearse without one.
set -e
cd "$(dirname "$0")"
rm -rf teqons/build/central teqons/build/teqons-central.zip
[ "$1" = --unsigned ] || sign=-Psign
./gradlew -q :teqons:publishReleasePublicationToBundleRepository $sign
cd teqons/build/central
find . -name 'maven-metadata*' -delete
zip -qr ../teqons-central.zip com
echo "Ready: packages/android/teqons/build/teqons-central.zip"
[ "$1" = --unsigned ] && echo "This one is not signed, so Maven Central will refuse it." || true
echo "Upload it at https://central.sonatype.com/publishing"
