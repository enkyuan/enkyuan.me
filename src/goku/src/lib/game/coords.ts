/** Go column letters. `I` is skipped by convention so it is never confused with `J` or `1`. */
const COLUMNS = 'ABCDEFGHJKLMNOPQRST';

/** Index → "F2". Rows count up from the bottom edge, as on a real board. */
export function toLabel(index: number, size: number): string {
  const row = Math.floor(index / size);
  const col = index % size;
  return `${COLUMNS[col]}${size - row}`;
}

/** "F2" → index, or `null` if the label is not on this board. */
export function fromLabel(label: string, size: number): number | null {
  const match = /^([A-HJ-T])(\d{1,2})$/i.exec(label.trim());
  if (!match) return null;
  const col = COLUMNS.indexOf(match[1]!.toUpperCase());
  const rowFromBottom = Number(match[2]);
  if (col < 0 || col >= size || rowFromBottom < 1 || rowFromBottom > size) return null;
  return (size - rowFromBottom) * size + col;
}
