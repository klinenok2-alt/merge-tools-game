const MANUAL_REQUIREMENTS = [20, 55, 120, 230, 400, 650, 950, 1350, 1850, 2500];

export function getRequiredShovelPower(level) {
  if (level <= 10) return MANUAL_REQUIREMENTS[level - 1];
  return Math.floor(2500 * Math.pow(level / 10, 3.2));
}

export function getBlockCount(level) {
  if (level <= 20) return 3;
  if (level <= 50) return 4;
  if (level <= 100) return 5;
  if (level <= 200) return 6;
  if (level <= 400) return 7;
  if (level <= 700) return 8;
  return 9;
}

export function generateLevel(level) {
  const requiredShovelPower = getRequiredShovelPower(level);
  const blockCount = getBlockCount(level);
  const weights = Array.from({ length: blockCount }, (_, i) => i + 3);
  const weightSum = weights.reduce((a, b) => a + b, 0);

  let assigned = 0;
  const blocks = weights.map((w, i) => {
    const hp = i === blockCount - 1
      ? Math.max(1, requiredShovelPower - assigned)
      : Math.max(1, Math.floor((requiredShovelPower * w) / weightSum));
    assigned += hp;
    return { id: i + 1, maxHp: hp, hp, broken: false };
  });

  return { level, requiredShovelPower, blockCount, blocks };
}
