#!/usr/bin/env bash
# Makes the smaller WebP copies of the pictures in public/images. Run after adding
# or replacing one, and commit the result. Uploaded photos are handled on the server.
set -euo pipefail
cd "$(dirname "$0")/../public/images"
for src in *.jpg *.png *.webp; do
  [ "$src" = logo.png ] && continue
  for width in 480 828 1200 1600; do
    out="w/$width/$src.webp"
    mkdir -p "w/$width"
    limit=$((width <= 828 ? 90000 : 300000))
    for quality in 76 68 60 52 44; do
      magick "$src" -auto-orient -resize "${width}x>" -strip -quality "$quality" "$out"
      [ "$(stat -c %s "$out")" -le "$limit" ] && break
    done
  done
done
