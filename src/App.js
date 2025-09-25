import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { addTodo, deleteTodo, editTodo, selectTodos, toggleTodo, restoreTodo } from './features/todos/todoSlice';
import { comparePriority } from './features/todos/priority';
import DeleteConfirmModal from './components/DeleteConfirmModal';
import TodoItem from './components/TodoItem';
import TodoInput from './components/TodoInput';
import './App.css';

const App = () => {
  const [lastDeleted, setLastDeleted] = useState(null);
  useEffect(() => {
    if (!lastDeleted) return;
    const timeout = setTimeout(() => setLastDeleted(null), 5000);
    return () => clearTimeout(timeout);
  }, [lastDeleted]);

  const [dark, setDark] = useState(false);
  const [filter, setFilter] = useState('all');
  const [sort, setSort] = useState('added');
  const [priority, setPriority] = useState('medium');
  const [task, setTask] = useState('');
  const [editTaskId, setEditTaskId] = useState(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);

  const dispatch = useDispatch();
  const todos = useSelector(selectTodos);

  const remaining = todos.filter((todo) => !todo.completed).length;
  const visibleTodos = todos.filter((todo) => {
    if (filter === 'active') return !todo.completed;
    if (filter === 'completed') return todo.completed;
    return true;
  });

  if (sort === 'priority') visibleTodos.sort(comparePriority);

  const handleAdd = () => {
    if (task.trim()) {
      dispatch(addTodo({ text: task.trim(), priority }));
      setPriority('medium');
      setTask('');
    }
  };

  const confirmDelete = () => {
    const index = todos.findIndex((todo) => todo.id === deleteConfirmId);
    if (index !== -1) {
      setLastDeleted({ todo: todos[index], index });
      dispatch(deleteTodo(deleteConfirmId));
      if (editTaskId === deleteConfirmId) handleCancelEdit();
    }
    setDeleteConfirmId(null);
  };

  const handleEdit = (todo) => {
    setEditTaskId(todo.id);
    setTask(todo.text);
    setPriority(todo.priority);
  };

  const handleEditSave = () => {
    if (task.trim() && editTaskId !== null) {
      dispatch(editTodo({ id: editTaskId, newText: task.trim(), priority }));
      handleCancelEdit();
    }
  };

  const handleCancelEdit = () => {
    setPriority('medium');
    setEditTaskId(null);
    setTask('');
  };

  return (
    <div className={dark ? 'todo-app dark' : 'todo-app'}>
      <header className="todo-header">
        <h2>TO-DO LIST</h2>
        <button aria-pressed={dark} onClick={() => setDark(!dark)}>Dark mode</button>
      </header>

      <TodoInput
        task={task}
        onChange={setTask}
        priority={priority}
        onPriorityChange={setPriority}
        editing={editTaskId !== null}
        onSubmit={editTaskId === null ? handleAdd : handleEditSave}
        onCancel={handleCancelEdit}
      />

      <div className="todo-filters" role="group" aria-label="Filter tasks">
        {['all', 'active', 'completed'].map((option) => (
          <button key={option} aria-pressed={filter === option} onClick={() => setFilter(option)}>
            {option[0].toUpperCase() + option.slice(1)}
          </button>
        ))}
      </div>

      <p aria-live="polite">{remaining} {remaining === 1 ? 'task' : 'tasks'} remaining</p>
      <div className="todo-sort">
        <label>
          Sort by{' '}
          <select value={sort} onChange={(event) => setSort(event.target.value)}>
            <option value="added">Order added</option>
            <option value="priority">Priority (high first)</option>
          </select>
        </label>
      </div>
      {visibleTodos.length === 0 ? (
        <p>{todos.length === 0 ? 'No tasks yet. Add one above!' : 'No tasks match this filter.'}</p>
      ) : (
        <ol>
          {visibleTodos.map((todo) => (
            <TodoItem
              key={todo.id}
              todo={todo}
              onEdit={handleEdit}
              onDelete={setDeleteConfirmId}
              onToggle={(id) => dispatch(toggleTodo(id))}
            />
          ))}
        </ol>
      )}

      {lastDeleted && (
        <div className="undo-toast">
          <span role="status">Task deleted.</span>
          <button onClick={() => {
            dispatch(restoreTodo(lastDeleted));
            setLastDeleted(null);
          }}>Undo</button>
        </div>
      )}
      {deleteConfirmId !== null && (
        <DeleteConfirmModal onConfirm={confirmDelete} onCancel={() => setDeleteConfirmId(null)} />
      )}
    </div>
  );
};

export default App;
