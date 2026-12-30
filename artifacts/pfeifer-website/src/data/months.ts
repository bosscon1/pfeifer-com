// Kept apart from taxonomy.ts, which brings every article with it.
export const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export function monthLabel(year: string, month: string): string {
  const i = Number(month) - 1;
  return `${MONTH_NAMES[i] ?? month} ${year}`;
}
