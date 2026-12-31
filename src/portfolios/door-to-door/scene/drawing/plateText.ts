/** Smaller letters for a word that would go over the edges of its plate, whose length was measured at this size. */
export function sizeThatFits({ size, length }: { size: number; length: number }, width: number): number {
  return Math.min(size, (size * width) / length);
}
