export const priorities = ['high', 'medium', 'low'];

export function normalizePriority(value) {
  return priorities.includes(value) ? value : 'medium';
}

export function comparePriority(a, b) {
  return priorities.indexOf(normalizePriority(a.priority)) - priorities.indexOf(normalizePriority(b.priority));
}
