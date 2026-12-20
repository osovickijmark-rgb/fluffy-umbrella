#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
rm -f public/Twinfy.zip
zip -qr public/Twinfy.zip README.md archive.sh src public/*.jpg public/*.webp package.json package-lock.json tsconfig.json next.config.ts drizzle.config.ts postcss.config.mjs eslint.config.mjs -x '*/.env*' '*.tsbuildinfo'
