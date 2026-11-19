export const TAINT_SOURCES = {
  URL: 1 << 0,
  STORAGE: 1 << 1,
  NETWORK: 1 << 2,
  WORKER: 1 << 3,
  ELEMENT: 1 << 4,
};

const taintStore = new WeakMap();

function isObjectOrFunction(value) {
  return value && (typeof value === 'object' || typeof value === 'function');
}

export function taint(value, bits) {
  if (isObjectOrFunction(value)) {
    taintStore.set(value, (taintStore.get(value) || 0) | bits);
  }
  return value;
}

export function isTainted(value) {
  if (isObjectOrFunction(value)) {
    return (taintStore.get(value) || 0) !== 0;
  }
  return false;
}

export function enableTaintMode({ mode = 'report' } = {}) {
  globalThis.__taint_guard__ = { mode };
}

export default { taint, isTainted, enableTaintMode, TAINT_SOURCES };