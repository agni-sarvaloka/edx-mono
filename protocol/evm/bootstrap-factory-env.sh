#!/usr/bin/env bash
# One-shot: deploy contracts to local RPC, merge NEXT_PUBLIC_* into apps/factory/.env.local,
# append defaults for API + RPC (if missing).
# Requires: forge, cast, rpc on RPC_URL (default http://127.0.0.1:8545), node optional not needed.
# Usage (from repo root):  protocol/evm/bootstrap-factory-env.sh
#        (from this dir):   ./bootstrap-factory-env.sh
set -euo pipefail

EVM_DIR="$(cd "$(dirname "$0")" && pwd)"
REPO_ROOT="$(cd "$EVM_DIR/../.." && pwd)"
FACTORY_ENV="$REPO_ROOT/apps/factory/.env.local"
SNIP="$EVM_DIR/.edx-last-deploy.env"
PK="${PRIVATE_KEY:-0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80}"

upsert_kv() {
  local file="$1" key="$2" value="$3"
  touch "$file"
  if grep -q "^${key}=" "$file" 2>/dev/null; then
    if [[ "$(uname -s)" == Darwin ]]; then
      sed -i '' "s|^${key}=.*|${key}=${value}|" "$file"
    else
      sed -i "s|^${key}=.*|${key}=${value}|" "$file"
    fi
  else
    echo "${key}=${value}" >>"$file"
  fi
}

ensure_default() {
  local file="$1" key="$2" value="$3"
  if ! grep -q "^${key}=" "$file" 2>/dev/null; then
    echo "${key}=${value}" >>"$file"
  fi
}

RPC="${RPC_URL:-http://127.0.0.1:8545}"
echo "Checking RPC at $RPC …" >&2
if ! curl -sfS --connect-timeout 2 -X POST "$RPC" -H 'Content-Type: application/json' -d '{"jsonrpc":"2.0","method":"eth_chainId","id":1}' >/dev/null; then
  echo "RPC not reachable. Start Anvil first:  anvil" >&2
  exit 1
fi

cd "$EVM_DIR"
PRIVATE_KEY="$PK" ./deploy-local.sh

if [[ ! -f "$SNIP" ]]; then
  echo "Missing $SNIP after deploy." >&2
  exit 1
fi

echo "Merging into $FACTORY_ENV …" >&2
mkdir -p "$(dirname "$FACTORY_ENV")"
touch "$FACTORY_ENV"

while IFS= read -r line || [[ -n "$line" ]]; do
  [[ -z "${line// }" ]] && continue
  [[ "$line" =~ ^# ]] && continue
  [[ "$line" != *"="* ]] && continue
  k="${line%%=*}"
  v="${line#*=}"
  [[ -z "$k" ]] && continue
  upsert_kv "$FACTORY_ENV" "$k" "$v"
done <"$SNIP"

ensure_default "$FACTORY_ENV" NEXT_PUBLIC_API_URL http://localhost:4000
ensure_default "$FACTORY_ENV" NEXT_PUBLIC_RPC_URL "$RPC"

echo >&2
echo "Done." >&2
echo " Factory env updated: $FACTORY_ENV" >&2
echo " Restart the Factory app so Next picks up env:  cd $REPO_ROOT/apps/factory && npm run dev" >&2
echo " In the site: open wallet → Add XPS (Spectre) to MetaMask (or import token manually)." >&2
echo " Deployer (${PK:0:10}…) holds constructor XPS; other accounts call drip() on Spectre for 1M XPS." >&2
echo " No ETH for gas on a MetaMask address? Anvil faucet: bash $EVM_DIR/anvil-fund.sh <0x-wallet>" >&2
