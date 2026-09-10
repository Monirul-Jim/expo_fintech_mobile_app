#!/usr/bin/env bash
#
# Prints the base64 SHA-256 SPKI pins for every certificate in a host's TLS
# chain. Use it to refresh the hashes in src/lib/ssl-pinning.ts.
#
#   bash scripts/compute-ssl-pins.sh yzkmaldzbcjafmjbcwxs.supabase.co
#
# Requires: openssl
set -euo pipefail

HOST="${1:-yzkmaldzbcjafmjbcwxs.supabase.co}"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT

echo | openssl s_client -servername "$HOST" -connect "$HOST:443" -showcerts 2>/dev/null \
  > "$WORK/chain.txt"

awk '/BEGIN CERT/,/END CERT/' "$WORK/chain.txt" \
  | csplit -sz -f "$WORK/cert-" -b '%02d.pem' - '/BEGIN CERT/' '{*}'

echo "TLS chain for $HOST:"
for f in "$WORK"/cert-*.pem; do
  subject="$(openssl x509 -in "$f" -noout -subject | sed 's/^subject=//')"
  pin="$(openssl x509 -in "$f" -pubkey -noout \
    | openssl pkey -pubin -outform der \
    | openssl dgst -sha256 -binary \
    | openssl enc -base64)"
  printf '  %-55s %s\n' "$subject" "sha256/$pin"
done

echo
echo "Pin the intermediate + root (not the leaf — Supabase rotates it ~90d)."
