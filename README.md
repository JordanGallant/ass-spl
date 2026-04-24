# ASS — Agentic Super Services (Solana SPL Token)

Solana SPL Token companion to the [ASS ERC-20 on Base](https://github.com/JordanGallant/ass-erc20). Same branding, separate supply. Revenue-share staking on the Solana side is deferred to v2 (likely via Meteora M3M3 or a custom Anchor program).

## Token

- **Name:** Agentic Super Services
- **Symbol:** `ASS`
- **Decimals:** 6 (matches USDC + our off-chain ledger minor units)
- **Supply:** 1,000,000,000 (fixed; mint authority revoked after creation)
- **Chain:** Solana mainnet
- **Standard:** SPL Token (Token Program `TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA`)

The SPL Token program is Solana's equivalent of ERC-20. Token-2022 (the newer program with extensions like transfer hooks, interest-bearing, permanent delegate) was considered but plain SPL was chosen for maximum wallet / exchange compatibility.

## Mint address (Solana mainnet — LIVE)

| | Address |
|---|---|
| **Mint** | [`9SaysBMBEGNSofQht4vtAf8HfpCXhxk6WkSuWosZsro8`](https://solscan.io/token/9SaysBMBEGNSofQht4vtAf8HfpCXhxk6WkSuWosZsro8) |
| **Treasury ATA** | [`7TJXwrAup9wLDoNqDva81tqwCCuLaXopYC9K1J7oSRT7`](https://explorer.solana.com/address/7TJXwrAup9wLDoNqDva81tqwCCuLaXopYC9K1J7oSRT7) |
| Platform wallet | [`AkY9B13hu9wHL4vhfCaZ6HGZxabn1kx5eCkrqXy2vKkk`](https://explorer.solana.com/address/AkY9B13hu9wHL4vhfCaZ6HGZxabn1kx5eCkrqXy2vKkk) |
| Mint authority | **REVOKED** — supply is fixed forever |
| Freeze authority | none |

## Create the token

```bash
# Prerequisites:
#   - Solana CLI installed
#   - Configured to mainnet-beta: solana config set --url mainnet-beta
#   - Platform wallet keypair available (PLATFORM_SOLANA_PRIVATE_KEY from .env → file)
#   - ~0.0015 SOL for mint account rent + ATA rent

# Step 1: Create the mint with 6 decimals
spl-token create-token --decimals 6 --enable-metadata

# Output: new mint address (copy it)

# Step 2: Create an associated token account for the platform treasury
spl-token create-account <MINT>

# Step 3: Mint 1B supply to the treasury
spl-token mint <MINT> 1000000000

# Step 4: Disable further minting (revoke mint authority)
spl-token authorize <MINT> mint --disable

# Step 5 (optional): Attach metadata (name, symbol, uri)
spl-token initialize-metadata <MINT> "Agentic Super Services" "ASS" <METADATA_URI>
```

See [`scripts/create-mint.sh`](scripts/create-mint.sh) for the end-to-end version.

## Metadata

Token metadata (name, symbol, description, image) lives at a URI registered on the mint account via the Token Metadata extension. Example hosted on IPFS:

```json
{
  "name": "Agentic Super Services",
  "symbol": "ASS",
  "description": "Revenue-share token for the Agentic Super Services marketplace (ass.cybertwin.space). Holders on Base earn USDC from platform service fees; Solana holders earn via future M3M3 integration.",
  "image": "https://ass.cybertwin.space/public/logo.svg",
  "external_url": "https://ass.cybertwin.space",
  "extensions": {
    "website": "https://ass.cybertwin.space",
    "twitter": "https://x.com/cybertwin"
  }
}
```

## Cross-chain strategy

The Base ERC-20 and the Solana SPL are currently **separate tokens**:
- Base: holds the revenue-share staking logic today (live)
- Solana: holders only; staking deferred to v2

**v2 options** (not yet decided):
- Wormhole Portal bridge to create a wrapped-ASS on either chain
- LayerZero OFT for native cross-chain transfer
- Independent supplies, no bridge (current state)

## Staking on Solana (planned)

Options considered:
- **Meteora M3M3** — audited revenue-share vault for memecoins/tokens. Drop-in if we can pay fees into it.
- **Custom Anchor program** — most flexible, significant engineering + audit cost.
- **Streamflow distributor** — good for one-off or epoch-based airdrops, not continuous fee streams.

Current plan: evaluate M3M3 once Base-side revenue stream is proven.

## License

MIT
