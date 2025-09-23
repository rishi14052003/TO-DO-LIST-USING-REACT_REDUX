import { createSlice, nanoid } from '@reduxjs/toolkit';

const todoSlice = createSlice({
  name: 'todos',
  initialState: [],
  reducers: {
    addTodo: {
      prepare(text) {
        return { payload: { id: nanoid(), text } };
      },
      reducer(state, action) {
        state.push({ ...action.payload, completed: false });
      },
    },
    deleteTodo: (state, action) => {
      return state.filter(todo => todo.id !== action.payload);
    },
    restoreTodo: (state, action) => {
      const { todo, index } = action.payload;
      if (!state.some((item) => item.id === todo.id)) {
        state.splice(index, 0, todo);
      }
    },
    toggleTodo: (state, action) => {
      const todo = state.find(todo => todo.id === action.payload);
      if (todo) todo.completed = !todo.completed;
    },
    editTodo: (state, action) => {
      const { id, newText } = action.payload;
      const todo = state.find(todo => todo.id === id);
      if (todo) {
        todo.text = newText;
      }
    },
  },
});

export const { addTodo, deleteTodo, editTodo, toggleTodo, restoreTodo } = todoSlice.actions;
export const selectTodos = (state) => state.todos;
export default todoSlice.reducer;
