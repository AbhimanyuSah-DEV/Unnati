import React, { useMemo } from 'react';
import {
  Search,
  ArrowLeft,
  Sparkles,
  Calendar,
  Clock,
  CheckCircle2,
  TrendingUp,
  BookOpen,
} from 'lucide-react';
import { analyseStudentLearningGaps } from '../../services/educatorStore';

const STATUS_STYLE = {
  Completed: { bg: '#DDF2E7', color: '#176B50' },
  Pending: { bg: '#FFEEDC', color: '#9A6300' },
  Overdue: { bg: '#FDECEC', color: '#A12A26' },
};

function StudentProfileView({ student, onBack }) {
  const [analysis, setAnalysis] = React.useState(null);
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const maxMin = Math.max(30, ...(student.weeklyMinutes || [30]));

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="unnati-btn-secondary h-10 px-4 text-[13.5px]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to My Class</span>
        </button>

        <button
          type="button"
          onClick={() => setAnalysis(analyseStudentLearningGaps(student))}
          className="unnati-btn-primary h-10 px-5 text-[13.5px]"
        >
          <Sparkles className="w-4 h-4" />
          <span>Analyse Learning Gaps</span>
        </button>
      </div>

      {/* A. Student Information Card */}
      <div className="unnati-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-primary text-white text-[22px] font-extrabold flex items-center justify-center shrink-0">
            {student.initials}
          </div>
          <div>
            <h2 className="text-[22px] font-bold text-text-primary">{student.name}</h2>
            <p className="text-[13.5px] text-text-secondary">
              {student.className} • ID: {student.rollNo} • Last active: {student.lastActiveDate}
            </p>
          </div>
        </div>
        <span className="inline-flex items-center px-3 py-1 rounded-full bg-light-green text-primary text-[12.5px] font-bold self-start sm:self-center">
          Division {student.division}
        </span>
      </div>

      {/* G. Contextual AI Learning Gap Analysis */}
      {analysis && (
        <div className="unnati-card p-5 border-primary/30 bg-light-green/35 space-y-2.5 animate-fade-up">
          <div className="flex items-center gap-2 text-primary font-bold text-[15px]">
            <Sparkles className="w-4 h-4" />
            <span>{analysis.title}</span>
            <span className="text-[10.5px] px-2 py-0.5 rounded-full bg-white border border-primary/20">
              Simulated AI Analysis
            </span>
          </div>
          <p className="text-[14px] text-text-primary font-medium">{analysis.summary}</p>
          <ul className="list-disc pl-5 space-y-1 text-[13.5px] text-text-secondary">
            {analysis.bullets.map((b, i) => (
              <li key={i}>{b}</li>
            ))}
          </ul>
        </div>
      )}

      {/* B. Learning Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3.5">
        {[
          { label: 'Performance', value: `${student.averagePerformance}%`, icon: TrendingUp },
          { label: 'Learning Progress', value: `${student.overallProgress}%`, icon: BookOpen },
          { label: 'Assignments', value: `${student.assignmentsCompleted}/${student.assignmentsTotal}`, icon: CheckCircle2 },
          { label: 'Active (7 days)', value: `${student.activeDaysLast7}/7 days`, icon: Calendar },
          { label: 'Avg Study Time', value: `${student.avgDailyMinutes}m/day`, icon: Clock },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.label} className="unnati-card p-4">
              <div className="flex items-center gap-2 text-text-secondary text-[12px] font-semibold">
                <Icon className="w-3.5 h-3.5 text-primary" />
                <span className="truncate">{item.label}</span>
              </div>
              <p className="mt-1.5 text-[20px] font-extrabold text-text-primary tabular-nums">
                {item.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* D. Weekly Activity + E. Subject-wise Performance */}
      <div className="grid lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 unnati-card p-5 sm:p-6">
          <h3 className="text-[17px] font-bold text-text-primary">Weekly Learning Activity</h3>
          <p className="text-[12.5px] text-text-secondary mt-0.5">Daily active minutes on UNNATI</p>
          <div className="mt-6 h-44 flex items-end justify-between gap-2.5">
            {days.map((day, idx) => {
              const mins = student.weeklyMinutes?.[idx] ?? 0;
              const pct = mins > 0 ? Math.max(8, Math.round((mins / maxMin) * 100)) : 2;
              return (
                <div key={day} className="flex-1 flex flex-col items-center justify-end gap-1.5 h-full">
                  <span className="text-[11px] font-bold text-text-secondary tabular-nums">{mins}m</span>
                  <div className="w-full max-w-[40px] h-full flex items-end">
                    <div
                      className={`w-full rounded-t-[8px] ${mins > 0 ? 'bg-primary' : 'bg-border/70'}`}
                      style={{ height: `${pct}%` }}
                    />
                  </div>
                  <span className="text-[11.5px] font-semibold text-text-primary">{day}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 unnati-card p-5 sm:p-6">
          <h3 className="text-[17px] font-bold text-text-primary">Subject-wise Performance</h3>
          <p className="text-[12.5px] text-text-secondary mt-0.5">Average quiz & assignment scores</p>
          <div className="mt-6 space-y-4">
            {[
              { subject: 'Mathematics', color: '#1E4E8C' },
              { subject: 'Science', color: '#176B50' },
              { subject: 'English', color: '#5B3A8C' },
            ].map((s) => {
              const val = student.subjectPerformance?.[s.subject] ?? 0;
              return (
                <div key={s.subject}>
                  <div className="flex items-center justify-between text-[13.5px] font-bold mb-1.5">
                    <span className="text-text-primary">{s.subject}</span>
                    <span style={{ color: s.color }} className="tabular-nums">{val}%</span>
                  </div>
                  <div className="h-2.5 rounded-full bg-background border border-border/60 overflow-hidden">
                    <div className="h-full rounded-full" style={{ width: `${val}%`, backgroundColor: s.color }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* C. Assignment History */}
      <div className="unnati-card overflow-hidden">
        <div className="px-5 py-4 border-b border-border">
          <h3 className="text-[17px] font-bold text-text-primary">Assignment History</h3>
        </div>
        {student.assignmentHistory.length === 0 ? (
          <p className="p-6 text-[13.5px] text-text-secondary text-center">No assignments recorded yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[640px]">
              <thead className="bg-background text-[12px] font-bold text-text-secondary uppercase tracking-wider">
                <tr>
                  <th className="px-5 py-3">Assignment</th>
                  <th className="px-4 py-3">Subject</th>
                  <th className="px-4 py-3">Assigned</th>
                  <th className="px-4 py-3">Due</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Score</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-[13.5px]">
                {student.assignmentHistory.map((row) => (
                  <tr key={row.assignmentId} className="hover:bg-background/50">
                    <td className="px-5 py-3.5 font-semibold text-text-primary">{row.title}</td>
                    <td className="px-4 py-3.5 text-text-secondary">{row.subject}</td>
                    <td className="px-4 py-3.5 text-text-secondary tabular-nums">{row.assignedDate}</td>
                    <td className="px-4 py-3.5 text-text-secondary tabular-nums">{row.dueDate}</td>
                    <td className="px-4 py-3.5">
                      <span
                        className="text-[11.5px] font-bold px-2.5 py-0.5 rounded-full"
                        style={STATUS_STYLE[row.status] || STATUS_STYLE.Pending}
                      >
                        {row.status}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right font-bold text-text-primary tabular-nums">
                      {row.score !== null && row.score !== undefined ? `${row.score}/${row.maxMarks}` : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* F. Chapter-wise Progress (from OFFICIAL_CATALOGUE) */}
      <div className="unnati-card p-5 sm:p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-[17px] font-bold text-text-primary">Chapter-wise Progress</h3>
            <p className="text-[12.5px] text-text-secondary">
              Mapped directly to verified Balbharati textbook chapters
            </p>
          </div>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {student.chapterProgress.map((ch) => (
            <div key={`${ch.subject}-${ch.chapterId}`} className="p-3.5 rounded-[12px] bg-background border border-border space-y-2">
              <div className="flex items-center justify-between gap-2 text-[11px] font-bold">
                <span className="text-primary">{ch.subject}</span>
                <span className="text-text-secondary tabular-nums">Quiz: {ch.quizScore > 0 ? `${ch.quizScore}%` : '—'}</span>
              </div>
              <p className="text-[13px] font-bold text-text-primary leading-snug">
                {ch.chapterNumber}. {ch.chapterTitle}
              </p>
              <div className="h-1.5 rounded-full bg-white overflow-hidden border border-border/60">
                <div className="h-full rounded-full bg-primary" style={{ width: `${ch.completionPct}%` }} />
              </div>
              <p className="text-[11px] font-semibold text-text-secondary tabular-nums">
                {ch.completionPct}% completed
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function EducatorMyClassPage({
  classes,
  students,
  selectedClassId,
  onSelectClass,
  searchQuery,
  onSearchChange,
  selectedStudentId,
  onOpenStudent,
  onBackToList,
}) {
  const activeStudent = useMemo(
    () => (selectedStudentId ? students.find((s) => s.id === selectedStudentId) : null),
    [selectedStudentId, students]
  );

  if (activeStudent) {
    return <StudentProfileView student={activeStudent} onBack={onBackToList} />;
  }

  const classStudents = students.filter((s) => s.classId === selectedClassId);
  const query = searchQuery.trim().toLowerCase();
  const filtered = classStudents.filter(
    (s) =>
      !query ||
      s.name.toLowerCase().includes(query) ||
      s.rollNo.toLowerCase().includes(query) ||
      s.id.toLowerCase().includes(query)
  );

  const avgProg =
    classStudents.length > 0
      ? Math.round(classStudents.reduce((sum, s) => sum + s.overallProgress, 0) / classStudents.length)
      : 0;
  const avgPerf =
    classStudents.length > 0
      ? Math.round(classStudents.reduce((sum, s) => sum + s.averagePerformance, 0) / classStudents.length)
      : 0;

  const activeClass = classes.find((c) => c.id === selectedClassId) || classes[0];

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Class Controls */}
      <div className="unnati-card p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div>
            <label htmlFor="educator-class-select" className="block text-[11px] font-bold uppercase tracking-wider text-text-secondary mb-1">
              Assigned Class
            </label>
            <select
              id="educator-class-select"
              value={selectedClassId}
              onChange={(e) => onSelectClass(e.target.value)}
              className="h-10 py-0 leading-10 px-3.5 rounded-[12px] border border-border bg-background text-[14px] font-bold text-text-primary focus:outline-none focus:border-primary"
            >
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.studentIds.length} students)
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-4 pl-0 md:pl-4 md:border-l border-border pt-2 md:pt-0">
            <div>
              <p className="text-[11px] font-bold uppercase text-text-secondary">Students</p>
              <p className="text-[18px] font-extrabold text-text-primary tabular-nums">{classStudents.length}</p>
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase text-text-secondary">Avg Progress</p>
              <p className="text-[18px] font-extrabold text-primary tabular-nums">{avgProg}%</p>
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase text-text-secondary">Avg Score</p>
              <p className="text-[18px] font-extrabold text-[#1E4E8C] tabular-nums">{avgPerf}%</p>
            </div>
          </div>
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-text-secondary absolute left-3 top-3 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search by student name or ID..."
            className="unnati-input pl-9 h-10 text-[13.5px]"
          />
        </div>
      </div>

      {/* Responsive Student Table */}
      <div className="unnati-card overflow-hidden">
        <div className="px-5 py-3.5 border-b border-border flex items-center justify-between">
          <h2 className="text-[16px] font-bold text-text-primary">
            {activeClass?.name} Roster ({filtered.length})
          </h2>
          <span className="text-[12px] text-text-secondary">{activeClass?.board}</span>
        </div>

        {filtered.length === 0 ? (
          <p className="p-8 text-center text-[14px] text-text-secondary">
            No students match “{searchQuery}”.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[760px]">
              <thead className="bg-background text-[11.5px] font-bold text-text-secondary uppercase tracking-wider">
                <tr>
                  <th className="px-5 py-3">Student</th>
                  <th className="px-4 py-3">Class</th>
                  <th className="px-4 py-3">Learning Progress</th>
                  <th className="px-4 py-3">Assignments</th>
                  <th className="px-4 py-3">Activity (7d)</th>
                  <th className="px-4 py-3">Last Active</th>
                  <th className="px-5 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-[13.5px]">
                {filtered.map((stu) => (
                  <tr
                    key={stu.id}
                    onClick={() => onOpenStudent(stu.id)}
                    className="hover:bg-light-green/25 cursor-pointer transition-colors"
                  >
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-light-green text-primary text-[12px] font-bold flex items-center justify-center shrink-0">
                          {stu.initials}
                        </div>
                        <div>
                          <p className="font-bold text-text-primary leading-tight">{stu.name}</p>
                          <p className="text-[11.5px] text-text-secondary">{stu.rollNo}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-text-secondary">{stu.className}</td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2.5 w-36">
                        <div className="flex-1 h-2 rounded-full bg-border overflow-hidden">
                          <div className="h-full rounded-full bg-primary" style={{ width: `${stu.overallProgress}%` }} />
                        </div>
                        <span className="text-[12.5px] font-bold text-primary tabular-nums w-9 text-right">
                          {stu.overallProgress}%
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 font-semibold tabular-nums">
                      <span className="text-text-primary">{stu.assignmentsCompleted}</span>
                      <span className="text-text-secondary"> / {stu.assignmentsTotal}</span>
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-text-primary tabular-nums">
                      {stu.activeDaysLast7} days
                    </td>
                    <td className="px-4 py-3.5 text-text-secondary tabular-nums">{stu.lastActiveDate}</td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenStudent(stu.id);
                        }}
                        className="unnati-btn-secondary h-8 px-3 text-[12px]"
                      >
                        View Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
