#!/usr/bin/env bash
# Rebuilds sitemap.xml for https://usualylabs.github.io/ from the local clones of the public repos.
# Run from this repo after publishing a tool or page, then commit and push.
set -euo pipefail
cd "$(dirname "$0")/.."
B=https://usualylabs.github.io; G=..; today=$(date +%F)
{ echo '<?xml version="1.0" encoding="UTF-8"?>'
  echo '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'
  u(){ echo "  <url><loc>$B/$1</loc><lastmod>$today</lastmod></url>"; }
  u ""
  for p in $(git ls-files 'openbaya/*.html' 'technology/*.html'); do u "${p%index.html}"; done
  u "interactive-htmls/"
  for s in $(grep -o '"slug": "[^"]*"' $G/interactive-htmls/tools.json | cut -d'"' -f4); do u "interactive-htmls/tools/$s/"; done
  for p in $(git -C $G/android-apps ls-files '*.html'); do u "android-apps/${p%index.html}"; done
  echo '</urlset>'; } > sitemap.xml
echo "sitemap.xml: $(grep -c '<url>' sitemap.xml) pages"
