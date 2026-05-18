let idCounter = 1;

export const BOARD_SIZE = 16;

export function createEmptyBoard() {
  return Array.from({ length: BOARD_SIZE }, () => null);
}

export function firstFreeIndex(board) {
  return board.findIndex((cell) => cell === null);
}

export function makeBoardItem(item) {
  return {
    uid: `b-${Date.now()}-${idCounter++}`,
    level: item.level,
    name: item.name,
    emoji: item.emoji,
    shovelPower: item.shovelPower,
    colorClass: item.colorClass
  };
}

export function totalBoardPower(board) {
  return board.reduce((sum, cell) => sum + (cell?.shovelPower || 0), 0);
}

export function moveOrMerge(board, fromIndex, toIndex, getItemByLevel) {
  if (fromIndex === toIndex || !board[fromIndex]) return board;
  const next = [...board];
  const from = next[fromIndex];
  const to = next[toIndex];

  if (!to) {
    next[toIndex] = from;
    next[fromIndex] = null;
    return next;
  }

  if (to.level === from.level && to.level < 20) {
    const upgraded = getItemByLevel(to.level + 1);
    next[toIndex] = makeBoardItem(upgraded);
    next[fromIndex] = null;
    return next;
  }

  return board;
}
