import { configureStore } from '@reduxjs/toolkit';
import todosReducer, { selectTodos } from '../features/todos/todoSlice';
import { loadTodos, saveTodos } from './persistence';

const store = configureStore({
  reducer: { todos: todosReducer },
  preloadedState: { todos: loadTodos() },
});

store.subscribe(() => saveTodos(selectTodos(store.getState())));

export default store;
