import React, { useEffect, useState } from 'react';
import { Check, Plus, Trash2 } from 'lucide-react';
import { SubjectData } from '../types/board';

export interface TodoItem {
  id: string;
  text: string;
  subject: string;
  done: boolean;
}

interface TodoViewProps {
  userEmail: string;
  userSubjects: SubjectData[];
  theme: {
    primaryBg: string;
    primaryText: string;
    softBg: string;
    softBorder: string;
  };
}

export default function TodoView({
  userEmail,
  userSubjects,
  theme,
}: TodoViewProps) {
  const todoKey = `save_my_boards_todos_${userEmail}`;

  const [todos, setTodos] = useState<TodoItem[]>(() => {
    try {
      const raw = localStorage.getItem(todoKey);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const [newTask, setNewTask] = useState('');
  const [newSubject, setNewSubject] = useState(userSubjects[0]?.name || 'General');

  useEffect(() => {
    try {
      localStorage.setItem(todoKey, JSON.stringify(todos));
    } catch {
      // ignore
    }
  }, [todos, todoKey]);

  const addTodo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTask.trim()) return;
    setTodos((prev) => [
      {
        id: `${Date.now()}`,
        text: newTask.trim(),
        subject: newSubject,
        done: false,
      },
      ...prev,
    ]);
    setNewTask('');
  };

  const toggleTodo = (id: string) => {
    setTodos((prev) =>
      prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t))
    );
  };

  const deleteTodo = (id: string) => {
    setTodos((prev) => prev.filter((t) => t.id !== id));
  };

  return (
    <div className="max-w-lg mx-auto">
      {/* Warm Apple-Notes Style Paper Card */}
      <section className="bg-[#F6F2EA] rounded-[28px] border border-[#E7DFD1] p-6 sm:p-8 shadow-lg shadow-stone-200/70 space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
            board to-do list
          </h1>
          <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-full bg-white/80 border border-[#E2D8C7] text-amber-800">
            {todos.filter((t) => t.done).length}/{todos.length}
          </span>
        </div>

        {/* Checklist Items */}
        <div className="space-y-3.5 min-h-[180px]">
          {todos.length === 0 ? (
            <div className="py-12 text-center text-sm font-medium text-stone-400">
              Add your first board task below
            </div>
          ) : (
            todos.map((item) => (
              <div
                key={item.id}
                className="group flex items-start justify-between gap-3 py-1"
              >
                <button
                  type="button"
                  onClick={() => toggleTodo(item.id)}
                  className="flex items-start gap-3.5 text-left flex-1 min-w-0"
                >
                  <span
                    className={`mt-0.5 w-6 h-6 rounded-full flex items-center justify-center shrink-0 border-2 transition-all ${
                      item.done
                        ? 'bg-[#D4AF6A] border-[#D4AF6A] text-white'
                        : 'border-[#D4AF6A] bg-white/70'
                    }`}
                  >
                    {item.done && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                  </span>
                  <div className="min-w-0">
                    <div
                      className={`text-sm sm:text-base font-medium leading-snug ${
                        item.done ? 'line-through text-stone-400' : 'text-slate-800'
                      }`}
                    >
                      {item.text}
                    </div>
                    <div className="text-[11px] font-mono text-stone-500 mt-0.5">
                      {item.subject}
                    </div>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => deleteTodo(item.id)}
                  className="p-1.5 rounded-lg text-stone-400 hover:text-rose-600 hover:bg-white/60 transition-colors"
                  aria-label="Delete task"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))
          )}
        </div>

        {/* Minimal Compose Bar */}
        <form
          onSubmit={addTodo}
          className="pt-4 border-t border-[#E5DDD0] space-y-2.5"
        >
          <div className="flex gap-2">
            <input
              type="text"
              value={newTask}
              onChange={(e) => setNewTask(e.target.value)}
              placeholder="Write a task..."
              className="flex-1 px-4 py-2.5 rounded-2xl bg-white/90 border border-[#DFD6C7] text-sm font-medium text-slate-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-amber-500/40"
            />
            <button
              type="submit"
              className={`px-4 py-2.5 rounded-2xl ${theme.primaryBg} text-white text-sm font-semibold inline-flex items-center gap-1.5 shadow-sm`}
              aria-label="Add task"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          <select
            value={newSubject}
            onChange={(e) => setNewSubject(e.target.value)}
            className="w-full px-3.5 py-2 rounded-xl bg-white/70 border border-[#E2D9C9] text-xs font-semibold text-stone-700"
          >
            <option value="General">General</option>
            {userSubjects.map((s) => (
              <option key={s.id} value={s.name}>
                {s.name}
              </option>
            ))}
          </select>
        </form>
      </section>
    </div>
  );
}
