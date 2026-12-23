#!/usr/bin/env bash
# Builds the small black and white pictures of the home page tiles, in public/media/tiles/.
# A tile is at most 360 px wide on screen. The full files are 1200 to 1900 px wide: a phone
# cannot hold 17 of them in memory and move them smoothly.
# Run it again after you add or change a picture in public/media/. Needs ImageMagick.
set -euo pipefail
cd "$(dirname "$0")/../public/media"
mkdir -p tiles
for f in *.webp films/* photos/*; do
  name="$(basename "${f%.*}")"
  magick "$f" -resize '640x640>' -colorspace Gray -strip -quality 70 "tiles/$name.webp"
done
