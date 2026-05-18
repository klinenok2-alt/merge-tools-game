import { getItemByLevel } from './items';

export const START_COINS = 100;

export function getMaxShopItemLevel(currentLevel) {
  return Math.min(20, 1 + Math.floor(currentLevel / 50));
}

export function getShopItemLevel(purchasesThisLevel, currentLevel) {
  const rawLevel = 1 + Math.floor(purchasesThisLevel / 6);
  return Math.min(rawLevel, getMaxShopItemLevel(currentLevel));
}

export function getCurrentShopItem(purchasesThisLevel, currentLevel) {
  return getItemByLevel(getShopItemLevel(purchasesThisLevel, currentLevel));
}

export function getBasePrice(item) {
  return Math.max(5, Math.floor(item.shovelPower * 1.5));
}

export function getPurchasePrice(shopItem, purchasesThisLevel) {
  return Math.floor(getBasePrice(shopItem) * Math.pow(1.06, purchasesThisLevel));
}

export function getFullReward(requiredShovelPower, currentLevel) {
  return Math.floor(requiredShovelPower * 0.25 + currentLevel * 20);
}

export function splitRewards(fullReward) {
  const blockRewardPool = Math.floor(fullReward * 0.65);
  const chestReward = fullReward - blockRewardPool;
  return { blockRewardPool, chestReward };
}

export function getProgressToNextShopTier(purchasesThisLevel, currentLevel) {
  const current = getShopItemLevel(purchasesThisLevel, currentLevel);
  const max = getMaxShopItemLevel(currentLevel);
  if (current >= max) return { current: 6, total: 6, capped: true };
  return { current: purchasesThisLevel % 6, total: 6, capped: false };
}

export function formatNumber(value) {
  if (value < 1_000) return String(Math.floor(value));
  if (value < 1_000_000) return `${(value / 1_000).toFixed(1)}K`;
  if (value < 1_000_000_000) return `${(value / 1_000_000).toFixed(1)}M`;
  return `${(value / 1_000_000_000).toFixed(1)}B`;
}
