import React, { useEffect, useState } from 'react';
import { Calculator, Check, ListTodo, Plus, Trash2 } from 'lucide-react';
import { SubjectData } from '../types/board';

export interface TodoItem {
  id: string;
  text: string;
  subject: string;
  done: boolean;
}

interface ToolsViewProps {
  userEmail: string;
  userSubjects: SubjectData[];
  theme: {
    primaryBg: string;
    primaryText: string;
    softBg: string;
    softBorder: string;
    softText: string;
  };
}

export default function ToolsView({
  userEmail,
  userSubjects,
  theme,
}: ToolsViewProps) {
  const todoKey = `save_my_boards_todos_${userEmail}`;
  const scoresKey = `save_my_boards_scores_${userEmail}`;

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

  const [scores, setScores] = useState<
    Record<string, { theory: number; practical: number }>
  >(() => {
    try {
      const raw = localStorage.getItem(scoresKey);
      if (raw) return JSON.parse(raw);
    } catch {
      // ignore
    }
    const init: Record<string, { theory: number; practical: number }> = {};
    for (const s of userSubjects) {
      init[s.id] = {
        theory: Math.round(s.theoryMarks * 0.85),
        practical: Math.round(s.practicalMarks * 0.95),
      };
    }
    return init;
  });

  useEffect(() => {
    try {
      localStorage.setItem(todoKey, JSON.stringify(todos));
    } catch {
      // ignore
    }
  }, [todos, todoKey]);

  useEffect(() => {
    try {
      localStorage.setItem(scoresKey, JSON.stringify(scores));
    } catch {
      // ignore
    }
  }, [scores, scoresKey]);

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

  const updateScore = (
    subj: SubjectData,
    field: 'theory' | 'practical',
    val: string
  ) => {
    const num = Math.max(
      0,
      Math.min(
        field === 'theory' ? subj.theoryMarks : subj.practicalMarks,
        Number(val) || 0
      )
    );
    setScores((prev) => ({
      ...prev,
      [subj.id]: {
        theory: prev[subj.id]?.theory ?? Math.round(subj.theoryMarks * 0.85),
        practical: prev[subj.id]?.practical ?? Math.round(subj.practicalMarks * 0.95),
        [field]: num,
      },
    }));
  };

  const subjectTotals = userSubjects.map((s) => {
    const sc = scores[s.id] || {
      theory: Math.round(s.theoryMarks * 0.85),
      practical: Math.round(s.practicalMarks * 0.95),
    };
    return sc.theory + sc.practical;
  });

  const overallPct =
    subjectTotals.length > 0
      ? (
          subjectTotals.reduce((a, b) => a + b, 0) / subjectTotals.length
        ).toFixed(1)
      : '0.0';

  const bestFive = [...subjectTotals].sort((a, b) => b - a).slice(0, 5);
  const bestFivePct =
    bestFive.length > 0
      ? (bestFive.reduce((a, b) => a + b, 0) / bestFive.length).toFixed(1)
      : '0.0';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* TO-DO LIST */}
      <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ListTodo className={`w-5 h-5 ${theme.primaryText}`} />
            <h2 className="text-base font-bold text-slate-900">To-Do List</h2>
          </div>
          <span className="font-mono text-xs font-semibold px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700">
            {todos.filter((t) => t.done).length}/{todos.length}
          </span>
        </div>

        <form onSubmit={addTodo} className="space-y-2">
          <div className="flex gap-2">
            <input
              type="text"
              value={newTask}
              onChange={(e) => setNewTask(e.target.value)}
              placeholder="Add task..."
              className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
            <button
              type="submit"
              className={`px-4 py-2.5 rounded-xl ${theme.primaryBg} text-white text-sm font-semibold inline-flex items-center gap-1.5`}
              aria-label="Add task"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">Add</span>
            </button>
          </div>
          <select
            value={newSubject}
            onChange={(e) => setNewSubject(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-700"
          >
            <option value="General">General</option>
            {userSubjects.map((s) => (
              <option key={s.id} value={s.name}>
                {s.name}
              </option>
            ))}
          </select>
        </form>

        <div className="space-y-2 max-h-[360px] overflow-y-auto">
          {todos.length === 0 ? (
            <div className="py-8 text-center text-xs font-medium text-slate-400">
              No tasks yet
            </div>
          ) : (
            todos.map((item) => (
              <div
                key={item.id}
                className={`flex items-center justify-between gap-3 p-3 rounded-xl border transition-all ${
                  item.done
                    ? `${theme.softBg} ${theme.softBorder}`
                    : 'bg-white border-slate-200'
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggleTodo(item.id)}
                  className="flex items-center gap-3 text-left flex-1 min-w-0"
                >
                  <span
                    className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 border ${
                      item.done
                        ? `${theme.primaryBg} border-transparent text-white`
                        : 'border-slate-300 bg-white'
                    }`}
                  >
                    {item.done && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                  </span>
                  <div className="min-w-0">
                    <div
                      className={`text-sm font-medium truncate ${
                        item.done ? 'line-through text-slate-400' : 'text-slate-800'
                      }`}
                    >
                      {item.text}
                    </div>
                    <div className="text-[11px] font-mono text-slate-500">
                      {item.subject}
                    </div>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => deleteTodo(item.id)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                  aria-label="Delete task"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))
          )}
        </div>
      </section>

      {/* TARGET SCORE & PERCENTAGE CALCULATOR */}
      <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Calculator className={`w-5 h-5 ${theme.primaryText}`} />
            <h2 className="text-base font-bold text-slate-900">
              Score Calculator
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <span
              className={`font-mono text-xs font-bold px-2.5 py-1 rounded-lg ${theme.softBg} ${theme.softText}`}
            >
              Best 5: {bestFivePct}%
            </span>
            <span className="font-mono text-xs font-semibold px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700">
              All: {overallPct}%
            </span>
          </div>
        </div>

        <div className="space-y-2.5">
          {userSubjects.map((s) => {
            const sc = scores[s.id] || {
              theory: Math.round(s.theoryMarks * 0.85),
              practical: Math.round(s.practicalMarks * 0.95),
            };
            const total = sc.theory + sc.practical;
            return (
              <div
                key={s.id}
                className="p-3 rounded-xl bg-slate-50 border border-slate-200/70 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div className="text-sm font-semibold text-slate-800 truncate">
                  {s.name}
                </div>
                <div className="flex items-center gap-2">
                  <label className="flex items-center gap-1 text-xs font-mono text-slate-500">
                    <span>T</span>
                    <input
                      type="number"
                      min={0}
                      max={s.theoryMarks}
                      value={sc.theory}
                      onChange={(e) => updateScore(s, 'theory', e.target.value)}
                      className="w-14 px-2 py-1 rounded-lg border border-slate-300 bg-white text-slate-900 font-semibold text-center"
                    />
                  </label>
                  <label className="flex items-center gap-1 text-xs font-mono text-slate-500">
                    <span>P</span>
                    <input
                      type="number"
                      min={0}
                      max={s.practicalMarks}
                      value={sc.practical}
                      onChange={(e) => updateScore(s, 'practical', e.target.value)}
                      className="w-14 px-2 py-1 rounded-lg border border-slate-300 bg-white text-slate-900 font-semibold text-center"
                    />
                  </label>
                  <span className="font-mono text-sm font-bold text-slate-900 w-10 text-right">
                    {total}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
