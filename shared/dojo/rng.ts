/**
 * Deterministic per-learner randomness.
 *
 * pwn.college gives every learner a different flag so answers can't be passed around.
 * Here every learner gets different *numbers*: the seed is derived from the learner id,
 * the challenge path and a practice "roll", so the same learner always sees the same
 * problem until they ask for a fresh one.
 */

/** FNV-1a 32-bit string hash. */
export function hashString(input: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

export class Rng {
  private state: number;

  constructor(seed: number) {
    this.state = seed >>> 0 || 0x9e3779b9;
  }

  static fromKey(key: string): Rng {
    return new Rng(hashString(key));
  }

  /** mulberry32: uniform float in [0, 1). */
  next(): number {
    this.state = (this.state + 0x6d2b79f5) >>> 0;
    let t = this.state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  /** Integer in [min, max] inclusive. */
  int(min: number, max: number): number {
    return min + Math.floor(this.next() * (max - min + 1));
  }

  /** Non-zero integer in [min, max]. */
  nonZero(min: number, max: number): number {
    for (;;) {
      const v = this.int(min, max);
      if (v !== 0) return v;
    }
  }

  sign(): 1 | -1 {
    return this.next() < 0.5 ? 1 : -1;
  }

  pick<T>(items: readonly T[]): T {
    return items[Math.floor(this.next() * items.length)];
  }

  shuffle<T>(items: readonly T[]): T[] {
    const a = [...items];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(this.next() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  /** `count` distinct integers from [min, max]. */
  distinct(count: number, min: number, max: number): number[] {
    const set = new Set<number>();
    while (set.size < count) set.add(this.int(min, max));
    return Array.from(set);
  }
}

/** The seed key for one learner's instance of one challenge. */
export function instanceKey(
  learnerId: string,
  dojoId: string,
  moduleId: string,
  challengeId: string,
  roll: number
): string {
  return `${learnerId}/${dojoId}/${moduleId}/${challengeId}#${roll}`;
}
