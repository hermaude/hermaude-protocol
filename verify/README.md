# Receipt Verification

A minimal TypeScript reference for verifying HERMAUDE receipts. No dependencies (uses WebCrypto / Node's built-in `crypto`).

---

## Quick verification

Given a receipt object, recompute its hash:

```ts
import { verifyReceipt } from './verify';

const receipt = JSON.parse(fs.readFileSync('my-receipt.json', 'utf8'));
const result = await verifyReceipt(receipt);

if (result.ok) {
  console.log('✓ Receipt verified');
} else {
  console.log(`✗ ${result.errors.join(', ')}`);
}
```

---

## Fetch + verify by hash

The library includes a helper to fetch from the public HERMAUDE vault:

```ts
import { fetchReceipt, verifyReceipt } from './verify';

const receipt = await fetchReceipt('eff0ba50dc894fab');
const { ok } = await verifyReceipt(receipt);
```

The hash argument can be a full 64-char hex digest or a prefix of at least 16 chars.

---

## CLI usage

```bash
# Install tsx if you don't have it
npm install -g tsx

# Run
tsx verify.ts eff0ba50dc894fab
```

Output:

```
Receipt ID:     HMAUDE-2026-0513AA4A40
Verdict:        disputed (43%)
Hash verified:  ✓
Prompt hash:    ✓
```

---

## How verification works

1. Strip the `hash` and `chain` fields from the receipt.
2. Canonicalize the remaining object: sort keys recursively, serialize to compact JSON.
3. Compute SHA-256 of the canonical UTF-8 bytes.
4. Compare to the receipt's `hash` field.

If they match, the receipt has not been altered since issuance. See [`../docs/receipt-schema.md`](../docs/receipt-schema.md) for full specification.

---

## Verification by anyone

The verifier is intentionally minimal and self-contained. You don't need to trust the HERMAUDE backend — you can:

1. Fetch a receipt by hash (or have one shared with you)
2. Run this script offline
3. Confirm the hash matches the receipt body

If the hash matches, the receipt is exactly as it was when issued. The witnesses' outputs are reproducible from the receipt; you can replay the prompt against current models to compare drift.

---

## Roadmap

- **Phase 2:** publish as npm package `@hermaude/verify`
- **Phase 2:** Rust port for embedded/CLI use
- **Phase 3:** browser widget for one-click receipt verification on any web page
