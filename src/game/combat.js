import { splitRewards } from './economy';

export function calculateBlockRewards(blocks, fullReward) {
  const { blockRewardPool, chestReward } = splitRewards(fullReward);
  const totalHp = blocks.reduce((sum, b) => sum + b.maxHp, 0);

  const rewards = blocks.map((block, i) => {
    if (i === blocks.length - 1) {
      const prev = blocks.slice(0, -1).reduce((s, _, idx) => s + Math.floor((blocks[idx].maxHp / totalHp) * blockRewardPool), 0);
      return blockRewardPool - prev;
    }
    return Math.floor((block.maxHp / totalHp) * blockRewardPool);
  });

  return { rewards, chestReward };
}

export function runCombatStep(state) {
  const { attackers, blocks, attackerIndex, blockIndex } = state;
  if (attackerIndex >= attackers.length || blockIndex >= blocks.length) {
    return { ...state, finished: true };
  }

  const nextAttackers = [...attackers];
  const nextBlocks = blocks.map((b) => ({ ...b }));
  const attacker = { ...nextAttackers[attackerIndex] };

  if (attacker.remainingDamage <= 0) {
    nextAttackers[attackerIndex] = attacker;
    return { ...state, attackers: nextAttackers, attackerIndex: attackerIndex + 1 };
  }

  const target = nextBlocks[blockIndex];
  if (target.hp <= 0) {
    target.broken = true;
    return { ...state, blocks: nextBlocks, blockIndex: blockIndex + 1 };
  }

  const strike = Math.max(1, Math.floor(attacker.shovelPower * 0.35));
  const dealt = Math.min(strike, attacker.remainingDamage, target.hp);
  attacker.remainingDamage -= dealt;
  target.hp -= dealt;

  let nextBlockIndex = blockIndex;
  if (target.hp <= 0) {
    target.hp = 0;
    target.broken = true;
    nextBlockIndex += 1;
  }

  let nextAttackerIndex = attackerIndex;
  if (attacker.remainingDamage <= 0) {
    nextAttackerIndex += 1;
  }

  nextAttackers[attackerIndex] = attacker;

  return {
    ...state,
    attackers: nextAttackers,
    blocks: nextBlocks,
    attackerIndex: nextAttackerIndex,
    blockIndex: nextBlockIndex,
    lastHit: { attackerUid: attacker.uid, blockId: target.id, dealt }
  };
}
