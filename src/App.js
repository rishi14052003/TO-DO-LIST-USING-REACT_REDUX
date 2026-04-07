import React, { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { CalendarDays, ChevronDown, CircleCheck, ListTodo, Moon, Orbit, Pause, Play, SlidersHorizontal, Sparkles, Sun } from 'lucide-react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { Flip } from 'gsap/dist/Flip';
import { addTodo, deleteTodo, editTodo, selectTodos, toggleTodo, restoreTodo } from './features/todos/todoSlice';
import { comparePriority } from './features/todos/priority';
import DeleteConfirmModal from './components/DeleteConfirmModal';
import TodoItem from './components/TodoItem';
import TodoInput from './components/TodoInput';
import OrbitScene from './components/OrbitScene';
import SpotlightCard from './components/react-bits/SpotlightCard';
import './App.css';

gsap.registerPlugin(useGSAP, Flip);
const motionQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)');
function observeMotion(callback) {
  motionQuery?.addEventListener('change', callback);
  return () => motionQuery?.removeEventListener('change', callback);
}
const prefersReducedMotion = () => motionQuery?.matches ?? true;
const dateFormat = new Intl.DateTimeFormat(undefined, { weekday: 'long', month: 'long', day: 'numeric' });

export default function App() {
  const reduced = useSyncExternalStore(observeMotion, prefersReducedMotion);
  const [paused, setPaused] = useState(false);
  const moving = !paused && !reduced;
  const [lastDeleted, setLastDeleted] = useState(null);
  const [dark, setDark] = useState(false);
  const [filter, setFilter] = useState('all');
  const [sort, setSort] = useState('added');
  const [priority, setPriority] = useState('medium');
  const [task, setTask] = useState('');
  const [editTaskId, setEditTaskId] = useState(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);
  const root = useRef(null);
  const input = useRef(null);
  const rowLayout = useRef(null);
  const dispatch = useDispatch();
  const todos = useSelector(selectTodos);
  const remaining = todos.filter((todo) => !todo.completed).length;
  const completed = todos.length - remaining;
  const visibleTodos = todos.filter((todo) => filter === 'all' || (filter === 'completed' ? todo.completed : !todo.completed));
  if (sort === 'priority') visibleTodos.sort(comparePriority);

  useEffect(() => {
    if (!lastDeleted) return;
    const timeout = setTimeout(() => setLastDeleted(null), 5000);
    return () => clearTimeout(timeout);
  }, [lastDeleted]);

  useGSAP(() => {
    if (!moving) return;
    gsap.timeline({ defaults: { ease: 'power3.out' } })
      .from('.masthead', { y: -10, opacity: 0, duration: .4 })
      .from('.hero', { y: 18, opacity: 0, duration: .55 }, .03)
      .from('.hero-word', { yPercent: 100, rotation: 5, stagger: .09, duration: .7 }, .12)
      .from('.hero-date, .metric', { opacity: 0, y: 10, stagger: .06, duration: .5 }, .25)
      .from('.workspace-panel', { y: 18, opacity: 0, stagger: .08, duration: .55 }, .22);
  }, { scope: root, dependencies: [moving], revertOnUpdate: true });

  useGSAP(() => {
    if (!moving || !window.matchMedia?.('(hover: hover) and (pointer: fine)').matches) return;
    const hero = root.current.querySelector('.hero');
    const canvas = hero.querySelector('canvas');
    const moveX = gsap.quickTo(canvas, 'x', { duration: .65, ease: 'power3.out' });
    const moveY = gsap.quickTo(canvas, 'y', { duration: .65, ease: 'power3.out' });
    function follow(event) {
      const box = hero.getBoundingClientRect();
      moveX(22 * ((event.clientX - box.left) / box.width - .5));
      moveY(16 * ((event.clientY - box.top) / box.height - .5));
    }
    function center() { moveX(0); moveY(0); }
    hero.addEventListener('pointermove', follow);
    hero.addEventListener('pointerleave', center);
    return () => {
      hero.removeEventListener('pointermove', follow);
      hero.removeEventListener('pointerleave', center);
    };
  }, { scope: root, dependencies: [moving], revertOnUpdate: true });

  // Capture the old geometry before React mutates the list.
  function rememberRows() {
    const rows = root.current.querySelectorAll('.todo-item');
    rowLayout.current = moving && rows.length ? Flip.getState(rows) : null;
  }
  useGSAP(() => {
    const previous = rowLayout.current;
    rowLayout.current = null;
    if (!moving || !previous) return;
    const rows = root.current.querySelectorAll('.todo-item');
    if (rows.length) Flip.from(previous, { targets: rows, duration: .38, ease: 'power2.out', nested: true });
  }, { scope: root, dependencies: [todos, filter, sort, moving], revertOnUpdate: true });

  function resetEditor() {
    setPriority('medium');
    setEditTaskId(null);
    setTask('');
  }
  function submit() {
    const text = task.trim();
    if (!text) return;
    rememberRows();
    dispatch(editTaskId === null ? addTodo({ text, priority }) : editTodo({ id: editTaskId, newText: text, priority }));
    resetEditor();
    input.current.focus();
  }
  function edit(todo) {
    setEditTaskId(todo.id);
    setTask(todo.text);
    setPriority(todo.priority);
    input.current.focus();
  }
  function confirmDelete() {
    const index = todos.findIndex((todo) => todo.id === deleteConfirmId);
    if (index !== -1) {
      rememberRows();
      setLastDeleted({ todo: todos[index], index });
      dispatch(deleteTodo(deleteConfirmId));
      if (editTaskId === deleteConfirmId) resetEditor();
    }
    setDeleteConfirmId(null);
  }

  return (
    <div ref={root} className={dark ? 'todo-app dark' : 'todo-app'} data-moving={moving}>
      <div className="shell">
        <header className="masthead">
          <div className="identity"><span className="brand-icon"><Orbit size={22}/></span><strong>Orbit</strong>
            <span className="nav-divider" /><span className="workspace-name">Personal workspace</span></div>
          <div className="nav-controls">
            <button className="motion-toggle" disabled={reduced} aria-label={reduced ? 'Animations paused' : moving ? 'Pause animations' : 'Resume animations'}
              title={reduced ? 'Motion reduced by system preference' : moving ? 'Pause animations' : 'Resume animations'}
              onClick={() => setPaused(!paused)}>
              {moving ? <Pause size={13} /> : <Play size={13} />}<span>Motion {moving ? 'on' : 'off'}</span>
            </button>
            <button className="theme-toggle" aria-label="Dark mode" aria-pressed={dark} title="Toggle dark mode" onClick={() => setDark(!dark)}>
              {dark ? <Sun size={17}/> : <Moon size={17}/>}
            </button>
          </div>
        </header>

        <main>
          <section className="hero" aria-labelledby="workspace-title">
            <OrbitScene moving={moving}/>
            <div className="hero-content">
              <div className="hero-date"><CalendarDays size={14}/>{dateFormat.format(new Date())}</div>
              <h1 id="workspace-title" aria-label="Task orbit"><span className="hero-word">Task</span>{' '}<span className="hero-word accent">orbit.</span></h1>
              <div className="metrics">
                {[[todos.length, 'Total tasks'], [remaining, 'Active'], [completed, 'Completed']].map(([count, label]) =>
                  <div className="metric" key={label}><strong key={count}>{String(count).padStart(2, '0')}</strong><span>{label}</span></div>)}
              </div>
            </div>
          </section>

          <div className="workspace-grid">
            <div className="workspace-panel composer-panel">
              <SpotlightCard className="composer-card" enabled={moving} theme={dark ? 'dark' : 'light'} spotlightColor="#a77aff" intensity={.32}>
                <TodoInput task={task} onChange={setTask} priority={priority} onPriorityChange={setPriority} inputRef={input}
                  editing={editTaskId !== null} onSubmit={submit} onCancel={resetEditor}/>
              </SpotlightCard>
            </div>
            <section className="workspace-panel list-panel" aria-labelledby="list-title">
              <div className="list-heading"><div className="panel-title"><span className="tile-icon"><ListTodo size={20}/></span><h2 id="list-title">My tasks</h2></div>
                <label className="select-wrap sort-select"><SlidersHorizontal size={14}/><span className="sr-only">Sort by</span>
                  <select value={sort} onChange={(event) => { rememberRows(); setSort(event.target.value); }}>
                    <option value="added">Order added</option><option value="priority">Priority</option>
                  </select><ChevronDown size={13}/>
                </label>
              </div>
              <div className="filter-bar"><div className="todo-filters" role="group" aria-label="Filter tasks">
                {['all', 'active', 'completed'].map((option) => (
                  <button key={option} aria-pressed={filter === option} onClick={() => { rememberRows(); setFilter(option); }}>
                    {option[0].toUpperCase() + option.slice(1)}
                  </button>
                ))}
              </div><span className="remaining" aria-live="polite">{remaining} {remaining === 1 ? 'task' : 'tasks'} remaining</span></div>
              {visibleTodos.length === 0 ? (
                <div className="empty-state" key={filter}>
                  <div className="empty-symbol"><span className="empty-orbit"/><CircleCheck size={27}/><Sparkles size={13} className="empty-star"/></div>
                  <p>{todos.length === 0 ? 'No tasks yet' : 'No tasks match this filter'}</p>
                  <span>{todos.length === 0 ? 'Add your first task to get started.' : 'Choose another filter to see your tasks.'}</span>
                </div>
              ) : (
                <ol>{visibleTodos.map((todo) => <TodoItem key={todo.id} todo={todo} onEdit={edit} onDelete={setDeleteConfirmId}
                  onToggle={(id) => { rememberRows(); dispatch(toggleTodo(id)); }}/>)}</ol>
              )}
            </section>
          </div>
        </main>
      </div>
      {lastDeleted && <div className="undo-toast"><span role="status">Task deleted.</span>
        <button onClick={() => { rememberRows(); dispatch(restoreTodo(lastDeleted)); setLastDeleted(null); }}>Undo</button></div>}
      {deleteConfirmId !== null && <DeleteConfirmModal onConfirm={confirmDelete} onCancel={() => setDeleteConfirmId(null)}/>}
    </div>
  );
}
