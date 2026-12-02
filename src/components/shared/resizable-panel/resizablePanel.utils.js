export function clampWidth(value, { min, max }) {
  return Math.min(max, Math.max(min, Math.round(value)));
}

export function readStoredWidth(limits) {
  try {
    const stored = Number(window.localStorage.getItem(limits.storageKey));
    return stored ? clampWidth(stored, limits) : limits.initial;
  } catch {
    return limits.initial;
  }
}

export function storeWidth(limits, value) {
  try {
    window.localStorage.setItem(limits.storageKey, String(value));
  } catch {
    // Storage can be unavailable (private mode, blocked site data); the width just isn't remembered.
  }
}

export function readStoredFlag(storageKey, fallback) {
  try {
    const stored = window.localStorage.getItem(storageKey);
    return stored === null ? fallback : stored === 'true';
  } catch {
    return fallback;
  }
}

export function storeFlag(storageKey, value) {
  try {
    window.localStorage.setItem(storageKey, String(Boolean(value)));
  } catch {
    // Storage can be unavailable; the panel state just isn't remembered.
  }
}
