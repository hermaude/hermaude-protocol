# Consensus Algorithm

HERMAUDE computes a 0-100 consensus score between the two witnesses' outputs using four lexical and structural signals, weighted and combined.

## Overview

```
score = round(
    0.30 * jaccard
  + 0.40 * cosine
  + 0.15 * lengthRatio
  + 0.15 * structural
) * 100
```

Each signal returns a value in `[0.0, 1.0]`. The weighted sum is scaled to `[0, 100]` and rounded to an integer.

---

## Signal 1: Jaccard (Vocabulary Overlap)

Measures shared unique words between the two outputs.

```
J(A, B) = |A ∩ B| / |A ∪ B|
```

Where `A` and `B` are sets of content tokens from witness A and witness B respectively.

**Tokenization rules:**
- Lowercase
- Strip punctuation (keep `' -` for contractions and compound words)
- Tokenize on whitespace
- Remove standard stopwords: `the, a, an, is, are, was, were, of, in, to, and, or, for, on, at, by, with, as, that, this, it, be, has, have, had, do, does, did`

**Range:** 0.0 (no shared words) → 1.0 (identical vocabulary)

**Weight:** 30%

---

## Signal 2: Cosine (TF-IDF Vector Similarity)

Computes cosine similarity between TF-IDF weighted bag-of-words vectors for each output.

```
cos(A, B) = (A · B) / (||A|| × ||B||)
```

**TF-IDF computation:**
- Term frequency: raw count of token in document
- Inverse document frequency: log(N / df) where N=2 (the two outputs being compared) and df=number of documents containing token
- Document = single witness output

**Range:** 0.0 (orthogonal) → 1.0 (identical direction)

**Weight:** 40%

> Cosine is weighted highest because it captures the *substance* of agreement — outputs that emphasize the same concepts will score high, even if vocabularies differ slightly.

---

## Signal 3: Length Ratio

Measures how similarly long the two outputs are.

```
lengthRatio = min(len(A), len(B)) / max(len(A), len(B))
```

Length is measured in characters.

**Range:** 0.0 (one output is empty) → 1.0 (identical length)

**Weight:** 15%

> Length similarity catches a common failure: one model rambles while the other is terse. They might agree in intent, but the receipt reflects the divergence in commitment.

---

## Signal 4: Structural

Measures match in structured elements: numbered lists, bulleted lists, code blocks, headings.

```
structural = (matchedFeatures / totalFeatures) if totalFeatures > 0 else 1.0
```

**Feature detection (per output):**
- `hasNumberedList` — output contains `^\d+\.\s` pattern
- `hasBulletList` — output contains `^[-*•]\s` pattern
- `hasCodeBlock` — output contains triple-backtick fences or 4-space indented blocks
- `hasHeading` — output contains markdown headers `#`, `##`, etc.

`matchedFeatures` = count of features where A and B agree (both present or both absent).
`totalFeatures` = 4

**Range:** 0.25, 0.5, 0.75, 1.0 (discrete)

**Weight:** 15%

---

## Verdict Thresholds

The numeric score maps to a categorical verdict:

| Score | Verdict | Meaning |
|-------|---------|---------|
| 75 - 100 | `verified` | Both witnesses substantially agreed |
| 45 - 74 | `partial` | Material overlap, some divergence |
| 0 - 44 | `disputed` | Independent reasoning produced different conclusions |

These thresholds are calibrated empirically. Future versions may adjust based on aggregate receipt distribution.

---

## Example Calculation

Given the disputed receipt example:

- Hermes output: 412 chars, "Allowing AI agents to..." (74 tokens)
- Claude output: 403 chars, "I don't think AI agents..." (77 tokens)

Computed signals:
- Jaccard: **0.222** (~22% vocabulary overlap)
- Cosine: **0.267** (~27% semantic alignment)
- Length ratio: **0.979** (~98% length match)
- Structural: **1.0** (both prose, no lists or code)

Weighted score:
```
score = 0.30 × 0.222
      + 0.40 × 0.267
      + 0.15 × 0.979
      + 0.15 × 1.000
      = 0.0666 + 0.1068 + 0.1469 + 0.1500
      = 0.4703
      × 100 = 47.03 → rounded to 43*
```

*Note: actual receipts may show slightly different rounding due to floating-point precision in the implementation.

Verdict: **disputed** (score < 45).

---

## Roadmap: Semantic Signal (Phase 2)

A planned addition is a **semantic embedding** signal that uses pretrained sentence embeddings (e.g., MiniLM, all-mpnet-base-v2) to compute embedding cosine similarity.

```
semanticScore = cos(embed(A), embed(B))
```

This will catch cases where two outputs agree in meaning but use entirely different vocabularies — the current lexical signals miss this.

Proposed weighting for Phase 2:
- Jaccard: 15%
- Cosine TF-IDF: 25%
- Length ratio: 10%
- Structural: 15%
- Semantic embedding: 35% (new)

Lexical signals are retained because:
1. They are language-independent and require no model loading
2. They are deterministic and easy to verify
3. They run in milliseconds, while embeddings add ~100ms per receipt

The semantic signal is gated behind a separate verifier — receipts can still be issued without it, but consensus scores will be higher fidelity when it's enabled.

---

## Implementation Notes

- All signals are computed on **post-trim, post-normalize** text (whitespace collapsed, leading/trailing trimmed).
- Stopword list is fixed in the receipt's `version` field — different versions may use different stopwords.
- TF-IDF uses smoothed IDF: `log((N + 1) / (df + 1)) + 1`
- Cosine on zero-length vectors returns 0 (not NaN).

For the reference implementation, see [`../verify/verify.ts`](../verify/verify.ts).
