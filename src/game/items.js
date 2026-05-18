const names = [
  'Лопата',
  'Железная лопата',
  'Кирка',
  'Молот',
  'Бур',
  'Отбойный молоток',
  'Динамитный бур',
  'Лазерный бур',
  'Робо-бур',
  'Легендарный бур',
  'Легендарный бур II',
  'Легендарный бур III',
  'Легендарный бур IV',
  'Легендарный бур V',
  'Легендарный бур VI',
  'Легендарный бур VII',
  'Легендарный бур VIII',
  'Легендарный бур IX',
  'Легендарный бур X',
  'Легендарный бур MAX'
];

const emojis = ['🛠️', '⛏️', '⛏️', '🔨', '🧰', '⚒️', '💥', '🔦', '🤖', '👑'];

const powers = [
  1, 3, 9, 27, 81, 243, 729, 2187, 6561, 19683,
  59049, 177147, 531441, 1594323, 4782969, 14348907,
  43046721, 129140163, 387420489, 1162261467
];

export const ITEMS = names.map((name, idx) => {
  const level = idx + 1;
  return {
    id: `tool-${level}`,
    name,
    level,
    emoji: emojis[Math.min(idx, emojis.length - 1)],
    shovelPower: powers[idx],
    colorClass:
      level <= 3 ? 'tool-basic' :
      level <= 7 ? 'tool-mid' :
      level <= 10 ? 'tool-high' : 'tool-legendary'
  };
});

export const getItemByLevel = (level) => ITEMS[Math.max(0, Math.min(19, level - 1))];
