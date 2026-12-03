# Evidence ledger — taint-guard

Generated 2026-12-03 from a clean shallow clone at `HEAD`.

| Claim | Command | Verdict |
|---|---|---|
| Repository is cloneable | `gh repo clone zkzWilliamzhou/taint-guard` | PASS |
| Tests are runnable | `node --test test/*.test.js test/smoke.test.js 2>/dev/null || node --test test/smoke.test.js` | PASS |
| README is present | `test -f README.md` | PASS |

## Observed output (first 30 lines)

```text
TAP version 13
# Subtest: taint-guard
    # Subtest: taint()
        # Subtest: should taint an object with source bits
        ok 1 - should taint an object with source bits
          ---
          duration_ms: 0.612083
          type: 'test'
          ...
        # Subtest: should handle multiple taint sources
        ok 2 - should handle multiple taint sources
          ---
          duration_ms: 0.133875
          type: 'test'
          ...
        # Subtest: should not taint primitives
        ok 3 - should not taint primitives
          ---
          duration_ms: 0.07675
          type: 'test'
          ...
        # Subtest: should not taint non-objects
        ok 4 - should not taint non-objects
          ---
          duration_ms: 0.207084
          type: 'test'
          ...
        # Subtest: should accumulate taint bits
        ok 5 - should accumulate taint bits
          ---
```

Exit code: `0`

## Limits

This ledger records **runnable smoke evidence only**. It does not prove correctness, security, or fitness for production. Commands were executed locally on 2026-12-03; CI status must be checked separately on GitHub Actions.
