import React from 'react';

export default function TodoItem({ todo, onEdit, onDelete }) {
  return (
    <li className="todo-item">
      <span className="todo-text">{todo.text}</span>
      <button onClick={() => onEdit(todo.id, todo.text)}>Edit</button>
      <button onClick={() => onDelete(todo.id)}>Delete</button>
    </li>
  );
}
