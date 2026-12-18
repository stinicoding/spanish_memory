// Pure game logic without React: easy to test and reuse.

export function shuffle(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// Each word becomes two cards: a Spanish one and an English one
export function buildDeck(words) {
  const cards = words.flatMap((word, index) => [
    { key: `${word.id}-es`, pairId: word.id, lang: "es", text: word.es, word, seed: index * 2 },
    { key: `${word.id}-en`, pairId: word.id, lang: "en", text: word.en, word, seed: index * 2 + 1 },
  ]);
  return shuffle(cards);
}

export function isPair(a, b) {
  return a.pairId === b.pairId && a.lang !== b.lang;
}

export function formatTime(ms) {
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = String(totalSeconds % 60).padStart(2, "0");
  const tenths = Math.floor((ms % 1000) / 100);
  return `${minutes}:${seconds}.${tenths}`;
}
