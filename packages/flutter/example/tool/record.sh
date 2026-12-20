#!/bin/sh
# Remakes the moving and still pictures in doc/ from the example app. Needs ffmpeg, on a Mac.
set -e
cd "$(dirname "$0")/.."
export FRAMES=$(mktemp -d)
flutter test tool/record_test.dart
for name in playground everyday; do
  ffmpeg -y -loglevel error -framerate 20 -i "$FRAMES/$name/%04d.png" \
    -vf "scale=360:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=256:stats_mode=full[p];[b][p]paletteuse=dither=bayer:bayer_scale=3:diff_mode=rectangle" \
    "../doc/$name.gif"
  ffmpeg -y -loglevel error -i "$FRAMES/$name/0061.png" -vf "scale=720:-1:flags=lanczos" -q:v 2 "../doc/$name.jpg"
done
ls -la ../doc
echo "Frames are in $FRAMES"
