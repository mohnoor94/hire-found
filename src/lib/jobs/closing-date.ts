/**
 * A role's closing date is a day, stored in `expiresAt` as the last moment of
 * that day. The public site drops the role once it has passed.
 */

export function toClosingDay(date: Date | null | undefined): string {
  if (!date) return "";
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

/** The value of a date input (year-month-day) as the end of that day here. */
export function fromClosingDay(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const [year, month, day] = match.slice(1).map(Number) as [
    number,
    number,
    number,
  ];
  const date = new Date(year, month - 1, day, 23, 59, 59, 999);
  return toClosingDay(date) === value ? date : null;
}

export function hasClosed(
  expiresAt: Date | null | undefined,
  now: Date = new Date(),
): boolean {
  return Boolean(expiresAt && expiresAt < now);
}
