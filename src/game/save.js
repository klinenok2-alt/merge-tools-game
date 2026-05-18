const KEY = 'merge-tools-save-v1';

export function loadGame() {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveGame(data) {
  localStorage.setItem(KEY, JSON.stringify(data));
}

export function resetGame() {
  localStorage.removeItem(KEY);
}
