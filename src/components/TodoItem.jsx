import React from 'react';

export default function TodoItem({ todo, onEdit, onDelete, onToggle }) {
  return (
    <li className="todo-item">
      <label className="todo-label">
        <input type="checkbox" checked={Boolean(todo.completed)} onChange={() => onToggle(todo.id)} />
        <span className={todo.completed ? 'todo-text is-complete' : 'todo-text'}>{todo.text}</span>
      </label>
      <button onClick={() => onEdit(todo.id, todo.text)}>Edit</button>
      <button onClick={() => onDelete(todo.id)}>Delete</button>
    </li>
  );
}
