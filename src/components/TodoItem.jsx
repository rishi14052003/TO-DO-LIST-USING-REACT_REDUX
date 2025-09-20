import React from 'react';

export default function TodoItem({ todo, onEdit, onDelete }) {
  return (
    <li className="todo-item" style={{ margin: '10px 0' }}>
      <span className="todo-text">{todo.text}</span>
      <button onClick={() => onEdit(todo.id, todo.text)}>Edit</button>
      <button onClick={() => onDelete(todo.id)}>Delete</button>
    </li>
  );
}
