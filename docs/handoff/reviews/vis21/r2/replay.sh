#!/usr/bin/env bash
# From repo root, serve public-preview under /dev on localhost:8021 and dist at localhost:8022.
set -eu
q=docs/handoff/reviews/vis21
r="$q/r2"
out=$(mktemp -d)
echo "$out"
ln -s "$PWD/node_modules" "$out/node_modules"
mkdir "$out/after"
cp "$q"/{static.mjs,prose.mjs,dark.mjs} "$out/"
# Only visible UI elements are interactive. Desktop has two full screenshots, mobile four crops.
sed 's/\.article-figure img"/.article-figure img:visible"/;s/5, 7, 6, 8, 2/5, 7, 6, width === 720 ? 6 : 8, 2/' "$q/check.mjs" >"$out/check.mjs"
sha256sum -c "$r/SHA256SUMS"
node "$out/check.mjs"
node "$out/static.mjs"
node "$out/prose.mjs"
node "$out/dark.mjs"
node "$r/reference.mjs" "$out"
cp "$q/ink.mjs" "$out"
cat "$q/assets.sha256" "$r/SHA256SUMS" > "$out/assets.sha256"
node "$out/ink.mjs"
python "$r/compare.py" "$out"
