import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { addTodo, deleteTodo, editTodo, selectTodos, toggleTodo } from './features/todos/todoSlice';

import DeleteConfirmModal from './components/DeleteConfirmModal';
import TodoItem from './components/TodoItem';
import './App.css';
import TodoInput from './components/TodoInput';

const App = () => {
  const [filter, setFilter] = useState('all');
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

  const handleAdd = () => {
    if (task.trim()) {
      dispatch(addTodo(task));
      setTask('');
    }
  };

  const handleDelete = (id) => {
    setDeleteConfirmId(id); 
  };

  const confirmDelete = () => {
    if (deleteConfirmId !== null) {
      dispatch(deleteTodo(deleteConfirmId));
      setDeleteConfirmId(null);
    }
  };

  const cancelDelete = () => {
    setDeleteConfirmId(null); 
  };

  const handleEdit = (id, text) => {
    setEditTaskId(id);
    setTask(text);
  };

  const handleEditSave = () => {
    if (task.trim() && editTaskId !== null) {
      dispatch(editTodo({ id: editTaskId, newText: task }));
      setEditTaskId(null);
      setTask('');
    }
  };

  const handleCancelEdit = () => {
    setEditTaskId(null);
    setTask('');
  };

  return (
    <div className="todo-app">
      <h2>TO-DO LIST</h2>

      <TodoInput
        task={task}
        onChange={setTask}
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
      <ol>
        {visibleTodos.map((todo) => (
          <TodoItem key={todo.id} todo={todo} onEdit={handleEdit}
            onDelete={handleDelete} onToggle={(id) => dispatch(toggleTodo(id))} />
        ))}
      </ol>

      {deleteConfirmId !== null && (
        <DeleteConfirmModal onConfirm={confirmDelete} onCancel={cancelDelete} />
      )}
    </div>
  );
};

export default App;
