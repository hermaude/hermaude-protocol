# Receipt Schema Reference

A HERMAUDE receipt is a JSON object conforming to [`receipt.schema.json`](../schema/receipt.schema.json).

This document describes each field, the canonical hashing procedure, and how to verify a receipt.

---

## Fields

### Top-level

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `id` | string | yes | Human-readable receipt ID, format `HMAUDE-YYYY-XXXX` |
| `version` | string | yes | Schema version. Current: `"1.0"` |
| `createdAt` | string (ISO 8601 UTC) | yes | Receipt creation timestamp |
| `prompt` | string | yes | Verbatim user prompt (max 50,000 chars) |
| `promptHash` | string (hex) | yes | SHA-256 of prompt UTF-8 bytes |
| `systemPrompt` | string \| null | no | Optional system prompt (max 2,000 chars) |
| `witnesses` | object | yes | Witness A + B outputs (see below) |
| `consensus` | object | yes | Consensus computation result |
| `hash` | string (hex) | yes | SHA-256 of canonical receipt (with `hash` field excluded) |
| `chain` | object \| null | no | Solana on-chain mint info |

### Witnesses

Each witness (`a` and `b`) has:

| Field | Type | Description |
|-------|------|-------------|
| `role` | enum | `"hermes"` or `"claude"` |
| `response.model` | string | Specific model identifier (e.g., `nousresearch/hermes-4-405b`) |
| `response.output` | string | Full text output |
| `response.tokensIn` | int | Input tokens consumed |
| `response.tokensOut` | int | Output tokens generated |
| `response.latencyMs` | int | Inference latency in milliseconds |

> Witness `a` is always Hermes (open-weight, Nous Research). Witness `b` is always Claude (closed-weight, Anthropic). This ordering is intentional and stable across receipts.

### Consensus

| Field | Type | Description |
|-------|------|-------------|
| `score` | int (0-100) | Weighted consensus score |
| `verdict` | enum | `"verified"`, `"partial"`, or `"disputed"` |
| `breakdown.jaccard` | float (0-1) | Vocabulary overlap |
| `breakdown.cosine` | float (0-1) | TF-IDF cosine similarity |
| `breakdown.lengthRatio` | float (0-1) | Length similarity |
| `breakdown.structural` | float (0-1) | Structural element match |
| `divergenceSummary` | string | Human-readable description |

### Chain (optional)

If the receipt was minted on Solana:

| Field | Type | Description |
|-------|------|-------------|
| `cluster` | enum | `"devnet"`, `"testnet"`, or `"mainnet-beta"` |
| `signature` | string | Solana transaction signature |
| `pda` | string | Program-derived account address |
| `slot` | int | Solana slot at sealing time |

---

## Canonical Hashing

The `hash` field is the receipt's identity. It is computed as follows:

1. **Build the receipt object** with all fields *except* `hash` and `chain`.
2. **Canonicalize**: serialize to JSON with:
   - UTF-8 encoding
   - Keys sorted alphabetically (deep, recursive)
   - No whitespace between tokens
   - `null` values preserved
   - Numbers in shortest unambiguous form (no trailing zeros)
3. **Hash**: compute SHA-256 of the canonical JSON UTF-8 bytes.
4. **Attach**: set `hash` field on the receipt to the lowercase hex digest.

After hashing, the `chain` field may be added independently — it does not affect the hash.

**Example pseudo-code:**

```ts
function canonicalize(obj: any): string {
  // Sort keys recursively, serialize with no whitespace
  return JSON.stringify(sortKeysDeep(obj));
}

const receiptCore = { ...receipt };
delete receiptCore.hash;
delete receiptCore.chain;

const canonical = canonicalize(receiptCore);
const hash = sha256(canonical);  // hex digest

receipt.hash = hash;
```

---

## Verification

Given a receipt JSON, anyone can verify it:

1. Strip the `hash` and `chain` fields.
2. Canonicalize the remaining object.
3. Compute SHA-256.
4. Compare to the original `hash` field.

If they match, the receipt's contents have not been altered since issuance.

```ts
import { sha256 } from './verify';

function verify(receipt: any): boolean {
  const { hash, chain, ...core } = receipt;
  const canonical = canonicalize(core);
  return sha256(canonical) === hash;
}
```

See [`../verify/verify.ts`](../verify/verify.ts) for a complete reference implementation.

---

## Versioning

The `version` field in each receipt allows future schema changes without breaking past receipts.

**Current version:** `1.0`

Future versions will follow semver:
- **Minor bumps** (1.0 → 1.1) add optional fields, may change `breakdown` shape.
- **Major bumps** (1.0 → 2.0) may change required fields or hashing canonicalization.

A receipt issued under version `X.Y` must always be verifiable using the version-`X.Y` rules, indefinitely.

---

## Implementation Notes

- The receipt ID format `HMAUDE-YYYY-XXXX` is intended to be human-recognizable. The `XXXX` portion encodes a timestamp + random suffix for uniqueness.
- Receipt IDs are **not** cryptographically meaningful — only the hash is. The ID is for human reference and database keying.
- The `promptHash` is computed independently of the full receipt hash. It allows verifying the prompt without revealing the full receipt body.
- The `chain` field's contents are determined by Solana state, not by the issuer. A receipt may have a vault hash but no `chain` (free tier) or both (holder tier with mint flag).
