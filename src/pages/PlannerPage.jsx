import React, { useState } from 'react';
import { Plus, Check, Clock, Trash2 } from 'lucide-react';
import { t } from '../i18n/translations';

export function PlannerPage({ language = 'English', tasks, onToggleTask, onAddTask, onDeleteTask }) {
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('Science');
  const [deadline, setDeadline] = useState('Today, 7:00 PM');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAddTask({
      id: `t-${Date.now()}`,
      title: title.trim(),
      subject,
      deadline,
      done: false,
      color: subject === 'Science' ? '#176B50' : subject === 'Mathematics' ? '#1E4E8C' : '#5B3A8C',
      bg: subject === 'Science' ? '#DDF2E7' : subject === 'Mathematics' ? '#E8F1FF' : '#F2EAFE',
    });
    setTitle('');
  };

  const completed = tasks.filter((t) => t.done).length;

  return (
    <div className="space-y-6 animate-fade-up max-w-4xl">
      <div className="unnati-card p-5 sm:p-6">
        <h2 className="text-[18px] font-bold text-text-primary">{t(language, 'plan.addTitle')}</h2>
        <form onSubmit={handleSubmit} className="mt-4 grid sm:grid-cols-12 gap-3">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={t(language, 'plan.placeholder')}
            className="unnati-input sm:col-span-6"
          />
          <select
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="unnati-input sm:col-span-3 font-semibold"
          >
            <option value="Science">{t(language, 'subj.Science')}</option>
            <option value="Mathematics">{t(language, 'subj.Mathematics')}</option>
            <option value="English">{t(language, 'subj.English')}</option>
          </select>
          <button type="submit" className="unnati-btn-primary sm:col-span-3">
            <Plus className="w-4 h-4" />
            <span>{t(language, 'plan.addBtn')}</span>
          </button>
        </form>
      </div>

      <div className="unnati-card p-5 sm:p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-[18px] font-bold text-text-primary">{t(language, 'plan.schedule')}</h3>
          <span className="text-[12.5px] font-bold px-3 py-1 rounded-full bg-light-green text-primary tabular-nums">
            {t(language, 'plan.completedCount', { done: completed, total: tasks.length })}
          </span>
        </div>

        <div className="space-y-2.5">
          {tasks.map((task) => (
            <div
              key={task.id}
              className={`flex items-center gap-3 p-3.5 rounded-[12px] border transition-colors ${
                task.done ? 'bg-background/70 border-border/70 opacity-75' : 'bg-surface border-border'
              }`}
            >
              <button
                type="button"
                aria-label={task.done ? 'Mark incomplete' : 'Mark complete'}
                onClick={() => onToggleTask(task.id)}
                className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 ${
                  task.done ? 'bg-primary border-primary text-white' : 'border-border bg-white'
                }`}
              >
                {task.done && <Check className="w-3.5 h-3.5" strokeWidth={2.8} />}
              </button>
              <div className="flex-1 min-w-0">
                <p
                  className={`text-[14px] font-semibold ${
                    task.done ? 'line-through text-text-secondary' : 'text-text-primary'
                  }`}
                >
                  {task.title}
                </p>
                <div className="flex items-center gap-2 mt-1">
                  <span
                    className="text-[11px] font-bold px-2 py-0.5 rounded-full"
                    style={{ backgroundColor: task.bg, color: task.color }}
                  >
                    {task.subject}
                  </span>
                  <span className="text-[12px] text-text-secondary inline-flex items-center gap-1">
                    <Clock className="w-3 h-3" /> {task.deadline}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onDeleteTask(task.id)}
                aria-label="Delete task"
                className="p-2 rounded-lg text-text-secondary hover:bg-red-50 hover:text-red-700 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
