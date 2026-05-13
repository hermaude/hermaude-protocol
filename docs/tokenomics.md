# Tokenomics

$HMAUDE is the utility token of the HERMAUDE protocol. It gates access to higher receipt tiers and routes trading fees to the operations wallet that funds protocol infrastructure.

---

## Token Parameters

| Parameter | Value |
|-----------|-------|
| Symbol | `$HMAUDE` |
| Network | Solana (SPL Token) |
| Standard | SPL · 9 decimals |
| Supply | 1,000,000,000 (fixed, non-mintable) |
| Launch venue | [pump.fun](https://pump.fun) |
| Launch date | **14 May 2026 · 15:00 UTC** |
| Allocation | 100% public via bonding curve |
| Team allocation | **0%** |
| VC allocation | **0%** |
| Presale | **None** |

---

## Distribution

100% of $HMAUDE supply is minted at launch and made available for purchase via the pump.fun bonding curve. There is no:

- ❌ Team or insider allocation
- ❌ Pre-sale or whitelist
- ❌ Locked vesting
- ❌ VC tranche
- ❌ Reserved treasury

Every $HMAUDE is bought from the open market by whoever shows up at launch.

After the bonding curve graduates (~$60K market cap on pump.fun), liquidity moves to a Raydium AMM pool and trading continues as a standard SPL token.

---

## Trading Fee Flow

pump.fun charges trading fees on every transaction. **100% of creator fees from $HMAUDE flow into the HERMAUDE operations wallet.**

The operations wallet is:
- Multisig-controlled (3-of-5 keys held by core operators)
- Transparent on Solana (address published at launch)
- Used exclusively to fund protocol infrastructure (see below)

### Use of Funds

The operations wallet funds, in priority order:

1. **Witness inference costs**
   - Anthropic API (Claude calls): primary recurring cost
   - OpenRouter API (Hermes calls): primary recurring cost
   - Self-hosted Hermes infrastructure: Phase 2 capex

2. **Solana mint subsidies**
   - On-chain mint costs (~0.001 SOL/receipt) for holders

3. **Protocol development**
   - Phase 2+ features (viewer, SDK, semantic consensus)
   - Audit and security

4. **Marketing & growth**
   - Modest. Most outreach is organic via demo + social.

5. **Buybacks (potential)**
   - At operator discretion, surplus may fund market buys to support price stability. No commitment.

---

## Tier System

$HMAUDE gates three tiers of access to the protocol:

### Free Tier (0 $HMAUDE required)

- 1 receipt per 24 hours per email/wallet
- Vault-stored hash (Supabase, retrievable by anyone via API)
- Public receipt viewer link
- Watermarked share card with "Generated on free tier" tag

**Suitable for:** experimentation, low-volume personal use, evaluation.

### Holder · Tier 1 (≥ 100,000 $HMAUDE)

- **Unlimited receipts** per day
- **On-chain Solana mint** (immutable, deterministic PDA)
- Custom receipt branding (logo, color, footer text)
- Bulk API endpoint access (10 receipts per request)
- Confidence band controls (custom verdict thresholds)
- No watermark

**Suitable for:** teams, daily workflow, content creators publishing receipts.

### Holder · Tier 2 (≥ 1,000,000 $HMAUDE)

All Tier 1 benefits, plus:

- White-label verifier widget (embed on your own site)
- Embed SDK (drop-in receipt generator)
- Custom witness configuration (Phase 3: choose 2 of 5+ witnesses)
- Priority infra queue (no rate limit, dedicated workers)
- Direct support channel

**Suitable for:** institutional users, B2B integrations, high-volume API consumers.

---

## Wallet Verification

Tier is computed from the connected Solana wallet's $HMAUDE balance at the time of generation. Verification is:

- **Read-only**: HERMAUDE reads the wallet's balance via Solana RPC; it never requests transaction approval, signature, or spend authority.
- **Real-time**: tier is checked at every receipt generation, not cached for long periods.
- **Non-custodial**: HERMAUDE does not hold, transfer, or interact with any holder's tokens.

If a wallet's $HMAUDE balance falls below a tier threshold mid-session, the tier downgrade applies on the next request. No retroactive changes to previously issued receipts.

---

## Token Utility Summary

| Feature | Use of $HMAUDE |
|---------|----------------|
| Free receipts | Not required (0 token gate) |
| Unlimited generation | 100K+ holding |
| On-chain mint | 100K+ holding (subsidized cost via ops wallet) |
| Custom branding | 100K+ holding |
| White-label embed | 1M+ holding |
| Custom witness config | 1M+ holding (Phase 3) |
| Trading fee flow | Funds protocol via ops wallet |

---

## Legal & Compliance Notes

- $HMAUDE is **not** equity, **not** a security, **not** a debt instrument, **not** a derivative.
- Holding $HMAUDE conveys **no** ownership of HERMAUDE the protocol, the ops wallet, the brand, or any associated entity.
- Holding $HMAUDE conveys **no** right to dividends, revenue share, profit allocation, or buyback guarantees.
- Holding $HMAUDE conveys **no** voting rights over protocol changes (Phase 4 may introduce governance, but no commitment is made today).
- The sole utility of $HMAUDE is **gating receipt tier features**.

Buyers are encouraged to consult local counsel before participating. Token launches are governed by jurisdiction-specific regulations that vary.

---

## Risks & Disclosures

- Token launches are highly speculative. Price can drop to zero.
- The bonding curve mechanism on pump.fun does not guarantee liquidity post-graduation.
- AI inference costs are denominated in USD/credits while $HMAUDE is in SOL/USD. A sustained price drop in $HMAUDE may reduce ops wallet runway.
- HERMAUDE the protocol exists independently of $HMAUDE price; receipts will continue to be issued under the tier system as long as the ops wallet has runway. If runway is exhausted, the free tier may degrade or pause.
- This document is informational. It is not investment advice.

---

## Operations Wallet Transparency

The operations wallet address will be published at launch on:
- [hermaude.xyz](https://hermaude.xyz)
- This repo's README
- Pinned X/Telegram post

All inflows and outflows are visible on Solana. Periodic ops updates will be posted to Telegram.
