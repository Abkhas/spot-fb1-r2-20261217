// Deterministic random helpers. Every plate is reproducible from (seed, plateIndex).

export function createRandom(seed) {
  let a = seed | 0;
  return function random() {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hash32(a, b = 0, c = 0) {
  let h = 2166136261 >>> 0;
  for (const value of [a | 0, b | 0, c | 0]) {
    h ^= value & 0xff;
    h = Math.imul(h, 16777619);
    h ^= (value >>> 8) & 0xff;
    h = Math.imul(h, 16777619);
    h ^= (value >>> 16) & 0xff;
    h = Math.imul(h, 16777619);
    h ^= (value >>> 24) & 0xff;
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function hashString(text) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16).padStart(8, '0');
}

export function mod(value, base) {
  return ((value % base) + base) % base;
}

export function clamp(value, low, high) {
  return Math.max(low, Math.min(high, value));
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function pick(list, random) {
  return list[Math.floor(random() * list.length) % list.length];
}

export function range(random, low, high) {
  return low + random() * (high - low);
}

export function shuffle(list, random) {
  const copy = list.slice();
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
