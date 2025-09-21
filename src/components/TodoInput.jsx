import React from 'react';

export default function TodoInput({ task, onChange, editing, onSubmit, onCancel }) {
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
      <button style={{ marginLeft: '10px' }} onClick={onSubmit}>
        {editing ? 'Save' : 'Add Task'}
      </button>
      {editing && <button onClick={onCancel}>Cancel</button>}
    </div>
  );
}
