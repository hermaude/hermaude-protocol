/**
 * HERMAUDE Receipt Verification — Reference Implementation
 *
 * This is a minimal, dependency-free TypeScript reference for verifying
 * HERMAUDE receipts. Drop it into any project; it works in Node 18+ and
 * modern browsers.
 *
 * Usage:
 *   import { verifyReceipt, fetchReceipt } from './verify';
 *
 *   const receipt = await fetchReceipt('eff0ba50dc894fab...');
 *   const { ok, computedHash } = await verifyReceipt(receipt);
 *
 *   if (ok) console.log('Receipt verified');
 *   else console.log(`Hash mismatch. Expected ${receipt.hash}, got ${computedHash}`);
 *
 * Spec: ../docs/receipt-schema.md
 * License: MIT
 */

// ============== Types ==============

export interface Witness {
  role: 'hermes' | 'claude';
  response: {
    model: string;
    output: string;
    tokensIn: number;
    tokensOut: number;
    latencyMs: number;
  };
}

export interface ConsensusBreakdown {
  jaccard: number;
  cosine: number;
  lengthRatio: number;
  structural: number;
}

export interface Consensus {
  score: number;
  verdict: 'verified' | 'partial' | 'disputed';
  breakdown: ConsensusBreakdown;
  divergenceSummary?: string;
}

export interface ChainInfo {
  cluster: 'devnet' | 'testnet' | 'mainnet-beta';
  signature: string;
  pda: string;
  slot: number;
}

export interface Receipt {
  id: string;
  version: string;
  createdAt: string;
  prompt: string;
  promptHash: string;
  systemPrompt?: string | null;
  witnesses: { a: Witness; b: Witness };
  consensus: Consensus;
  hash: string;
  chain?: ChainInfo | null;
}

export interface VerifyResult {
  ok: boolean;
  computedHash: string;
  errors: string[];
}

// ============== Canonicalization ==============

/**
 * Sort object keys recursively for deterministic JSON.
 * Arrays are left in original order.
 */
function sortKeysDeep(obj: any): any {
  if (obj === null || obj === undefined) return obj;
  if (typeof obj !== 'object') return obj;
  if (Array.isArray(obj)) return obj.map(sortKeysDeep);

  const sorted: Record<string, any> = {};
  for (const key of Object.keys(obj).sort()) {
    sorted[key] = sortKeysDeep(obj[key]);
  }
  return sorted;
}

/**
 * Canonical JSON: sorted keys, no whitespace.
 */
export function canonicalize(obj: any): string {
  return JSON.stringify(sortKeysDeep(obj));
}

// ============== SHA-256 ==============

/**
 * Cross-runtime SHA-256 hex digest.
 * Uses WebCrypto in browsers + Node 18+; falls back to require('crypto') otherwise.
 */
export async function sha256Hex(input: string): Promise<string> {
  const data = new TextEncoder().encode(input);

  // Browser / Node 18+ Web Crypto
  if (typeof globalThis.crypto?.subtle?.digest === 'function') {
    const hashBuffer = await globalThis.crypto.subtle.digest('SHA-256', data);
    return bufferToHex(new Uint8Array(hashBuffer));
  }

  // Node fallback
  // @ts-ignore - dynamic require for non-WebCrypto environments
  const nodeCrypto = (await import('node:crypto')).default;
  return nodeCrypto.createHash('sha256').update(data).digest('hex');
}

function bufferToHex(buffer: Uint8Array): string {
  return Array.from(buffer)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

// ============== Verification ==============

/**
 * Verify a HERMAUDE receipt by recomputing its hash.
 *
 * Steps:
 *  1. Strip `hash` and `chain` fields.
 *  2. Canonicalize the remaining object.
 *  3. Compute SHA-256.
 *  4. Compare to `receipt.hash`.
 */
export async function verifyReceipt(receipt: Receipt): Promise<VerifyResult> {
  const errors: string[] = [];

  // Schema sanity checks
  if (!receipt || typeof receipt !== 'object') {
    return { ok: false, computedHash: '', errors: ['Receipt is not an object.'] };
  }
  if (!receipt.hash || typeof receipt.hash !== 'string') {
    errors.push('Missing or invalid `hash` field.');
  }
  if (!receipt.id) errors.push('Missing `id`.');
  if (!receipt.version) errors.push('Missing `version`.');
  if (!receipt.prompt) errors.push('Missing `prompt`.');
  if (!receipt.witnesses?.a || !receipt.witnesses?.b) {
    errors.push('Missing one or both witnesses.');
  }
  if (!receipt.consensus) errors.push('Missing `consensus`.');

  if (errors.length > 0) {
    return { ok: false, computedHash: '', errors };
  }

  // Recompute hash
  const { hash, chain, ...core } = receipt;
  const canonical = canonicalize(core);
  const computedHash = await sha256Hex(canonical);

  const ok = computedHash === hash;
  if (!ok) {
    errors.push(`Hash mismatch. Expected ${hash}, computed ${computedHash}.`);
  }

  return { ok, computedHash, errors };
}

/**
 * Verify the promptHash field separately.
 */
export async function verifyPromptHash(receipt: Receipt): Promise<boolean> {
  const computed = await sha256Hex(receipt.prompt);
  return computed === receipt.promptHash;
}

// ============== HTTP helper (optional) ==============

/**
 * Fetch a receipt by hash from the public HERMAUDE vault.
 */
export async function fetchReceipt(
  hashOrPrefix: string,
  apiBase = 'https://hermaude-api-production.up.railway.app'
): Promise<Receipt> {
  const url = `${apiBase}/receipt/${encodeURIComponent(hashOrPrefix)}`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Failed to fetch receipt: ${res.status} ${res.statusText}`);
  }
  const body = await res.json();
  if (!body.ok || !body.receipt) {
    throw new Error('Invalid response from vault.');
  }
  return body.receipt as Receipt;
}

// ============== CLI demo ==============

/**
 * Run as: tsx verify.ts <hash-or-prefix>
 *   or:  node verify.js <hash-or-prefix>
 */
if (typeof process !== 'undefined' && process.argv[1]?.endsWith('verify.ts')) {
  const hashArg = process.argv[2];
  if (!hashArg) {
    console.error('Usage: tsx verify.ts <hash-or-prefix>');
    process.exit(1);
  }

  (async () => {
    try {
      const receipt = await fetchReceipt(hashArg);
      const result = await verifyReceipt(receipt);
      const promptOk = await verifyPromptHash(receipt);

      console.log(`Receipt ID:     ${receipt.id}`);
      console.log(`Verdict:        ${receipt.consensus.verdict} (${receipt.consensus.score}%)`);
      console.log(`Hash verified:  ${result.ok ? '✓' : '✗'}`);
      console.log(`Prompt hash:    ${promptOk ? '✓' : '✗'}`);

      if (!result.ok) {
        console.log(`\nExpected:  ${receipt.hash}`);
        console.log(`Computed:  ${result.computedHash}`);
        console.log(`Errors:    ${result.errors.join(', ')}`);
        process.exit(1);
      }
    } catch (e) {
      console.error(`Error: ${(e as Error).message}`);
      process.exit(1);
    }
  })();
}
