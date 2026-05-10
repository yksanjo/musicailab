#!/usr/bin/env bash
# Deploy musicailab pitch pages to the Pi.
# Run from your Mac terminal: bash ~/musicailab/deploy.sh

set -e
PI=yojinbot@100.109.137.47
SRC=~/musicailab/p/
DST=/var/www/musicailab/p/

echo "→ Deploying to $PI:$DST"
rsync -avz --human-readable "$SRC" "$PI:$DST"

echo ""
echo "→ Deploying robots.txt"
rsync -avz ~/musicailab/robots.txt "$PI:/var/www/musicailab/robots.txt"

echo ""
echo "→ Verifying live URLs"
sleep 2
for url in https://musicailab.com/p/sb-pjx4n2/ https://musicailab.com/p/tc-bqr8m5/ https://musicailab.com/p/im-k7m3p9/; do
  size=$(curl -sk -o /dev/null -w "%{size_download}" "$url?nc=$(date +%s%N)")
  code=$(curl -sk -o /dev/null -w "%{http_code}" "$url?nc=$(date +%s%N)")
  printf "  %s → HTTP %s, %s bytes\n" "$url" "$code" "$size"
done

echo ""
echo "✓ Done. Public links:"
echo "  Starbase:    https://musicailab.com/p/sb-pjx4n2/"
echo "  TuneCore JP: https://musicailab.com/p/tc-bqr8m5/"
echo "  InMusic:     https://musicailab.com/p/im-k7m3p9/"
