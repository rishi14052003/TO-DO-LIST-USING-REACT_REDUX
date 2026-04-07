import React from 'react';
import { ChevronDown, CornerDownLeft, Flag, Plus, SquarePen } from 'lucide-react';
import { priorities } from '../features/todos/priority';

export default function TodoInput({ task, onChange, priority, onPriorityChange, editing, onSubmit, onCancel, inputRef }) {
  return (
    <form className="composer" onSubmit={(event) => { event.preventDefault(); onSubmit(); }}>
      <div className="panel-title"><span className="tile-icon"><SquarePen size={19} /></span>
        <h2>{editing ? 'Edit task' : 'New task'}</h2>
      </div>
      <div className="input-line">
        <input ref={inputRef} aria-label="Task" value={task} placeholder="What needs to get done?"
          onKeyDown={(event) => { if (event.key === 'Enter' && event.nativeEvent.isComposing) event.preventDefault(); }}
          onChange={(event) => onChange(event.target.value)} />
        <CornerDownLeft size={15} aria-hidden="true" />
      </div>
      <div className="composer-controls">
        <label className="select-wrap priority-select"><Flag size={15} aria-hidden="true" />
          <span className="sr-only">Priority</span>
          <select value={priority} onChange={(event) => onPriorityChange(event.target.value)}>
            {priorities.map((level) => <option key={level} value={level}>{level[0].toUpperCase() + level.slice(1)} priority</option>)}
          </select><ChevronDown size={13} aria-hidden="true" />
        </label>
        <div className="submit-group">{editing && <button type="button" onClick={onCancel}>Cancel</button>}
          <button className="primary" type="submit" disabled={!task.trim()}>{!editing && <Plus size={17} />}
            {editing ? 'Save' : 'Add Task'}</button>
        </div>
      </div>
    </form>
  );
}
