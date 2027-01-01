interface Shuffling {
  /** From 0, every letter mixed up, to 1, every letter back in its place. */
  progress: number;
  /** From 0 to 1, 1 excluded, as `Math.random`. */
  roll: () => number;
}

/** A text whose letters are mixed up, and find their place again from the left. Its spaces stay, and its words keep their length. */
export function shuffledAt(text: string, { progress, roll }: Shuffling): string {
  const letters = [...text];
  const settled = Math.floor(letters.length * progress);
  const isMoving = (letter: string, place: number) => place >= settled && letter.trim() !== '';
  const mixed = mix(letters.filter(isMoving), roll);
  return letters.map((letter, place) => (isMoving(letter, place) ? mixed.pop() : letter)).join('');
}

/** The same letters, in the order they are drawn. */
function mix(letters: string[], roll: () => number): string[] {
  const mixed: string[] = [];
  const left = [...letters];
  while (left.length > 0) mixed.push(...left.splice(Math.floor(roll() * left.length), 1));
  return mixed;
}
