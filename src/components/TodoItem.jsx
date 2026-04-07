import React from 'react';
import { Pencil, Trash2 } from 'lucide-react';

export default function TodoItem({ todo, onEdit, onDelete, onToggle }) {
  return (
    <li className="todo-item">
      <label className="todo-label">
        <input type="checkbox" checked={Boolean(todo.completed)} onChange={() => onToggle(todo.id)} />
        <span className={todo.completed ? 'todo-text is-complete' : 'todo-text'}>{todo.text}</span>
      </label>
      <span className={'priority-badge priority-' + todo.priority}>{todo.priority}</span>
      <button className="icon-button" aria-label="Edit" title="Edit task" onClick={() => onEdit(todo)}><Pencil size={15}/></button>
      <button className="icon-button delete-button" aria-label="Delete" title="Delete task" onClick={() => onDelete(todo.id)}><Trash2 size={15}/></button>
    </li>
  );
}
