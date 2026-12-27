import React from 'react';
import { Award, Flame, Target, BookCheck } from 'lucide-react';
import { SUBJECT_CARDS, WEEKLY_STUDY_DATA } from '../data/unnatiData';

export function ProgressPage() {
  const maxMin = Math.max(...WEEKLY_STUDY_DATA.map((d) => d.minutes));

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Top Highlights */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Study Time', value: '5h 40m', sub: 'This week', icon: BookCheck, bg: '#DDF2E7', color: '#176B50' },
          { label: 'Avg Quiz Accuracy', value: '88%', sub: '+4% growth', icon: Target, bg: '#E8F1FF', color: '#1E4E8C' },
          { label: 'Active Streak', value: '7 Days', sub: 'Best: 12 days', icon: Flame, bg: '#FFEEDC', color: '#9A6300' },
          { label: 'Badges Earned', value: '6', sub: 'Curious Mind', icon: Award, bg: '#F2EAFE', color: '#5B3A8C' },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.label} className="unnati-card p-5">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center mb-3"
                style={{ backgroundColor: item.bg, color: item.color }}
              >
                <Icon className="w-5 h-5" />
              </div>
              <p className="text-[12.5px] font-medium text-text-secondary">{item.label}</p>
              <p className="text-[24px] font-extrabold text-text-primary mt-0.5 tabular-nums">
                {item.value}
              </p>
              <p className="text-[11.5px] font-semibold text-primary mt-1">{item.sub}</p>
            </div>
          );
        })}
      </div>

      {/* Weekly Chart + Subject Mastery */}
      <div className="grid lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 unnati-card p-6">
          <h2 className="text-[18px] font-bold text-text-primary">Weekly Study Minutes</h2>
          <p className="text-[13px] text-text-secondary mt-0.5">
            Consistent daily reading builds stronger retention.
          </p>
          <div className="mt-8 h-52 flex items-end justify-between gap-3">
            {WEEKLY_STUDY_DATA.map((d) => {
              const pct = Math.round((d.minutes / maxMin) * 100);
              return (
                <div key={d.day} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                  <span className="text-[11.5px] font-bold text-text-secondary tabular-nums">
                    {d.minutes}m
                  </span>
                  <div className="w-full max-w-[44px] h-full flex items-end">
                    <div
                      className="w-full rounded-t-[10px] bg-primary hover:bg-primary-hover transition-all"
                      style={{ height: `${pct}%` }}
                    />
                  </div>
                  <span className="text-[12px] font-semibold text-text-primary">{d.day}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 unnati-card p-6 flex flex-col justify-between">
          <div>
            <h2 className="text-[18px] font-bold text-text-primary">Subject Mastery</h2>
            <p className="text-[13px] text-text-secondary mt-0.5">
              Chapter completion across your syllabus.
            </p>
            <div className="mt-6 space-y-5">
              {SUBJECT_CARDS.map((s) => (
                <div key={s.id}>
                  <div className="flex items-center justify-between text-[13.5px] font-bold mb-1.5">
                    <span className="text-text-primary">{s.name}</span>
                    <span style={{ color: s.accentColor }} className="tabular-nums">
                      {s.progress}%
                    </span>
                  </div>
                  <div className="h-2.5 rounded-full bg-background overflow-hidden border border-border/60">
                    <div
                      className="h-full rounded-full animate-progress"
                      style={{ width: `${s.progress}%`, backgroundColor: s.accentColor }}
                    />
                  </div>
                  <p className="text-[12px] text-text-secondary mt-1">
                    {s.chaptersCompleted} of {s.totalChapters} chapters completed
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
