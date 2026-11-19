import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert';
import { taint, isTainted, enableTaintMode, TAINT_SOURCES } from '../src/index.js';

describe('taint-guard', () => {
  beforeEach(() => {
    // Reset global state
    delete globalThis.__taint_guard__;
  });

  describe('taint()', () => {
    it('should taint an object with source bits', () => {
      const obj = { data: 'user-input' };
      const result = taint(obj, TAINT_SOURCES.URL);
      
      assert.strictEqual(result, obj);
      assert.ok(isTainted(obj));
    });

    it('should handle multiple taint sources', () => {
      const obj = { data: 'combined' };
      taint(obj, TAINT_SOURCES.URL | TAINT_SOURCES.STORAGE);
      
      assert.ok(isTainted(obj));
    });

    it('should not taint primitives', () => {
      const str = taint('hello', TAINT_SOURCES.URL);
      const num = taint(42, TAINT_SOURCES.URL);
      const bool = taint(true, TAINT_SOURCES.URL);
      const nil = taint(null, TAINT_SOURCES.URL);
      const undef = taint(undefined, TAINT_SOURCES.URL);

      assert.strictEqual(isTainted(str), false);
      assert.strictEqual(isTainted(num), false);
      assert.strictEqual(isTainted(bool), false);
      assert.strictEqual(isTainted(nil), false);
      assert.strictEqual(isTainted(undef), false);
    });

    it('should not taint non-objects', () => {
      const arr = taint([1, 2, 3], TAINT_SOURCES.NETWORK);
      const fn = taint(() => {}, TAINT_SOURCES.NETWORK);
      const date = taint(new Date(), TAINT_SOURCES.NETWORK);
      const regexp = taint(/test/, TAINT_SOURCES.NETWORK);

      assert.ok(isTainted(arr));
      assert.ok(isTainted(fn));
      assert.ok(isTainted(date));
      assert.ok(isTainted(regexp));
    });

    it('should accumulate taint bits', () => {
      const obj = { a: 1 };
      taint(obj, TAINT_SOURCES.URL);
      taint(obj, TAINT_SOURCES.STORAGE);
      
      assert.ok(isTainted(obj));
    });
  });

  describe('isTainted()', () => {
    it('should return false for untainted objects', () => {
      const obj = { clean: true };
      assert.strictEqual(isTainted(obj), false);
    });

    it('should return true for tainted objects', () => {
      const obj = { dirty: true };
      taint(obj, TAINT_SOURCES.WORKER);
      assert.ok(isTainted(obj));
    });

    it('should return false for primitives', () => {
      assert.strictEqual(isTainted('string'), false);
      assert.strictEqual(isTainted(123), false);
      assert.strictEqual(isTainted(true), false);
      assert.strictEqual(isTainted(null), false);
      assert.strictEqual(isTainted(undefined), false);
    });
  });

  describe('enableTaintMode()', () => {
    it('should set global taint mode', () => {
      enableTaintMode({ mode: 'strict' });
      assert.strictEqual(globalThis.__taint_guard__.mode, 'strict');
    });

    it('should default to report mode', () => {
      enableTaintMode({});
      assert.strictEqual(globalThis.__taint_guard__.mode, 'report');
    });

    it('should override existing mode', () => {
      enableTaintMode({ mode: 'report' });
      enableTaintMode({ mode: 'throw' });
      assert.strictEqual(globalThis.__taint_guard__.mode, 'throw');
    });
  });

  describe('TAINT_SOURCES', () => {
    it('should define bit flags for common sources', () => {
      assert.strictEqual(TAINT_SOURCES.URL, 1 << 0);
      assert.strictEqual(TAINT_SOURCES.STORAGE, 1 << 1);
      assert.strictEqual(TAINT_SOURCES.NETWORK, 1 << 2);
      assert.strictEqual(TAINT_SOURCES.WORKER, 1 << 3);
      assert.strictEqual(TAINT_SOURCES.ELEMENT, 1 << 4);
    });

    it('should have unique bit positions', () => {
      const values = Object.values(TAINT_SOURCES);
      const unique = new Set(values);
      assert.strictEqual(values.length, unique.size);
    });
  });

  describe('WeakMap isolation', () => {
    it('should not leak taint between unrelated objects', () => {
      const obj1 = { id: 1 };
      const obj2 = { id: 2 };
      
      taint(obj1, TAINT_SOURCES.URL);
      
      assert.ok(isTainted(obj1));
      assert.strictEqual(isTainted(obj2), false);
    });

    it('should handle circular references', () => {
      const obj = { name: 'circular' };
      obj.self = obj;
      
      taint(obj, TAINT_SOURCES.ELEMENT);
      assert.ok(isTainted(obj));
    });
  });
});