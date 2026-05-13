# On-Chain Receipt Program (Anchor)

The HERMAUDE on-chain program is currently in **devnet preview**. The full Anchor source code will be published here when the program is deployed to Solana mainnet (planned: late Phase 1).

---

## Program design

The program is intentionally minimal:

```rust
pub fn mint_receipt(
  ctx: Context<MintReceipt>,
  hash: [u8; 32],
  score: u8,
  timestamp: i64,
  receipt_id: String,
) -> Result<()>
```

### Account structure

- **PDA seeds:** `[b"receipt", hash[..32]]`
- **Account fields:**
  - `hash: [u8; 32]` — SHA-256 of receipt
  - `score: u8` — consensus score 0-100
  - `timestamp: i64` — Unix timestamp from receipt
  - `receipt_id: String` — human-readable ID
  - `authority: Pubkey` — mint authority that signed the transaction
  - `slot: u64` — Solana slot at sealing (set automatically)

### Why this design

- **Deterministic PDA**: anyone with the hash can derive the account address and read the receipt without an indexer.
- **Idempotent**: mint will fail if the PDA already exists, preventing double-mints of the same receipt.
- **Compact**: total account rent is ~0.001 SOL — small enough to subsidize even at high volume.
- **No state machine**: no transfers, upgrades, or governance. The receipt is sealed forever once written.

---

## Verification

Anyone can verify a receipt is on-chain without trusting the HERMAUDE backend:

```ts
import { Connection, PublicKey } from '@solana/web3.js';

const conn = new Connection('https://api.mainnet-beta.solana.com');
const programId = new PublicKey('TBA at deploy');

function derivePDA(hashHex: string): PublicKey {
  const hashBytes = Buffer.from(hashHex, 'hex').slice(0, 32);
  const [pda] = PublicKey.findProgramAddressSync(
    [Buffer.from('receipt'), hashBytes],
    programId
  );
  return pda;
}

const pda = derivePDA('eff0ba50dc894fab...');
const accountInfo = await conn.getAccountInfo(pda);

if (accountInfo) {
  console.log('Receipt is on-chain');
  // Deserialize using the program IDL
}
```

The IDL (Interface Definition Language) will be published in this directory.

---

## Status

| Item | Status |
|------|--------|
| Program written | ✅ Done |
| Devnet deploy | ⏳ Pending SOL airdrop |
| Mainnet deploy | ⏳ Phase 1 launch |
| Source published | ⏳ Phase 2 (this directory) |
| IDL published | ⏳ Phase 2 (this directory) |
| Audit | ⏳ Phase 3 |

Follow [@hermaude](https://x.com/hermaude) for deploy announcements.
