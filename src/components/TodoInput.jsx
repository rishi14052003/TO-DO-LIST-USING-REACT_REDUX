import React from 'react';
import { priorities } from '../features/todos/priority';

export default function TodoInput({ task, onChange, priority, onPriorityChange, editing, onSubmit, onCancel }) {
  return (
    <div className="todo-input">
      <input
        type="text"
        aria-label="Task"
        value={task}
        placeholder="Enter a task"
        onKeyDown={(event) => {
          if (event.key === 'Enter' && !event.nativeEvent.isComposing) {
            event.preventDefault();
            onSubmit();
          }
        }}
        onChange={(event) => onChange(event.target.value)}
      />
      <label>
        Priority{' '}
        <select value={priority} onChange={(event) => onPriorityChange(event.target.value)}>
          {priorities.map((level) => (
            <option key={level} value={level}>{level[0].toUpperCase() + level.slice(1)}</option>
          ))}
        </select>
      </label>
      <button onClick={onSubmit} disabled={!task.trim()}>
        {editing ? 'Save' : 'Add Task'}
      </button>
      {editing && <button onClick={onCancel}>Cancel</button>}
    </div>
  );
}
