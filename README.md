# HERMAUDE Protocol

> **Two minds witness. One receipt proves.**

HERMAUDE is an AI output provenance protocol. Every prompt is processed by two independent AI models — one open-weight ([Hermes](https://nousresearch.com)), one closed-weight ([Claude](https://anthropic.com)) — and the bundled response is sealed as a SHA-256 receipt, optionally minted on Solana.

This repository contains the **public specification, schema, and verification tools** for the protocol. The reference backend is private; the receipt format and verification logic are open.

---

## 🔗 Links

- **Live preview:** [hermaude.xyz/generate.html](https://hermaude.xyz/generate.html)
- **Whitepaper:** [WHITEPAPER.md](./WHITEPAPER.md) · [hermaude.xyz/docs.html](https://hermaude.xyz/docs.html)
- **Website:** [hermaude.xyz](https://hermaude.xyz)
- **X / Twitter:** [@hermaude](https://x.com/hermaude)
- **Telegram:** [t.me/hermaude](https://t.me/hermaude)

---

## ⚡ Quick Start

Generate your first receipt — no install, no wallet required:

```bash
# 1. Join the waitlist (returns a session token)
curl -X POST https://hermaude-api-production.up.railway.app/waitlist/join \
  -H "Content-Type: application/json" \
  -d '{"email": "you@example.com"}'

# Response includes: { "ok": true, "token": "abc123...", "entry": {...} }

# 2. Generate a receipt with the token
curl -X POST https://hermaude-api-production.up.railway.app/generate \
  -H "Content-Type: application/json" \
  -H "x-hermaude-token: YOUR_TOKEN_HERE" \
  -d '{"prompt": "Explain how a Merkle tree works."}'
```

Or just visit [hermaude.xyz/generate.html](https://hermaude.xyz/generate.html) and use the UI.

---

## 📜 What is a Receipt?

A HERMAUDE receipt is a JSON record of:

1. The **prompt** (verbatim)
2. Two **independent AI responses** (one from each witness)
3. A **consensus score** (0-100) and verdict
4. A canonical **SHA-256 hash** of the entire bundle
5. Optional **Solana on-chain seal** (for $HMAUDE holders)

Once issued, a receipt is portable, verifiable, and tamper-evident. The hash binds everything together — change any field, and the hash changes.

See [`schema/receipt.schema.json`](./schema/receipt.schema.json) for the JSON Schema, and [`schema/examples/`](./schema/examples/) for sample receipts.

---

## 🔐 Why Two Witnesses?

AI output is being deployed in legal contracts, medical notes, research papers, and trading theses — but it carries **no provenance**. There is no second opinion, no timestamped record, no way to verify what a model said when it said it.

HERMAUDE doesn't promise the AI is right. It promises that **whatever the AI said, two independent models witnessed it** — and that this witnessing is sealed, portable, and verifiable.

The two witnesses are:

| Role | Model | Type | Source |
|------|-------|------|--------|
| Witness A | Hermes 4 405B | Open-weight | [Nous Research](https://nousresearch.com) via OpenRouter |
| Witness B | Claude (Haiku 4.5 / Opus 4.7) | Closed-weight | [Anthropic](https://anthropic.com) |

The two models are chosen to be philosophically opposite: one open and self-hostable, one closed and constitution-tuned. Independent reasoning, side by side.

---

## 🧮 Consensus Algorithm

The consensus score (0-100) is a weighted blend of four lexical and structural signals:

| Signal | What it measures | Weight |
|--------|------------------|--------|
| **Jaccard** | Vocabulary overlap (shared content words / union) | 30% |
| **Cosine** | TF-IDF cosine similarity (semantic vector closeness) | 40% |
| **Length ratio** | How similarly long the two outputs are | 15% |
| **Structural** | Match in numbered lists, bullets, code blocks, etc. | 15% |

Score mapping:
- `verified` — score ≥ 75 — both witnesses substantially agreed
- `partial` — score 45-74 — material overlap, some divergence
- `disputed` — score < 45 — independent reasoning produced different conclusions

Consensus is **lexical, not semantic**. Two outputs that say the same thing in very different words may score low. A low score is an invitation to look at the witnesses' outputs and judge for yourself.

Full algorithm in [`docs/consensus-algorithm.md`](./docs/consensus-algorithm.md).

---

## 🪙 $HMAUDE Token

| Parameter | Value |
|-----------|-------|
| Symbol | `$HMAUDE` |
| Network | Solana (SPL Token) |
| Supply | 1,000,000,000 (fixed, non-mintable) |
| Launch | pump.fun · 14 May 2026 · 15:00 UTC |
| Allocation | 100% public via bonding curve · no team · no presale |
| Trading fees | Route to operations wallet (transparent on-chain) |

The token gates higher receipt tiers:

| Tier | Required | Benefits |
|------|----------|----------|
| Free | 0 $HMAUDE | 1 receipt / 24h · vault-stored hash |
| Holder · Tier 1 | ≥ 100K $HMAUDE | Unlimited receipts · on-chain Solana mint |
| Holder · Tier 2 | ≥ 1M $HMAUDE | All + white-label widget · embed SDK · priority queue |

Full tokenomics in [`docs/tokenomics.md`](./docs/tokenomics.md).

---

## 📂 Repository Structure

```
hermaude-protocol/
├── README.md                          ← You are here
├── WHITEPAPER.md                       ← Full whitepaper (markdown)
├── LICENSE                             ← MIT
│
├── docs/
│   ├── receipt-schema.md               ← Receipt format reference
│   ├── consensus-algorithm.md          ← Consensus details
│   └── tokenomics.md                   ← Token + tier details
│
├── schema/
│   ├── receipt.schema.json             ← JSON Schema for receipts
│   └── examples/
│       ├── verified-receipt.json       ← Example: high consensus
│       └── disputed-receipt.json       ← Example: low consensus
│
├── verify/
│   ├── README.md                       ← How to verify a receipt
│   └── verify.ts                       ← TypeScript reference implementation
│
└── anchor/
    └── README.md                       ← On-chain program (coming Phase 2)
```

---

## 🔓 Open Source

This repository is licensed under **MIT** — fork it, build on it, verify with it.

**Open:**
- ✅ Receipt format specification
- ✅ Consensus algorithm
- ✅ JSON schema
- ✅ Verification reference (TypeScript)
- ✅ Whitepaper

**Not open (yet):**
- ⏳ Reference backend implementation (`hermaude-api`) — see [Phase 2 roadmap](./WHITEPAPER.md#10-roadmap)
- ⏳ Anchor on-chain program — open-sourcing post-mainnet deploy

The receipt format and verifier are designed to be **implementation-independent**. Anyone can build their own HERMAUDE-compatible backend.

---

## 🛣️ Roadmap (Short Version)

- **Phase 1 — Genesis (May 2026, NOW):** Devnet preview live, fair launch, vault receipts
- **Phase 2 — Verification (Jun-Aug 2026):** Public viewer, open-source SDK, on-chain mint
- **Phase 3 — Expansion (Q3-Q4 2026):** Third witness, institutional API, cross-chain
- **Phase 4 — Sovereignty (2027+):** Community-governed witness pool

Full roadmap in the [whitepaper](./WHITEPAPER.md#10-roadmap).

---

## 🤝 Contributing

Phase 2 will open contributions formally. For now, feedback and bug reports via:
- **GitHub Issues** in this repo
- **Telegram:** [@hermaude](https://t.me/hermaude)
- **X:** [@hermaude](https://x.com/hermaude)

---

## ⚠️ Disclaimers

- $HMAUDE is a fair-launched **utility token**, not equity, not a security, no revenue share, no claim on protocol assets.
- HERMAUDE does **not** guarantee AI output is correct. It guarantees two independent models witnessed it.
- Receipts are stored in a public vault by default. Do not submit private data, PII, or confidential info to the free-tier generator.
- This protocol is in early preview. Use at your own risk.

---

**Signed by two. Verified by all.**

`HERMAUDE · 2026 · MIT`
