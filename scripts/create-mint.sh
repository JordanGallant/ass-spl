#!/usr/bin/env bash
# Creates the ASS SPL token on Solana mainnet.
# Prerequisites:
#   - Solana CLI (`sh -c "$(curl -sSfL https://release.solana.com/stable/install)"`)
#   - spl-token CLI (`cargo install spl-token-cli`)
#   - Platform keypair file at $KEYPAIR (default: ./platform-keypair.json)
#   - ~0.02 SOL in the keypair on mainnet

set -euo pipefail

KEYPAIR="${KEYPAIR:-./platform-keypair.json}"
RPC="${RPC:-https://api.mainnet-beta.solana.com}"
DECIMALS=6
SUPPLY=1000000000

if [ ! -f "$KEYPAIR" ]; then
  echo "ERROR: keypair not found at $KEYPAIR"
  echo "Export KEYPAIR=/path/to/platform-keypair.json"
  exit 1
fi

echo "=== Solana CLI config ==="
solana config set --url "$RPC" --keypair "$KEYPAIR" >/dev/null
solana address
echo "SOL balance: $(solana balance)"

echo ""
echo "=== Step 1: Create mint ==="
MINT_OUT=$(spl-token create-token --decimals $DECIMALS --fee-payer "$KEYPAIR" --mint-authority "$KEYPAIR")
echo "$MINT_OUT"
MINT=$(echo "$MINT_OUT" | grep "Creating token" | awk '{print $NF}')
echo "MINT=$MINT"

echo ""
echo "=== Step 2: Create associated token account (treasury) ==="
spl-token create-account "$MINT" --fee-payer "$KEYPAIR" --owner "$KEYPAIR"

echo ""
echo "=== Step 3: Mint $SUPPLY tokens to treasury ==="
spl-token mint "$MINT" "$SUPPLY" --fee-payer "$KEYPAIR" --mint-authority "$KEYPAIR"

echo ""
echo "=== Step 4: Verify supply ==="
spl-token supply "$MINT"

echo ""
echo "=== Step 5: Revoke mint authority (supply is now fixed forever) ==="
read -r -p "Disable future minting? [y/N] " ans
if [ "$ans" = "y" ] || [ "$ans" = "Y" ]; then
  spl-token authorize "$MINT" mint --disable --fee-payer "$KEYPAIR" --authority "$KEYPAIR"
  echo "Mint authority revoked."
else
  echo "Skipped. Re-run this step manually when ready."
fi

echo ""
echo "=== Done. Save this output: ==="
echo "MINT=$MINT"
echo "TREASURY ATA=$(spl-token address --token "$MINT" --owner "$KEYPAIR" --verbose | grep 'Associated' | awk '{print $NF}')"
