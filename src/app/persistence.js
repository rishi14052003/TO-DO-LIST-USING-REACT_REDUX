import { normalizePriority } from '../features/todos/priority';

const storageKey = 'react-redux-todo-list.todos';

export function loadTodos() {
  try {
    const saved = JSON.parse(window.localStorage.getItem(storageKey));
    if (!Array.isArray(saved)) return [];
    return saved.filter((todo) => todo && typeof todo.text === 'string' &&
      (typeof todo.id === 'string' || typeof todo.id === 'number'))
      .map((todo) => ({ ...todo, completed: todo.completed === true, priority: normalizePriority(todo.priority) }));
  } catch {
    return [];
  }
}

export function saveTodos(todos) {
  try {
    window.localStorage.setItem(storageKey, JSON.stringify(todos));
  } catch {
    // Keep the list usable when browser storage is unavailable or full.
  }
}
