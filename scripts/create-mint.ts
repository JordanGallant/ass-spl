/**
 * Creates the ASS SPL token on Solana mainnet:
 *   1. Create mint with 6 decimals (matches USDC)
 *   2. Create ATA for platform treasury
 *   3. Mint 1B supply to treasury
 *   4. Revoke mint authority (supply fixed forever)
 *
 * Run with: npx tsx scripts/create-mint.ts
 * Requires: PLATFORM_SOLANA_PRIVATE_KEY env var (JSON array format)
 *
 * Uses @solana/spl-token from ../../agents-demo/node_modules (already installed).
 */
import { Connection, Keypair, PublicKey } from "@solana/web3.js";
import {
  createMint,
  getOrCreateAssociatedTokenAccount,
  mintTo,
  setAuthority,
  AuthorityType,
} from "@solana/spl-token";

const RPC = process.env.SOLANA_RPC_URL_MAINNET || "https://api.mainnet-beta.solana.com";
const DECIMALS = 6;
const SUPPLY = 1_000_000_000n * (10n ** BigInt(DECIMALS)); // 1 billion, 6 decimals

function parseSecret(s: string): Uint8Array {
  const t = s.trim();
  if (t.startsWith("[")) return new Uint8Array(JSON.parse(t));
  throw new Error("Expected JSON array format (Solana CLI default)");
}

async function main() {
  const pk = process.env.PLATFORM_SOLANA_PRIVATE_KEY;
  if (!pk) throw new Error("PLATFORM_SOLANA_PRIVATE_KEY env var missing");

  const payer = Keypair.fromSecretKey(parseSecret(pk));
  const conn = new Connection(RPC, "confirmed");

  console.log("=== ASS SPL mint — Solana mainnet ===");
  console.log("Payer/authority:", payer.publicKey.toBase58());
  const bal = await conn.getBalance(payer.publicKey);
  console.log(`SOL balance: ${bal / 1e9} SOL`);

  if (bal < 3_000_000) {
    throw new Error(`Insufficient SOL. Need at least 0.003 SOL, have ${bal / 1e9}`);
  }

  console.log("\nStep 1: Creating mint...");
  const mint = await createMint(
    conn,
    payer,
    payer.publicKey,  // mint authority (will revoke after)
    null,             // freeze authority (none)
    DECIMALS,
  );
  console.log("  Mint:", mint.toBase58());

  console.log("\nStep 2: Creating treasury ATA...");
  const ata = await getOrCreateAssociatedTokenAccount(
    conn,
    payer,
    mint,
    payer.publicKey,
  );
  console.log("  ATA:", ata.address.toBase58());

  console.log(`\nStep 3: Minting ${SUPPLY} (= 1,000,000,000 ASS)...`);
  const mintSig = await mintTo(
    conn,
    payer,
    mint,
    ata.address,
    payer,
    SUPPLY,
  );
  console.log("  Mint tx:", mintSig);

  console.log("\nStep 4: Revoking mint authority (supply fixed forever)...");
  const revokeSig = await setAuthority(
    conn,
    payer,
    mint,
    payer,
    AuthorityType.MintTokens,
    null,
  );
  console.log("  Revoke tx:", revokeSig);

  console.log("\n=== DONE ===");
  console.log("Mint address:", mint.toBase58());
  console.log("Treasury ATA:", ata.address.toBase58());
  console.log("Explorer:", `https://explorer.solana.com/address/${mint.toBase58()}`);
  console.log("Solscan:  ", `https://solscan.io/token/${mint.toBase58()}`);
}

main().catch(e => { console.error("FATAL:", e.message || e); process.exit(1); });
