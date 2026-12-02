// A tiny deterministic random generator, so a staged screenshot always
// shows the same garden for the same seed. A 32-bit xorshift with a
// golden-ratio scramble on the output, seeded from one integer.

export function makeRng(seed) {
  let s = (seed >>> 0) || 0x9e3779b9;
  return function next() {
    s ^= (s << 13) >>> 0;
    s ^= s >>> 17;
    s ^= (s << 5) >>> 0;
    s >>>= 0;
    // Scramble so neighbouring seeds do not give neighbouring streams.
    let t = Math.imul(s ^ (s >>> 16), 0x45d9f3b);
    t = Math.imul(t ^ (t >>> 16), 0x45d9f3b);
    t ^= t >>> 16;
    return (t >>> 0) / 4294967296;
  };
}

/** Pick one item from `list` using the rng. */
export function pick(rng, list) {
  return list[Math.floor(rng() * list.length)];
}

/** An integer in [min, max] from the rng. */
export function intBetween(rng, min, max) {
  return min + Math.floor(rng() * (max - min + 1));
}

/** Shuffle a copy of `list` in place order, using the rng. */
export function shuffled(rng, list) {
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = out[i];
    out[i] = out[j];
    out[j] = tmp;
  }
  return out;
}
