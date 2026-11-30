#!/usr/bin/env bash
# Builds dist/habit-pet-itch.zip for uploading to itch.io as an HTML game.
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p dist
rm -f dist/habit-pet-itch.zip
zip -r -q dist/habit-pet-itch.zip index.html style.css pet.js app.js sw.js manifest.json icons
echo "Built dist/habit-pet-itch.zip"
unzip -l dist/habit-pet-itch.zip
