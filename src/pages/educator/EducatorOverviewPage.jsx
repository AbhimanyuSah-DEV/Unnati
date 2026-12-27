import React, { useState } from 'react';
import {
  Users,
  TrendingUp,
  ClipboardCheck,
  Clock,
  Sparkles,
  ChevronRight,
  HeartHandshake,
  X,
} from 'lucide-react';
import { generateClassInsights } from '../../services/educatorStore';

function getGreeting() {
  const hr = new Date().getHours();
  if (hr < 12) return 'Good Morning';
  if (hr < 17) return 'Good Afternoon';
  return 'Good Evening';
}

function PerformanceLineChart({ data }) {
  const width = 560;
  const height = 210;
  const padX = 36;
  const padY = 24;
  const innerW = width - padX * 2;
  const innerH = height - padY * 2;

  const minVal = Math.max(0, Math.min(...data.map((d) => d.score)) - 8);
  const maxVal = Math.min(100, Math.max(...data.map((d) => d.score)) + 6);
  const range = Math.max(10, maxVal - minVal);

  const pts = data.map((d, i) => {
    const x = padX + (data.length > 1 ? (i / (data.length - 1)) * innerW : innerW / 2);
    const y = padY + innerH - ((d.score - minVal) / range) * innerH;
    return { ...d, x, y };
  });

  const linePath = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  const areaPath = `${linePath} L ${pts[pts.length - 1].x} ${height - padY} L ${pts[0].x} ${height - padY} Z`;

  return (
    <div className="w-full overflow-x-auto">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto min-w-[340px]" role="img" aria-label="6-week average student performance line chart">
        {[0, 0.25, 0.5, 0.75, 1].map((t) => {
          const y = padY + innerH * (1 - t);
          const label = Math.round(minVal + range * t);
          return (
            <g key={t}>
              <line x1={padX} y1={y} x2={width - padX} y2={y} stroke="#E6EBE6" strokeDasharray="4 4" />
              <text x={padX - 8} y={y + 4} textAnchor="end" fontSize="11" fill="#78847D" fontWeight="600">
                {label}%
              </text>
            </g>
          );
        })}

        <path d={areaPath} fill="#176B50" opacity="0.1" />
        <path d={linePath} fill="none" stroke="#176B50" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />

        {pts.map((p) => (
          <g key={p.week}>
            <circle cx={p.x} cy={p.y} r="5" fill="#FFFFFF" stroke="#176B50" strokeWidth="2.5" />
            <text x={p.x} y={p.y - 11} textAnchor="middle" fontSize="11" fontWeight="700" fill="#263B35">
              {p.score}%
            </text>
            <text x={p.x} y={height - 6} textAnchor="middle" fontSize="11.5" fontWeight="600" fill="#78847D">
              {p.week}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

function AssignmentDonutChart({ completed, pending, overdue, total }) {
  const safeTotal = Math.max(1, total);
  const radius = 58;
  const circ = 2 * Math.PI * radius;

  const compLen = (completed / safeTotal) * circ;
  const pendLen = (pending / safeTotal) * circ;
  const overLen = (overdue / safeTotal) * circ;
  const pct = total > 0 ? Math.round((completed / total) * 100) : 0;

  return (
    <div className="flex flex-col sm:flex-row items-center gap-6">
      <div className="relative w-[156px] h-[156px] shrink-0">
        <svg viewBox="0 0 156 156" className="w-full h-full -rotate-90" role="img" aria-label="Assignment submission status donut chart">
          <circle cx="78" cy="78" r={radius} fill="none" stroke="#E6EBE6" strokeWidth="18" />
          <circle
            cx="78"
            cy="78"
            r={radius}
            fill="none"
            stroke="#176B50"
            strokeWidth="18"
            strokeDasharray={`${compLen} ${circ}`}
            strokeDashoffset={0}
          />
          <circle
            cx="78"
            cy="78"
            r={radius}
            fill="none"
            stroke="#F4B860"
            strokeWidth="18"
            strokeDasharray={`${pendLen} ${circ}`}
            strokeDashoffset={-compLen}
          />
          <circle
            cx="78"
            cy="78"
            r={radius}
            fill="none"
            stroke="#D9534F"
            strokeWidth="18"
            strokeDasharray={`${overLen} ${circ}`}
            strokeDashoffset={-(compLen + pendLen)}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-[24px] font-extrabold text-text-primary tabular-nums">{pct}%</span>
          <span className="text-[11px] font-semibold text-text-secondary">Completed</span>
        </div>
      </div>

      <div className="flex-1 w-full space-y-2.5 text-[13.5px]">
        {[
          { label: 'Completed', value: completed, color: '#176B50', bg: '#DDF2E7' },
          { label: 'Pending', value: pending, color: '#9A6300', bg: '#FFEEDC', dot: '#F4B860' },
          { label: 'Overdue', value: overdue, color: '#A12A26', bg: '#FDECEC', dot: '#D9534F' },
        ].map((row) => (
          <div key={row.label} className="flex items-center justify-between gap-3 px-3 py-2 rounded-[10px] bg-background border border-border/70">
            <span className="inline-flex items-center gap-2 font-semibold text-text-primary">
              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: row.dot || row.color }} />
              {row.label}
            </span>
            <span className="font-extrabold tabular-nums px-2 py-0.5 rounded-full text-[12px]" style={{ backgroundColor: row.bg, color: row.color }}>
              {row.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function EducatorOverviewPage({ educator, overview, onOpenStudent, onOpenAssignments }) {
  const [insights, setInsights] = useState(null);

  const formattedDate = new Date().toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const stats = [
    {
      label: 'Total Students',
      value: String(overview.totalStudents),
      hint: `Across ${overview.assignedClasses.length} classes`,
      icon: Users,
      bg: '#DDF2E7',
      color: '#176B50',
    },
    {
      label: 'Average Performance',
      value: `${overview.averagePerformance}%`,
      hint: '6-week steady trend',
      icon: TrendingUp,
      bg: '#E8F1FF',
      color: '#1E4E8C',
    },
    {
      label: 'Assignment Completion',
      value: `${overview.assignmentCompletionPct}%`,
      hint: `${overview.submissions.completed} / ${overview.submissions.total} submitted`,
      icon: ClipboardCheck,
      bg: '#F2EAFE',
      color: '#5B3A8C',
    },
    {
      label: 'Avg Learning Time',
      value: `${overview.averageLearningMinutes}m/day`,
      hint: 'Per active student',
      icon: Clock,
      bg: '#FFEEDC',
      color: '#9A6300',
    },
  ];

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Welcome Banner + Contextual AI Action */}
      <section className="unnati-card p-5 sm:p-6 bg-gradient-to-br from-white via-white to-light-green/35 border-primary/15 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <p className="text-[12.5px] font-bold text-primary">{formattedDate}</p>
          <h2 className="text-[24px] sm:text-[28px] font-extrabold text-text-primary mt-0.5 leading-tight">
            {getGreeting()}, {educator.firstName}!
          </h2>
          <p className="text-[14px] text-text-secondary mt-1">
            Here’s how your students are progressing across {overview.assignedClasses.map((c) => c.name).join(', ')}.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setInsights(generateClassInsights(overview))}
          className="unnati-btn-primary h-11 px-5 text-[14px] shrink-0 whitespace-nowrap"
        >
          <Sparkles className="w-4 h-4" />
          <span>Generate Class Insights</span>
        </button>
      </section>

      {/* Contextual AI Insights Panel (only visible when requested) */}
      {insights && (
        <section className="unnati-card p-5 border-primary/30 bg-light-green/35 space-y-2.5 animate-fade-up">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2 text-primary font-bold text-[15px]">
              <Sparkles className="w-4 h-4" />
              <span>{insights.title}</span>
              <span className="text-[10.5px] font-bold px-2 py-0.5 rounded-full bg-white text-primary border border-primary/20">
                Simulated AI Insight
              </span>
            </div>
            <button
              type="button"
              onClick={() => setInsights(null)}
              aria-label="Close insights"
              className="p-1 rounded-lg text-text-secondary hover:bg-white/70"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <p className="text-[14px] text-text-primary font-medium leading-relaxed">{insights.summary}</p>
          <ul className="list-disc pl-5 space-y-1 text-[13.5px] text-text-secondary">
            {insights.bullets.map((b, idx) => (
              <li key={idx}>{b}</li>
            ))}
          </ul>
        </section>
      )}

      {/* 4 Derived Summary Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((st) => {
          const Icon = st.icon;
          return (
            <div key={st.label} className="unnati-card p-4 sm:p-5 flex items-center gap-3.5 min-w-0">
              <div
                className="w-11 h-11 rounded-[12px] flex items-center justify-center shrink-0"
                style={{ backgroundColor: st.bg, color: st.color }}
              >
                <Icon className="w-5 h-5" strokeWidth={2} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[12px] font-medium text-text-secondary truncate">{st.label}</p>
                <p className="text-[20px] sm:text-[22px] font-extrabold text-text-primary leading-tight tabular-nums truncate">
                  {st.value}
                </p>
                <p className="text-[11px] font-semibold text-primary mt-0.5 truncate">{st.hint}</p>
              </div>
            </div>
          );
        })}
      </section>

      {/* Performance Line Chart + Assignment Overview Donut */}
      <section className="grid lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 unnati-card p-5 sm:p-6">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-[18px] font-bold text-text-primary">Student Performance</h3>
              <p className="text-[12.5px] text-text-secondary">Average mastery over the last 6 weeks</p>
            </div>
            <span className="text-[12px] font-bold px-2.5 py-1 rounded-full bg-light-green text-primary">
              +9% growth
            </span>
          </div>
          <PerformanceLineChart data={overview.performanceTrend} />
        </div>

        <div className="lg:col-span-5 unnati-card p-5 sm:p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-[18px] font-bold text-text-primary">Assignment Overview</h3>
              <p className="text-[12.5px] text-text-secondary">Across all published assignments</p>
            </div>
            <button
              type="button"
              onClick={onOpenAssignments}
              className="text-[12.5px] font-semibold text-primary hover:underline inline-flex items-center gap-0.5"
            >
              View all <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <AssignmentDonutChart
            completed={overview.submissions.completed}
            pending={overview.submissions.pending}
            overdue={overview.submissions.overdue}
            total={overview.submissions.total}
          />
        </div>
      </section>

      {/* Students Needing Attention + Recent Activity */}
      <section className="grid lg:grid-cols-12 gap-5">
        <div className="lg:col-span-6 unnati-card p-5 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-[18px] font-bold text-text-primary inline-flex items-center gap-2">
              <HeartHandshake className="w-5 h-5 text-amber-dark" />
              <span>Students Needing Attention</span>
            </h3>
            <span className="text-[12px] font-bold px-2.5 py-0.5 rounded-full bg-amber-soft text-amber-dark tabular-nums">
              {overview.attentionList.length}
            </span>
          </div>

          {overview.attentionList.length === 0 ? (
            <p className="text-[13.5px] text-text-secondary py-6 text-center">
              Everyone is keeping pace nicely right now!
            </p>
          ) : (
            <div className="space-y-2.5">
              {overview.attentionList.map((stu) => (
                <div
                  key={stu.studentId}
                  className="p-3.5 rounded-[12px] bg-background border border-border flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-full bg-amber-soft text-amber-dark text-[12px] font-bold flex items-center justify-center shrink-0">
                      {stu.initials}
                    </div>
                    <div className="min-w-0">
                      <p className="text-[14px] font-bold text-text-primary truncate">
                        {stu.name}{' '}
                        <span className="text-[12px] font-semibold text-text-secondary">• {stu.className}</span>
                      </p>
                      <p className="text-[12px] text-text-secondary truncate">{stu.reason}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenStudent(stu.studentId)}
                    className="unnati-btn-secondary h-8 px-3 text-[12px] shrink-0 whitespace-nowrap w-full sm:w-auto"
                  >
                    View Profile
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-6 unnati-card p-5 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-[18px] font-bold text-text-primary">Recent Activity</h3>
            <span className="text-[12px] font-semibold text-text-secondary">Latest updates</span>
          </div>
          <div className="space-y-3.5">
            {overview.recentActivity.map((ev) => (
              <div key={ev.id} className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-light-green text-primary text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                  {ev.initials}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="text-[13.5px] text-text-primary leading-snug">
                      <span className="font-bold">{ev.studentName}</span>{' '}
                      <span className="text-text-secondary">{ev.action}</span>
                    </p>
                    <span className="text-[11px] text-text-secondary shrink-0">{ev.timeLabel}</span>
                  </div>
                  <p className="text-[11.5px] font-semibold text-primary mt-0.5">
                    {ev.className} • {ev.subject}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
