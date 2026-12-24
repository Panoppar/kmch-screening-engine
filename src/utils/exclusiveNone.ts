/**
 * Multi-select where "none of these" cancels every other choice (and vice
 * versa), so a person can answer "I have none" explicitly instead of leaving
 * the list empty (empty = unanswered, G1).
 */
export function withExclusiveNone<T extends string>(previous: T[], next: T[], none: T): T[] {
  const added = next.filter((value) => !previous.includes(value));
  if (added.includes(none)) return [none];
  return next.filter((value) => value !== none);
}
