#!/bin/sh
# Remakes doc/playground.gif and doc/everyday.gif from the example app. Needs ffmpeg, on a Mac.
set -e
cd "$(dirname "$0")/.."
export FRAMES=$(mktemp -d)
flutter test tool/record_test.dart
for name in playground everyday; do
  ffmpeg -y -loglevel error -framerate 20 -i "$FRAMES/$name/%04d.png" \
    -vf "scale=360:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=256:stats_mode=full[p];[b][p]paletteuse=dither=bayer:bayer_scale=3:diff_mode=rectangle" \
    "../doc/$name.gif"
done
ls -la ../doc
echo "Frames are in $FRAMES"
