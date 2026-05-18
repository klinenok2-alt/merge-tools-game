import { useEffect, useMemo, useRef, useState } from 'react';
import { getItemByLevel } from './game/items';
import { generateLevel } from './game/levels';
import {
  START_COINS,
  formatNumber,
  getCurrentShopItem,
  getFullReward,
  getProgressToNextShopTier,
  getPurchasePrice
} from './game/economy';
import { BOARD_SIZE, createEmptyBoard, firstFreeIndex, makeBoardItem, moveOrMerge, totalBoardPower } from './game/board';
import { calculateBlockRewards, runCombatStep } from './game/combat';
import { loadGame, resetGame, saveGame } from './game/save';

const PREPARE = 'PREPARE'; const COMBAT = 'COMBAT'; const VICTORY = 'VICTORY'; const DEFEAT = 'DEFEAT';

function App() {
  const loaded = loadGame();
  const [currentLevel, setCurrentLevel] = useState(loaded?.currentLevel ?? 1);
  const [bestLevel, setBestLevel] = useState(loaded?.bestLevel ?? 1);
  const [coins, setCoins] = useState(loaded?.coins ?? START_COINS);
  const [board, setBoard] = useState(loaded?.board ?? createEmptyBoard());
  const [purchasesThisLevel, setPurchasesThisLevel] = useState(loaded?.purchasesThisLevel ?? 0);
  const [gameState, setGameState] = useState(PREPARE);
  const [status, setStatus] = useState('Подготовьте инструменты и нажмите Старт.');
  const [lastReward, setLastReward] = useState(0);
  const [freeCooldown, setFreeCooldown] = useState(0);
  const [combat, setCombat] = useState(null);
  const dragFrom = useRef(null);

  const levelData = useMemo(() => generateLevel(currentLevel), [currentLevel]);
  const boardPower = useMemo(() => totalBoardPower(board), [board]);
  const shopItem = useMemo(() => getCurrentShopItem(purchasesThisLevel, currentLevel), [purchasesThisLevel, currentLevel]);
  const purchasePrice = useMemo(() => getPurchasePrice(shopItem, purchasesThisLevel), [shopItem, purchasesThisLevel]);
  const progress = useMemo(() => getProgressToNextShopTier(purchasesThisLevel, currentLevel), [purchasesThisLevel, currentLevel]);

  useEffect(() => {
    saveGame({ currentLevel, bestLevel, coins, board, purchasesThisLevel });
  }, [currentLevel, bestLevel, coins, board, purchasesThisLevel]);

  useEffect(() => {
    if (freeCooldown <= 0) return;
    const t = setTimeout(() => setFreeCooldown((v) => v - 1), 1000);
    return () => clearTimeout(t);
  }, [freeCooldown]);

  useEffect(() => {
    if (gameState !== COMBAT || !combat) return;
    const timer = setTimeout(() => {
      const next = runCombatStep(combat);
      setCombat(next);

      if (next.finished || next.blockIndex >= next.blocks.length || next.attackerIndex >= next.attackers.length) {
        finishCombat(next);
      }
    }, 260);
    return () => clearTimeout(timer);
  }, [combat, gameState]);

  const finishCombat = (result) => {
    const blocks = result.blocks;
    const destroyed = blocks.filter((b) => b.broken || b.hp <= 0).length;
    const allDestroyed = destroyed === blocks.length;
    const fullReward = getFullReward(levelData.requiredShovelPower, currentLevel);
    const { rewards, chestReward } = calculateBlockRewards(levelData.blocks, fullReward);
    const blockCoins = rewards.slice(0, destroyed).reduce((a, b) => a + b, 0);
    const total = blockCoins + (allDestroyed ? chestReward : 0);

    setCoins((c) => c + total);
    setLastReward(total);

    if (allDestroyed) {
      setGameState(VICTORY);
      setStatus(`Победа! Сундук открыт, +${formatNumber(total)} монет.`);
      setBestLevel((b) => Math.max(b, currentLevel + 1));
    } else {
      setGameState(DEFEAT);
      setStatus(`Поражение. Разрушено блоков: ${destroyed}/${blocks.length}. +${formatNumber(total)} монет.`);
    }

    setPurchasesThisLevel(0);
    setBoard(createEmptyBoard());
  };

  const buyItem = () => {
    if (gameState !== PREPARE) return;
    const free = firstFreeIndex(board);
    if (free === -1) return;

    if (coins >= purchasePrice) {
      const next = [...board];
      next[free] = makeBoardItem(shopItem);
      setBoard(next);
      setCoins((c) => c - purchasePrice);
      setPurchasesThisLevel((p) => p + 1);
      return;
    }

    if (freeCooldown > 0) return;
    const next = [...board];
    next[free] = makeBoardItem(getItemByLevel(1));
    setBoard(next);
    setFreeCooldown(3);
  };

  const startCombat = () => {
    if (board.every((cell) => !cell)) return;
    const attackers = board.filter(Boolean).map((cell) => ({ ...cell, remainingDamage: cell.shovelPower }));
    setCombat({ attackers, blocks: levelData.blocks.map((b) => ({ ...b })), attackerIndex: 0, blockIndex: 0, finished: false });
    setStatus('Инструменты падают и начинают разрушение...');
    setGameState(COMBAT);
    setBoard(createEmptyBoard());
  };

  const onDrop = (to) => {
    if (gameState !== PREPARE || dragFrom.current === null) return;
    setBoard((prev) => moveOrMerge(prev, dragFrom.current, to, getItemByLevel));
    dragFrom.current = null;
  };

  return <div className="app">
    <header className="top-panel"><h1>Merge Tools</h1>
      <div>Уровень: {currentLevel}</div><div>Монеты: {formatNumber(coins)}</div><div>Сила: {formatNumber(boardPower)}</div>
    </header>

    <section className="board">
      {Array.from({ length: BOARD_SIZE }, (_, i) => {
        const item = board[i];
        return <div key={i} className="cell" onDragOver={(e)=>e.preventDefault()} onDrop={()=>onDrop(i)} onTouchEnd={()=>onDrop(i)}>
          {item && <button className={`tool ${item.colorClass}`} draggable={gameState===PREPARE}
            onDragStart={() => (dragFrom.current = i)} onTouchStart={() => (dragFrom.current = i)}>
              <span>{item.emoji}</span><small>Lv{item.level}</small>
            </button>}
        </div>;
      })}
    </section>

    <section className="shop">
      <button className="buy" onClick={buyItem}>
        {coins >= purchasePrice ? `Купить: ${shopItem.name} (${formatNumber(purchasePrice)})` : `Получить лопату ${freeCooldown ? `(${freeCooldown})` : ''}`}
      </button>
      <div className="shop-meta">Текущий предмет: {shopItem.name} • До улучшения: {progress.current}/{progress.total}{progress.capped ? ' (MAX)' : ''}</div>
      <div className="bar"><div style={{ width: `${(progress.current / progress.total) * 100}%` }} /></div>
    </section>

    <section className="combat-zone">
      <div className="blocks">
        {(combat?.blocks || levelData.blocks).map((b) => <div key={b.id} className={`block ${b.hp<=0?'broken':''}`}>
          <div>🪨</div><small>{formatNumber(Math.max(0,b.hp))}/{formatNumber(b.maxHp)}</small>
        </div>)}
        <div className={`chest ${gameState===VICTORY?'open':''}`}>🧰</div>
      </div>
      <div className="actions">
        {gameState===PREPARE && <button className="start" onClick={startCombat}>Старт</button>}
        {gameState===VICTORY && <button className="start" onClick={() => {setCurrentLevel((l)=>Math.min(1000,l+1)); setGameState(PREPARE); setStatus('Новый уровень готов.');}}>Следующий уровень</button>}
        {gameState===DEFEAT && <button className="start" onClick={() => {setGameState(PREPARE); setStatus('Попробуйте снова.');}}>Повторить уровень</button>}
        <button className="reset" onClick={() => {resetGame(); setCurrentLevel(1); setBestLevel(1); setCoins(START_COINS); setBoard(createEmptyBoard()); setPurchasesThisLevel(0); setGameState(PREPARE);}}>Сбросить прогресс</button>
      </div>
      <p className="status">{status} {lastReward>0 && `(последняя награда: ${formatNumber(lastReward)})`}</p>
    </section>
  </div>;
}

export default App;
