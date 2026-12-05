const DIFFICULTY_MULTIPLIERS = {
  easy: 1,
  medium: 2,
  hard: 3,
};

export function calculateXp(score, difficulty) {
  const multiplier = DIFFICULTY_MULTIPLIERS[difficulty?.toLowerCase()] || 1;
  return score * 10 * multiplier;
}

export function applyXp({ xp = 0, level = 1 }, gained) {
  let totalXp = xp + gained;
  let nextLevel = level;
  let xpRequired = nextLevel * 100;

  while (totalXp >= xpRequired) {
    totalXp -= xpRequired;
    nextLevel += 1;
    xpRequired = nextLevel * 100;
  }

  return { xp: totalXp, level: nextLevel };
}
