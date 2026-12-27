import React, { useMemo, useState } from 'react';
import {
  Search,
  Plus,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  AlertCircle,
  ClipboardList,
  Sparkles,
  Trash2,
  X,
  FileText,
} from 'lucide-react';
import { OFFICIAL_CATALOGUE, CATALOGUE_BOARDS } from '../../data/catalogue';
import {
  getAssignmentSummary,
  getSubmissionStatus,
  generateAssignmentQuestions,
  getTodayIso,
} from '../../services/educatorStore';

const STATUS_BADGE = {
  Completed: { bg: '#DDF2E7', color: '#176B50' },
  Active: { bg: '#E8F1FF', color: '#1E4E8C' },
  Pending: { bg: '#FFEEDC', color: '#9A6300' },
  Overdue: { bg: '#FDECEC', color: '#A12A26' },
  Draft: { bg: '#F0F2F0', color: '#55615B' },
};

function AIGenerateModal({ subject, chapterTitle, defaultType, onClose, onAddQuestions }) {
  const [difficulty, setDifficulty] = useState('Medium');
  const [count, setCount] = useState(4);
  const [qType, setQType] = useState(defaultType || 'Practice Questions');
  const [generated, setGenerated] = useState([]);
  const [customText, setCustomText] = useState('');

  const handleGenerate = () => {
    const qs = generateAssignmentQuestions({
      chapterTitle: chapterTitle || 'Selected Chapter',
      subject,
      difficulty,
      count,
      questionType: qType,
    });
    setGenerated(qs);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-text-primary/40 backdrop-blur-[2px]" onClick={onClose} />
      <div className="relative z-10 w-full max-w-2xl bg-surface border border-border rounded-[20px] shadow-elevated p-5 sm:p-6 max-h-[88vh] flex flex-col gap-4 animate-fade-up">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-[18px] font-bold text-text-primary flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-primary" />
              <span>Generate Questions with AI</span>
            </h3>
            <p className="text-[12.5px] text-text-secondary mt-0.5">
              Chapter: {chapterTitle || 'Not selected'} • {subject} (Simulated preview)
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-lg text-text-secondary hover:bg-background"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-[12px] font-bold text-text-secondary mb-1">Difficulty</label>
            <select className="unnati-input h-10" value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
              <option>Easy</option>
              <option>Medium</option>
              <option>Hard</option>
            </select>
          </div>
          <div>
            <label className="block text-[12px] font-bold text-text-secondary mb-1">Questions</label>
            <input
              type="number"
              min={1}
              max={8}
              value={count}
              onChange={(e) => setCount(Math.max(1, Math.min(8, Number(e.target.value) || 4)))}
              className="unnati-input h-10"
            />
          </div>
          <div>
            <label className="block text-[12px] font-bold text-text-secondary mb-1">Type</label>
            <select className="unnati-input h-10" value={qType} onChange={(e) => setQType(e.target.value)}>
              <option>Quiz</option>
              <option>Practice Questions</option>
              <option>Written Assignment</option>
            </select>
          </div>
        </div>

        <button type="button" onClick={handleGenerate} className="unnati-btn-primary h-10 self-start px-5 text-[13.5px]">
          <Sparkles className="w-4 h-4" />
          <span>Generate Questions</span>
        </button>

        <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
          {generated.map((q, idx) => (
            <div key={q.id} className="flex items-start gap-2 p-2.5 rounded-[12px] bg-background border border-border">
              <span className="text-[12px] font-bold text-primary pt-2 w-6 shrink-0">{idx + 1}.</span>
              <textarea
                rows={2}
                value={q.text}
                onChange={(e) =>
                  setGenerated((prev) =>
                    prev.map((item) => (item.id === q.id ? { ...item, text: e.target.value } : item))
                  )
                }
                className="flex-1 rounded-[10px] border border-border bg-white p-2 text-[13px] focus:outline-none focus:border-primary"
              />
              <button
                type="button"
                onClick={() => setGenerated((prev) => prev.filter((item) => item.id !== q.id))}
                aria-label="Remove question"
                className="p-2 rounded-lg text-text-secondary hover:bg-red-50 hover:text-red-700"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}

          {/* Add custom question inside modal */}
          <div className="flex items-center gap-2 pt-2">
            <input
              type="text"
              value={customText}
              onChange={(e) => setCustomText(e.target.value)}
              placeholder="Add another custom question..."
              className="unnati-input h-10 flex-1 text-[13px]"
            />
            <button
              type="button"
              onClick={() => {
                if (!customText.trim()) return;
                setGenerated((prev) => [...prev, { id: `custom-${Date.now()}`, text: customText.trim() }]);
                setCustomText('');
              }}
              className="unnati-btn-secondary h-10 px-3.5 text-[12.5px]"
            >
              <Plus className="w-4 h-4" /> Add
            </button>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 pt-3 border-t border-border">
          <button type="button" onClick={onClose} className="unnati-btn-secondary h-10 px-4 text-[13px]">
            Cancel
          </button>
          <button
            type="button"
            disabled={generated.length === 0}
            onClick={() => {
              onAddQuestions(generated);
              onClose();
            }}
            className="unnati-btn-primary h-10 px-5 text-[13px] disabled:opacity-40"
          >
            <span>{`Use ${generated.length} Question${generated.length === 1 ? '' : 's'}`}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

function AssignmentDetailsView({ assignment, classes, students, onBack, onOpenStudent }) {
  const cls = classes.find((c) => c.id === assignment.classId);
  const sum = getAssignmentSummary(assignment);

  return (
    <div className="space-y-6 animate-fade-up">
      <button type="button" onClick={onBack} className="unnati-btn-secondary h-10 px-4 text-[13.5px]">
        <ArrowLeft className="w-4 h-4" />
        <span>Back to All Assignments</span>
      </button>

      <div className="unnati-card p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 flex-wrap mb-1.5">
              <span
                className="text-[11.5px] font-bold px-2.5 py-0.5 rounded-full"
                style={STATUS_BADGE[sum.status] || STATUS_BADGE.Active}
              >
                {sum.status}
              </span>
              <span className="text-[12px] font-bold text-primary">
                {assignment.subject} • {assignment.type}
              </span>
            </div>
            <h2 className="text-[22px] sm:text-[25px] font-extrabold text-text-primary">
              {assignment.title}
            </h2>
            <p className="text-[14px] text-text-secondary mt-1 max-w-3xl">{assignment.description}</p>
          </div>
          <div className="text-right shrink-0">
            <p className="text-[11px] font-bold uppercase text-text-secondary">Max Marks</p>
            <p className="text-[22px] font-extrabold text-primary tabular-nums">{assignment.maxMarks}</p>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-3 border-t border-border text-[13px]">
          <div>
            <span className="text-text-secondary font-medium">Class</span>
            <p className="font-bold text-text-primary">{cls?.name || assignment.classId}</p>
          </div>
          <div>
            <span className="text-text-secondary font-medium">Chapter</span>
            <p className="font-bold text-text-primary">{assignment.chapterTitle}</p>
          </div>
          <div>
            <span className="text-text-secondary font-medium">Assigned Date</span>
            <p className="font-bold text-text-primary tabular-nums">{assignment.assignedDate}</p>
          </div>
          <div>
            <span className="text-text-secondary font-medium">Due Date</span>
            <p className="font-bold text-text-primary tabular-nums">{assignment.dueDate}</p>
          </div>
        </div>
      </div>

      {/* Submission stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Total Students', value: sum.total, bg: '#F7F8F4', color: '#263B35' },
          { label: 'Completed', value: sum.completed, bg: '#DDF2E7', color: '#176B50' },
          { label: 'Pending', value: sum.pending, bg: '#FFEEDC', color: '#9A6300' },
          { label: 'Overdue', value: sum.overdue, bg: '#FDECEC', color: '#A12A26' },
        ].map((st) => (
          <div key={st.label} className="unnati-card p-4" style={{ backgroundColor: st.bg }}>
            <p className="text-[12px] font-semibold" style={{ color: st.color }}>{st.label}</p>
            <p className="text-[24px] font-extrabold tabular-nums mt-0.5" style={{ color: st.color }}>{st.value}</p>
          </div>
        ))}
      </div>

      {assignment.questions?.length > 0 && (
        <div className="unnati-card p-5 space-y-2.5">
          <h3 className="text-[16px] font-bold text-text-primary inline-flex items-center gap-2">
            <FileText className="w-4 h-4 text-primary" /> Questions ({assignment.questions.length})
          </h3>
          <ol className="list-decimal pl-5 space-y-1.5 text-[13.5px] text-text-primary">
            {assignment.questions.map((q) => (
              <li key={q.id}>{q.text}</li>
            ))}
          </ol>
        </div>
      )}

      {/* Student-wise submission table */}
      <div className="unnati-card overflow-hidden">
        <div className="px-5 py-3.5 border-b border-border">
          <h3 className="text-[16px] font-bold text-text-primary">Student Submissions</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[600px]">
            <thead className="bg-background text-[11.5px] font-bold text-text-secondary uppercase tracking-wider">
              <tr>
                <th className="px-5 py-3">Student</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Submitted Date</th>
                <th className="px-4 py-3">Score</th>
                <th className="px-5 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border text-[13.5px]">
              {(assignment.submissions || []).map((sub) => {
                const stu = students.find((s) => s.id === sub.studentId);
                const status = getSubmissionStatus(sub, assignment.dueDate, assignment.isDraft);
                return (
                  <tr key={sub.studentId} className="hover:bg-background/50">
                    <td className="px-5 py-3 font-semibold text-text-primary">
                      {stu?.name || sub.studentId}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className="text-[11.5px] font-bold px-2.5 py-0.5 rounded-full"
                        style={STATUS_BADGE[status] || STATUS_BADGE.Pending}
                      >
                        {status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-text-secondary tabular-nums">{sub.submittedAt || '—'}</td>
                    <td className="px-4 py-3 font-bold tabular-nums text-text-primary">
                      {sub.score !== null && sub.score !== undefined ? `${sub.score}/${assignment.maxMarks}` : '—'}
                    </td>
                    <td className="px-5 py-3 text-right">
                      {stu && (
                        <button
                          type="button"
                          onClick={() => onOpenStudent(stu.id)}
                          className="unnati-btn-secondary h-8 px-3 text-[12px]"
                        >
                          View Profile
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export function EducatorAssignmentsPage({
  classes,
  students,
  assignments,
  selectedAssignmentId,
  onOpenAssignment,
  onBackToList,
  onCreateAssignment,
  onOpenStudent,
}) {
  const [tab, setTab] = useState('list'); // 'list' | 'create'
  const [search, setSearch] = useState('');
  const [classFilter, setClassFilter] = useState('All');
  const [subjectFilter, setSubjectFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [toast, setToast] = useState('');

  // Create Assignment Form State (5 steps)
  const [step, setStep] = useState(1);
  const [formError, setFormError] = useState('');
  const [aiModalOpen, setAiModalOpen] = useState(false);

  const defaultDue = () => {
    const d = new Date();
    d.setDate(d.getDate() + 7);
    return d.toISOString().slice(0, 10);
  };

  const [form, setForm] = useState({
    title: '',
    description: '',
    classId: classes[0]?.id || 'cls-8a',
    assignAll: true,
    selectedStudentIds: [],
    boardId: 'maharashtra',
    standard: 'Class 8',
    medium: 'English',
    subject: 'Science',
    bookId: 'sci-8',
    chapterId: 'ch-3',
    type: 'Practice Questions',
    maxMarks: 20,
    dueDate: defaultDue(),
    questions: [],
  });

  const activeAssignment = selectedAssignmentId
    ? assignments.find((a) => a.id === selectedAssignmentId)
    : null;

  const validBooks = useMemo(() => {
    return OFFICIAL_CATALOGUE.filter(
      (b) =>
        b.boardId === form.boardId &&
        b.standard === form.standard &&
        b.medium === form.medium &&
        b.subject === form.subject
    );
  }, [form.boardId, form.standard, form.medium, form.subject]);

  const activeBook =
    validBooks.find((b) => b.id === form.bookId) || validBooks[0] || OFFICIAL_CATALOGUE[0];

  const availableChapters = activeBook?.chapters || [];
  const activeChapter =
    availableChapters.find((c) => c.id === form.chapterId) || availableChapters[0] || null;

  const classStudents = students.filter((s) => s.classId === form.classId);
  const targetStudentIds = form.assignAll
    ? classStudents.map((s) => s.id)
    : form.selectedStudentIds.filter((id) => classStudents.some((s) => s.id === id));

  if (activeAssignment) {
    return (
      <AssignmentDetailsView
        assignment={activeAssignment}
        classes={classes}
        students={students}
        onBack={onBackToList}
        onOpenStudent={onOpenStudent}
      />
    );
  }

  // Overall derived stats
  let totalCompleted = 0;
  let totalPending = 0;
  let totalOverdue = 0;
  for (const a of assignments) {
    if (a.isDraft) continue;
    const s = getAssignmentSummary(a);
    totalCompleted += s.completed;
    totalPending += s.pending;
    totalOverdue += s.overdue;
  }

  const filteredAssignments = assignments.filter((a) => {
    const sum = getAssignmentSummary(a);
    const q = search.trim().toLowerCase();
    const matchSearch = !q || a.title.toLowerCase().includes(q) || (a.chapterTitle || '').toLowerCase().includes(q);
    const matchClass = classFilter === 'All' || a.classId === classFilter;
    const matchSubj = subjectFilter === 'All' || a.subject === subjectFilter;
    const matchStatus = statusFilter === 'All' || sum.status === statusFilter;
    return matchSearch && matchClass && matchSubj && matchStatus;
  });

  const handleSave = (isDraft) => {
    if (!form.title.trim()) {
      setFormError('Please enter an assignment title.');
      setStep(1);
      return;
    }
    if (targetStudentIds.length === 0) {
      setFormError('Please select at least one student.');
      setStep(2);
      return;
    }
    if (!form.dueDate) {
      setFormError('Please pick a due date.');
      setStep(4);
      return;
    }

    const boardObj = CATALOGUE_BOARDS.find((b) => b.id === form.boardId);
    const newAssignment = {
      id: `asg-${Date.now()}`,
      title: form.title.trim(),
      description: form.description.trim() || `Complete ${activeChapter?.title || form.subject} exercises.`,
      subject: form.subject,
      board: boardObj?.name || 'Maharashtra State Board',
      standard: form.standard,
      medium: form.medium,
      bookId: activeBook?.id || 'sci-8',
      chapterId: activeChapter?.id || null,
      chapterTitle: activeChapter
        ? `${activeChapter.number}. ${activeChapter.title}`
        : `${form.subject} — General`,
      classId: form.classId,
      assignedDate: getTodayIso(),
      dueDate: form.dueDate,
      maxMarks: Number(form.maxMarks) || 10,
      type: form.type,
      isDraft,
      questions: form.questions,
      submissions: targetStudentIds.map((studentId) => ({
        studentId,
        submitted: false,
        submittedAt: null,
        score: null,
      })),
    };

    onCreateAssignment(newAssignment);
    setFormError('');
    setForm({
      ...form,
      title: '',
      description: '',
      assignAll: true,
      selectedStudentIds: [],
      questions: [],
      dueDate: defaultDue(),
    });
    setStep(1);
    setTab('list');
    setToast(isDraft ? 'Saved as draft!' : `Assignment published to ${targetStudentIds.length} students!`);
    setTimeout(() => setToast(''), 3200);
  };

  const stepTitles = ['Basic Details', 'Class & Students', 'Textbook', 'Configuration', 'Preview'];

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Internal Tabs (Strictly within Assignments section) */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center gap-1 p-1 rounded-[12px] bg-surface border border-border">
          <button
            type="button"
            onClick={() => setTab('list')}
            className={`px-4 h-9 rounded-[9px] text-[13.5px] font-bold transition-colors ${
              tab === 'list'
                ? 'bg-primary text-white shadow-sm'
                : 'text-text-primary/75 hover:text-primary hover:bg-light-green/40'
            }`}
          >
            All Assignments
          </button>
          <button
            type="button"
            onClick={() => setTab('create')}
            className={`inline-flex items-center gap-1.5 px-4 h-9 rounded-[9px] text-[13.5px] font-bold transition-colors ${
              tab === 'create'
                ? 'bg-primary text-white shadow-sm'
                : 'text-text-primary/75 hover:text-primary hover:bg-light-green/40'
            }`}
          >
            <Plus className="w-4 h-4" />
            <span>Create Assignment</span>
          </button>
        </div>

        {toast && (
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-light-green text-primary text-[13px] font-bold animate-fade-up">
            <CheckCircle2 className="w-4 h-4" />
            {toast}
          </span>
        )}
      </div>

      {/* TAB A: ALL ASSIGNMENTS */}
      {tab === 'list' && (
        <div className="space-y-5">
          {/* 4 Summary Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Total Assignments', value: assignments.length, icon: ClipboardList, bg: '#E8F1FF', color: '#1E4E8C' },
              { label: 'Completed Submissions', value: totalCompleted, icon: CheckCircle2, bg: '#DDF2E7', color: '#176B50' },
              { label: 'Pending Submissions', value: totalPending, icon: Clock, bg: '#FFEEDC', color: '#9A6300' },
              { label: 'Overdue Submissions', value: totalOverdue, icon: AlertCircle, bg: '#FDECEC', color: '#A12A26' },
            ].map((st) => {
              const Icon = st.icon;
              return (
                <div key={st.label} className="unnati-card p-4 sm:p-5 flex items-center gap-3.5">
                  <div
                    className="w-11 h-11 rounded-[12px] flex items-center justify-center shrink-0"
                    style={{ backgroundColor: st.bg, color: st.color }}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[12px] font-medium text-text-secondary truncate">{st.label}</p>
                    <p className="text-[22px] font-extrabold text-text-primary tabular-nums">{st.value}</p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Search & Filters */}
          <div className="unnati-card p-4 flex flex-col md:flex-row md:items-center gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-text-secondary absolute left-3 top-3 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search assignment title or chapter..."
                className="unnati-input pl-9 h-10 text-[13.5px]"
              />
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <select className="unnati-input h-10 w-auto py-0 leading-10 text-[13px] font-semibold" value={classFilter} onChange={(e) => setClassFilter(e.target.value)}>
                <option value="All">All Classes</option>
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
              <select className="unnati-input h-10 w-auto py-0 leading-10 text-[13px] font-semibold" value={subjectFilter} onChange={(e) => setSubjectFilter(e.target.value)}>
                <option value="All">All Subjects</option>
                <option>Science</option>
                <option>Mathematics</option>
                <option>English</option>
              </select>
              <select className="unnati-input h-10 w-auto py-0 leading-10 text-[13px] font-semibold" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                <option value="All">All Status</option>
                <option>Active</option>
                <option>Completed</option>
                <option>Overdue</option>
                <option>Draft</option>
              </select>
            </div>
          </div>

          {/* Assignments Table */}
          <div className="unnati-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[880px]">
                <thead className="bg-background text-[11.5px] font-bold text-text-secondary uppercase tracking-wider">
                  <tr>
                    <th className="px-5 py-3">Assignment</th>
                    <th className="px-3 py-3">Subject</th>
                    <th className="px-3 py-3">Class</th>
                    <th className="px-3 py-3">Due</th>
                    <th className="px-3 py-3 text-center">Total</th>
                    <th className="px-3 py-3 text-center">Done</th>
                    <th className="px-3 py-3 text-center">Pending</th>
                    <th className="px-3 py-3 text-center">Overdue</th>
                    <th className="px-3 py-3">Status</th>
                    <th className="px-5 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border text-[13px]">
                  {filteredAssignments.map((a) => {
                    const cls = classes.find((c) => c.id === a.classId);
                    const sum = getAssignmentSummary(a);
                    return (
                      <tr
                        key={a.id}
                        onClick={() => onOpenAssignment(a.id)}
                        className="hover:bg-light-green/25 cursor-pointer transition-colors"
                      >
                        <td className="px-5 py-3.5">
                          <p className="font-bold text-text-primary">{a.title}</p>
                          <p className="text-[11.5px] text-text-secondary truncate max-w-[260px]">{a.chapterTitle}</p>
                        </td>
                        <td className="px-3 py-3.5 font-semibold text-text-secondary">{a.subject}</td>
                        <td className="px-3 py-3.5 font-semibold text-text-primary">{cls?.name || a.classId}</td>
                        <td className="px-3 py-3.5 text-text-secondary tabular-nums">{a.dueDate}</td>
                        <td className="px-3 py-3.5 text-center font-bold tabular-nums">{sum.total}</td>
                        <td className="px-3 py-3.5 text-center font-bold text-primary tabular-nums">{sum.completed}</td>
                        <td className="px-3 py-3.5 text-center font-bold text-amber-dark tabular-nums">{sum.pending}</td>
                        <td className="px-3 py-3.5 text-center font-bold text-[#A12A26] tabular-nums">{sum.overdue}</td>
                        <td className="px-3 py-3.5">
                          <span
                            className="text-[11px] font-bold px-2.5 py-0.5 rounded-full whitespace-nowrap"
                            style={STATUS_BADGE[sum.status] || STATUS_BADGE.Active}
                          >
                            {sum.status}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onOpenAssignment(a.id);
                            }}
                            className="unnati-btn-secondary h-8 px-3 text-[12px]"
                          >
                            View
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB B: CREATE ASSIGNMENT (5-Step Wizard) */}
      {tab === 'create' && (
        <div className="unnati-card p-5 sm:p-8 max-w-3xl mx-auto space-y-6">
          {/* Step Indicator */}
          <div className="flex items-center justify-between gap-1">
            {stepTitles.map((label, idx) => {
              const num = idx + 1;
              const active = step === num;
              const done = step > num;
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => setStep(num)}
                  className="flex-1 flex flex-col items-center group"
                >
                  <div
                    className={`w-8 h-8 rounded-full text-[12px] font-bold flex items-center justify-center transition-colors ${
                      done
                        ? 'bg-primary text-white'
                        : active
                        ? 'bg-light-green text-primary ring-2 ring-primary'
                        : 'bg-background text-text-secondary border border-border'
                    }`}
                  >
                    {done ? <CheckCircle2 className="w-4 h-4" /> : num}
                  </div>
                  <span className={`text-[10.5px] mt-1 font-semibold hidden sm:inline ${active ? 'text-primary' : 'text-text-secondary'}`}>
                    {label}
                  </span>
                </button>
              );
            })}
          </div>

          {formError && (
            <div className="p-3 rounded-[12px] bg-red-50 border border-red-200 text-red-700 text-[13px] font-semibold">
              {formError}
            </div>
          )}

          {/* Step 1: Basic Details */}
          {step === 1 && (
            <div className="space-y-4">
              <h3 className="text-[20px] font-bold text-text-primary">Basic Details</h3>
              <div>
                <label className="block text-[13px] font-semibold mb-1.5">Assignment Title *</label>
                <input
                  className="unnati-input"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g. Force & Pressure Revision Quiz"
                />
              </div>
              <div>
                <label className="block text-[13px] font-semibold mb-1.5">Description / Instructions</label>
                <textarea
                  rows={3}
                  className="w-full rounded-[12px] border border-border bg-surface p-3.5 text-[14px] focus:outline-none focus:border-primary"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Write clear instructions for students..."
                />
              </div>
            </div>
          )}

          {/* Step 2: Select Class & Students */}
          {step === 2 && (
            <div className="space-y-4">
              <h3 className="text-[20px] font-bold text-text-primary">Select Class & Students</h3>
              <select
                className="unnati-input font-bold"
                value={form.classId}
                onChange={(e) =>
                  setForm({ ...form, classId: e.target.value, selectedStudentIds: [], assignAll: true })
                }
              >
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>{c.name} ({c.studentIds.length} students)</option>
                ))}
              </select>

              <div className="flex items-center gap-4 text-[13.5px] font-semibold">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    checked={form.assignAll}
                    onChange={() => setForm({ ...form, assignAll: true })}
                    className="text-primary focus:ring-primary/20"
                  />
                  <span>Entire class ({classStudents.length})</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    checked={!form.assignAll}
                    onChange={() => setForm({ ...form, assignAll: false })}
                    className="text-primary focus:ring-primary/20"
                  />
                  <span>Select individual students</span>
                </label>
              </div>

              {!form.assignAll && (
                <div className="grid sm:grid-cols-2 gap-2">
                  {classStudents.map((stu) => {
                    const checked = form.selectedStudentIds.includes(stu.id);
                    return (
                      <label
                        key={stu.id}
                        className={`p-3 rounded-[12px] border flex items-center gap-2.5 cursor-pointer text-[13.5px] font-semibold ${
                          checked ? 'border-primary bg-light-green/50' : 'border-border bg-background'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() =>
                            setForm((prev) => ({
                              ...prev,
                              selectedStudentIds: checked
                                ? prev.selectedStudentIds.filter((id) => id !== stu.id)
                                : [...prev.selectedStudentIds, stu.id],
                            }))
                          }
                          className="rounded text-primary focus:ring-primary/20"
                        />
                        <span>{stu.name}</span>
                        <span className="ml-auto text-[11px] text-text-secondary">{stu.rollNo}</span>
                      </label>
                    );
                  })}
                </div>
              )}

              <p className="text-[13px] font-bold text-primary">
                Selected students: {targetStudentIds.length}
              </p>
            </div>
          )}

          {/* Step 3: Select Textbook Content (Reuses OFFICIAL_CATALOGUE) */}
          {step === 3 && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-[20px] font-bold text-text-primary">Textbook Content</h3>
                <button
                  type="button"
                  onClick={() => setAiModalOpen(true)}
                  className="unnati-btn-secondary h-9 px-3.5 text-[12.5px]"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Generate with AI</span>
                </button>
              </div>
              <div className="grid sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-[12.5px] font-semibold mb-1">Board</label>
                  <select className="unnati-input" value={form.boardId} onChange={(e) => setForm({ ...form, boardId: e.target.value })}>
                    {CATALOGUE_BOARDS.map((b) => (
                      <option key={b.id} value={b.id}>{b.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[12.5px] font-semibold mb-1">Class</label>
                  <select className="unnati-input" value={form.standard} onChange={(e) => setForm({ ...form, standard: e.target.value })}>
                    <option>Class 8</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[12.5px] font-semibold mb-1">Medium</label>
                  <select className="unnati-input" value={form.medium} onChange={(e) => setForm({ ...form, medium: e.target.value })}>
                    <option>English</option>
                    <option>Marathi</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[12.5px] font-semibold mb-1">Subject</label>
                  <select className="unnati-input" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })}>
                    <option>Science</option>
                    <option>Mathematics</option>
                    <option>English</option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[12.5px] font-semibold mb-1">Textbook</label>
                  <select
                    className="unnati-input"
                    value={activeBook?.id || ''}
                    onChange={(e) => setForm({ ...form, bookId: e.target.value })}
                  >
                    {(validBooks.length > 0 ? validBooks : [activeBook]).map((b) => (
                      <option key={b.id} value={b.id}>{b.title} ({b.board})</option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[12.5px] font-semibold mb-1">Chapter</label>
                  {availableChapters.length > 0 ? (
                    <select
                      className="unnati-input"
                      value={activeChapter?.id || ''}
                      onChange={(e) => setForm({ ...form, chapterId: e.target.value })}
                    >
                      {availableChapters.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.number}. {c.title} (Pages {c.printedStart}–{c.printedEnd})
                        </option>
                      ))}
                    </select>
                  ) : (
                    <p className="text-[12.5px] text-text-secondary p-3 rounded-[10px] bg-background border border-border">
                      Detailed chapters aren’t loaded for this textbook yet — assignment will link to the full book.
                    </p>
                  )}
                </div>
              </div>

              {form.questions.length > 0 && (
                <div className="p-4 rounded-[12px] bg-light-green/40 border border-primary/20 space-y-2">
                  <p className="text-[12.5px] font-bold text-primary">
                    {form.questions.length} AI-assisted question(s) attached
                  </p>
                  <ul className="list-disc pl-5 text-[12.5px] text-text-primary space-y-1">
                    {form.questions.map((q) => (
                      <li key={q.id}>{q.text}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* Step 4: Configuration */}
          {step === 4 && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-[20px] font-bold text-text-primary">Configuration</h3>
                <button
                  type="button"
                  onClick={() => setAiModalOpen(true)}
                  className="unnati-btn-secondary h-9 px-3.5 text-[12.5px]"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Generate with AI</span>
                </button>
              </div>
              <div className="grid sm:grid-cols-3 gap-3.5">
                <div>
                  <label className="block text-[12.5px] font-semibold mb-1">Assignment Type</label>
                  <select className="unnati-input" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                    <option>Quiz</option>
                    <option>Practice Questions</option>
                    <option>Written Assignment</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[12.5px] font-semibold mb-1">Max Marks</label>
                  <input
                    type="number"
                    min={1}
                    max={100}
                    className="unnati-input"
                    value={form.maxMarks}
                    onChange={(e) => setForm({ ...form, maxMarks: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-[12.5px] font-semibold mb-1">Due Date *</label>
                  <input
                    type="date"
                    className="unnati-input"
                    value={form.dueDate}
                    onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Step 5: Preview & Publish */}
          {step === 5 && (
            <div className="space-y-4">
              <h3 className="text-[20px] font-bold text-text-primary">Preview & Publish</h3>
              <div className="p-5 rounded-[14px] bg-background border border-border space-y-2.5 text-[14px]">
                <p><span className="text-text-secondary font-medium">Title:</span> <strong>{form.title || '—'}</strong></p>
                <p><span className="text-text-secondary font-medium">Class:</span> <strong>{classes.find((c) => c.id === form.classId)?.name}</strong> ({targetStudentIds.length} students)</p>
                <p><span className="text-text-secondary font-medium">Subject & Chapter:</span> <strong>{form.subject}</strong> • {activeChapter ? `${activeChapter.number}. ${activeChapter.title}` : activeBook?.title}</p>
                <p><span className="text-text-secondary font-medium">Type & Marks:</span> <strong>{form.type}</strong> • {form.maxMarks} marks</p>
                <p><span className="text-text-secondary font-medium">Due Date:</span> <strong>{form.dueDate}</strong></p>
                {form.questions.length > 0 && (
                  <p><span className="text-text-secondary font-medium">Attached Questions:</span> <strong>{form.questions.length}</strong></p>
                )}
              </div>
            </div>
          )}

          {/* Step Navigation */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-border">
            <button
              type="button"
              disabled={step === 1}
              onClick={() => setStep((s) => Math.max(1, s - 1))}
              className="unnati-btn-secondary h-10 px-4 text-[13.5px] disabled:opacity-40"
            >
              <ArrowLeft className="w-4 h-4" /> Back
            </button>

            <div className="flex items-center gap-2">
              {step === 5 ? (
                <>
                  <button type="button" onClick={() => handleSave(true)} className="unnati-btn-secondary h-10 px-4 text-[13.5px]">
                    Save as Draft
                  </button>
                  <button type="button" onClick={() => handleSave(false)} className="unnati-btn-primary h-10 px-5 text-[13.5px]">
                    <CheckCircle2 className="w-4 h-4" /> Publish Assignment
                  </button>
                </>
              ) : (
                <button type="button" onClick={() => setStep((s) => Math.min(5, s + 1))} className="unnati-btn-primary h-10 px-5 text-[13.5px]">
                  <span>Next</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {aiModalOpen && (
        <AIGenerateModal
          subject={form.subject}
          chapterTitle={activeChapter ? `${activeChapter.number}. ${activeChapter.title}` : activeBook?.title}
          defaultType={form.type}
          onClose={() => setAiModalOpen(false)}
          onAddQuestions={(qs) =>
            setForm((prev) => ({ ...prev, questions: [...prev.questions, ...qs] }))
          }
        />
      )}
    </div>
  );
}
