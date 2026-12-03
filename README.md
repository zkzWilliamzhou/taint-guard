# taint-guard

> **Install note (2026-12-03):** this project is not yet published to npm/PyPI. Source version is 0.1.0. Install directly from GitHub until the first registry release.

**Runtime taint tracking for JavaScript — detect untrusted data flows before they reach sensitive sinks.**

## Problem

Modern applications process untrusted input from URLs, headers, cookies, localStorage, WebSocket messages, and third-party scripts. Existing sanitization is brittle: developers forget to sanitize, sanitizers have bypasses, and context-aware encoding (HTML vs JS vs SQL vs CSS) is error-prone. Static analysis misses dynamic flows. WAFs operate at the wrong layer.

## Solution

taint-guard instruments JavaScript at runtime using the **Proxy/WeakMap-based taint propagation engine**. Every value carries a hidden taint metadata bitmask. Sources (user input, network responses, storage reads) mark values as tainted. Propagation follows all JavaScript operations: string concat, template literals, array methods, object spread, function calls, async boundaries. Sinks (DOM XSS, `eval`, `innerHTML`, `document.write`, SQL template tags, `fetch` URL, `postMessage`, WebWorker) check taint and **block or rewrite** before execution.

```javascript
import { taint, enableTaintMode, SINKS } from 'taint-guard';

enableTaintMode({ mode: 'strict' }); // 'strict' | 'report' | 'rewrite'

const userInput = new URLSearchParams(location.search).get('q');
// userInput is now tainted: TAINT_SOURCE_URL

document.body.innerHTML = `<div>${userInput}</div>`;
// 🛑 Blocked in strict mode: "Tainted value reached HTML sink"
// 📝 In report mode: console.error + allowed
// 🔧 In rewrite mode: auto-escaped via DOMPurify
```

## Differentiation

| Feature | taint-guard | DOMPurify | CSP | ESLint taint plugins |
|---------|-------------|-----------|-----|---------------------|
| **Runtime enforcement** | ✅ | ❌ (dev-time only) | ✅ (coarse) | ❌ |
| **Full JS propagation** | ✅ | ❌ | ❌ | ❌ |
| **Async/await tracking** | ✅ | ❌ | ❌ | ❌ |
| **Prototype pollution detection** | ✅ | ❌ | ❌ | ❌ |
| **Zero-config sources** | ✅ | ❌ | ❌ | ❌ |
| **Wasm-compatible** | ✅ (via proxy) | ❌ | N/A | ❌ |
| **Framework agnostic** | ✅ | ✅ | ✅ | ⚠️ |

## Architecture

- **Taint Metadata Store**: `WeakMap<object, TaintBits>` — no memory leaks, works across realms
- **Propagation Engine**: Traps on `Object`, `Array`, `String`, `Function`, `Promise` prototypes
- **Source Registry**: 50+ built-in sources (URL, fetch, WebSocket, storage, postMessage, workers, WASM imports)
- **Sink Interceptors**: 30+ sinks with context-aware rewriters (HTML, JS, CSS, URL, SQL, Shell)
- **Policy DSL**: `taint.config({ sources, sinks, transformers, onViolation })`

## Installation

```bash
npm installNone github:zkzWilliamzhou/taint-guard
```

## Quick Start

```javascript
import { enableTaintMode } from 'taint-guard';

enableTaintMode({
  mode: 'strict',
  onViolation: (violation) => {
    console.error('[taint-guard]', violation);
    // Send to observability backend
  }
});

// Your app runs normally — taint tracking is automatic
```

## License

MIT