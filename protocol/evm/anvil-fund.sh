#!/usr/bin/env bash
# Credit native ETH on a local Foundry Anvil instance (anvil_* RPC methods).
# MetaMask-created accounts often have 0 ETH on-chain even on Anvil; this fixes gas for drip() etc.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")" && pwd)"
RPC_URL="${RPC_URL:-http://127.0.0.1:8545}"
ADDRESS="${1:-}"
AMOUNT_ETH="${AMOUNT_ETH:-100}"

usage() {
  echo "usage: RPC_URL=http://127.0.0.1:8545 AMOUNT_ETH=100 ${ROOT}/anvil-fund.sh <0x-your-address>"
  echo "requires: forge / cast from Foundry"
  exit 1
}

if [[ -z "$ADDRESS" ]] || [[ ! "$ADDRESS" =~ ^0x[0-9a-fA-F]{40}$ ]]; then
  usage
fi

if ! command -v cast >/dev/null 2>&1; then
  echo "cast not found — install Foundry: https://book.getfoundry.sh/getting-started/installation"
  exit 1
fi

ADD_WEI_DECIMAL=$(cast to-wei "$AMOUNT_ETH")
CURRENT_WEI_DECIMAL=$(cast balance --rpc-url "$RPC_URL" "$ADDRESS")
TARGET_WEI_DECIMAL=$(node -e "console.log((BigInt(process.argv[1]) + BigInt(process.argv[2])).toString())" "$CURRENT_WEI_DECIMAL" "$ADD_WEI_DECIMAL")
TARGET_BALANCE_HEX=$(cast to-hex "$TARGET_WEI_DECIMAL")

cast rpc --rpc-url "$RPC_URL" anvil_setBalance "$ADDRESS" "$TARGET_BALANCE_HEX" >/dev/null
cast rpc --rpc-url "$RPC_URL" evm_mine >/dev/null

echo "Credited +${AMOUNT_ETH} ETH to ${ADDRESS} (new total wei: ${TARGET_WEI_DECIMAL}) via anvil_setBalance ($RPC_URL)."
