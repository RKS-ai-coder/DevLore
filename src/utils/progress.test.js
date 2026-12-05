import { describe, it, expect } from 'vitest';
import { calculateXp, applyXp } from './progress';

describe('calculateXp', () => {
  it('computes XP by difficulty multiplier (easy=1x, medium=2x, hard=3x)', () => {
    expect(calculateXp(5, 'easy')).toBe(50);
    expect(calculateXp(5, 'medium')).toBe(100);
    expect(calculateXp(5, 'hard')).toBe(150);
  });

  it('handles case-insensitive difficulties and falls back to 1x for unknown values', () => {
    expect(calculateXp(4, 'HARD')).toBe(120);
    expect(calculateXp(4, 'Medium')).toBe(80);
    expect(calculateXp(4, 'unknown')).toBe(40);
    expect(calculateXp(4, undefined)).toBe(40);
  });

  it('returns 0 XP for score 0', () => {
    expect(calculateXp(0, 'hard')).toBe(0);
  });
});

describe('applyXp', () => {
  it('adds XP without leveling up when below N*100 threshold', () => {
    expect(applyXp({ xp: 50, level: 1 }, 49)).toEqual({ xp: 99, level: 1 });
    expect(applyXp({ xp: 100, level: 2 }, 99)).toEqual({ xp: 199, level: 2 });
  });

  it('levels up on exact boundary (level N requires N*100 XP)', () => {
    expect(applyXp({ xp: 0, level: 1 }, 100)).toEqual({ xp: 0, level: 2 });
    expect(applyXp({ xp: 50, level: 2 }, 150)).toEqual({ xp: 0, level: 3 });
  });

  it('handles multi-level jumps in a single award', () => {
    // Level 1 needs 100, Level 2 needs 200 -> 350 XP leaves 50 XP at Level 3
    expect(applyXp({ xp: 0, level: 1 }, 350)).toEqual({ xp: 50, level: 3 });
    // Level 1 (needs 100) + Level 2 (needs 200) + Level 3 (needs 300) = 600
    expect(applyXp({ xp: 20, level: 1 }, 600)).toEqual({ xp: 20, level: 4 });
  });

  it('defaults missing xp and level values safely', () => {
    expect(applyXp({}, 120)).toEqual({ xp: 20, level: 2 });
  });
});
