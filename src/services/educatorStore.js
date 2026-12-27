// Central Educator Store & Derived Analytics Service
// Every number displayed in the Educator Dashboard is derived strictly from central mock records.
// Safe localStorage persistence for newly created / drafted assignments.

import { DEFAULT_EDUCATOR } from '../data/mock/educators';
import { CLASSES } from '../data/mock/classes';
import { STUDENTS } from '../data/mock/students';
import { INITIAL_ASSIGNMENTS } from '../data/mock/assignments';
import { LEARNING_ACTIVITY, PERFORMANCE_TREND_WEEKS } from '../data/mock/learningActivity';

const ASSIGNMENTS_KEY = 'unnati_educator_assignments_v1';

export function loadEducatorAssignments() {
  try {
    const raw = localStorage.getItem(ASSIGNMENTS_KEY);
    if (!raw) return INITIAL_ASSIGNMENTS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_ASSIGNMENTS;
  } catch {
    return INITIAL_ASSIGNMENTS;
  }
}

export function saveEducatorAssignments(list) {
  try {
    localStorage.setItem(ASSIGNMENTS_KEY, JSON.stringify(list));
  } catch {
    // ignore storage errors
  }
}

export function getEducatorClasses(educator = DEFAULT_EDUCATOR) {
  return CLASSES.filter((c) => educator.assignedClassIds.includes(c.id));
}

export function getTodayIso() {
  return new Date().toISOString().slice(0, 10);
}

/**
 * Consistent submission status rules:
 *  - Completed: student has submitted
 *  - Overdue: published, not submitted, dueDate < today
 *  - Pending: published, not submitted, dueDate >= today
 */
export function getSubmissionStatus(submission, dueDate, isDraft = false) {
  if (isDraft) return 'Draft';
  if (submission?.submitted) return 'Completed';
  if (dueDate && dueDate < getTodayIso()) return 'Overdue';
  return 'Pending';
}

export function getAssignmentSummary(assignment) {
  const subs = assignment.submissions || [];
  let completed = 0;
  let pending = 0;
  let overdue = 0;

  if (!assignment.isDraft) {
    for (const s of subs) {
      const st = getSubmissionStatus(s, assignment.dueDate, assignment.isDraft);
      if (st === 'Completed') completed += 1;
      else if (st === 'Overdue') overdue += 1;
      else pending += 1;
    }
  }

  let status = 'Active';
  if (assignment.isDraft) status = 'Draft';
  else if (subs.length > 0 && completed === subs.length) status = 'Completed';
  else if (overdue > 0) status = 'Overdue';

  return {
    total: subs.length,
    completed,
    pending,
    overdue,
    completionPct: subs.length > 0 ? Math.round((completed / subs.length) * 100) : 0,
    status,
  };
}

export function getEnrichedStudents(assignments = []) {
  const published = assignments.filter((a) => !a.isDraft);

  return STUDENTS.map((stu) => {
    const cls = CLASSES.find((c) => c.id === stu.classId);
    const history = [];
    let completed = 0;
    let pending = 0;
    let overdue = 0;

    for (const a of published) {
      const sub = (a.submissions || []).find((s) => s.studentId === stu.id);
      if (!sub) continue;
      const status = getSubmissionStatus(sub, a.dueDate, a.isDraft);
      if (status === 'Completed') completed += 1;
      else if (status === 'Overdue') overdue += 1;
      else pending += 1;

      history.push({
        assignmentId: a.id,
        title: a.title,
        subject: a.subject,
        chapterTitle: a.chapterTitle,
        assignedDate: a.assignedDate,
        dueDate: a.dueDate,
        maxMarks: a.maxMarks,
        status,
        score: sub.score,
        submittedAt: sub.submittedAt,
      });
    }

    const totalAssignments = completed + pending + overdue;
    return {
      ...stu,
      className: cls?.name || stu.classId,
      division: cls?.division || '',
      assignmentsCompleted: completed,
      assignmentsPending: pending,
      assignmentsOverdue: overdue,
      assignmentsTotal: totalAssignments,
      assignmentHistory: history,
    };
  });
}

export function computeEducatorOverview(assignments = [], educator = DEFAULT_EDUCATOR) {
  const assignedClasses = getEducatorClasses(educator);
  const classIds = new Set(assignedClasses.map((c) => c.id));
  const students = getEnrichedStudents(assignments).filter((s) => classIds.has(s.classId));
  const publishedAssignments = assignments.filter((a) => !a.isDraft && classIds.has(a.classId));

  const totalStudents = students.length;
  const averagePerformance =
    totalStudents > 0
      ? Math.round(students.reduce((sum, s) => sum + s.averagePerformance, 0) / totalStudents)
      : 0;
  const averageLearningMinutes =
    totalStudents > 0
      ? Math.round(students.reduce((sum, s) => sum + s.avgDailyMinutes, 0) / totalStudents)
      : 0;

  let completedSubs = 0;
  let pendingSubs = 0;
  let overdueSubs = 0;
  for (const a of publishedAssignments) {
    const sum = getAssignmentSummary(a);
    completedSubs += sum.completed;
    pendingSubs += sum.pending;
    overdueSubs += sum.overdue;
  }
  const totalSubs = completedSubs + pendingSubs + overdueSubs;
  const assignmentCompletionPct = totalSubs > 0 ? Math.round((completedSubs / totalSubs) * 100) : 0;

  // 6-week performance trend anchored to real derived averagePerformance
  const performanceTrend = PERFORMANCE_TREND_WEEKS.map((w) => ({
    week: w.week,
    score: Math.max(40, Math.min(100, averagePerformance + w.delta)),
  }));

  // Students needing supportive attention (derived from real mock records)
  const attentionList = [];
  for (const stu of students) {
    const reasons = [];
    if (stu.assignmentsOverdue > 0) {
      reasons.push(`${stu.assignmentsOverdue} overdue assignment${stu.assignmentsOverdue > 1 ? 's' : ''}`);
    } else if (stu.assignmentsPending >= 2) {
      reasons.push(`${stu.assignmentsPending} pending assignments`);
    }
    if (stu.activeDaysLast7 <= 2) {
      reasons.push(`Active ${stu.activeDaysLast7} day${stu.activeDaysLast7 === 1 ? '' : 's'} this week`);
    }
    if (stu.averagePerformance < 62) {
      reasons.push(`Average score ${stu.averagePerformance}%`);
    }
    if (reasons.length > 0) {
      attentionList.push({
        studentId: stu.id,
        name: stu.name,
        initials: stu.initials,
        className: stu.className,
        reason: reasons.slice(0, 2).join(' • '),
      });
    }
  }

  const recentActivity = LEARNING_ACTIVITY.map((ev) => {
    const stu = students.find((s) => s.id === ev.studentId);
    if (!stu) return null;
    const timeLabel =
      ev.minutesAgo < 60
        ? `${ev.minutesAgo}m ago`
        : ev.minutesAgo < 1440
        ? `${Math.round(ev.minutesAgo / 60)}h ago`
        : 'Yesterday';
    return {
      id: ev.id,
      studentId: stu.id,
      studentName: stu.name,
      initials: stu.initials,
      className: stu.className,
      action: ev.action,
      subject: ev.subject,
      timeLabel,
    };
  }).filter(Boolean);

  return {
    assignedClasses,
    students,
    totalStudents,
    averagePerformance,
    averageLearningMinutes,
    assignmentCompletionPct,
    submissions: {
      total: totalSubs,
      completed: completedSubs,
      pending: pendingSubs,
      overdue: overdueSubs,
    },
    performanceTrend,
    attentionList,
    recentActivity,
  };
}

// --- Simulated Contextual AI Helpers (zero exposed secrets) ---

export function generateClassInsights(overview) {
  const { totalStudents, averagePerformance, assignmentCompletionPct, attentionList, submissions } =
    overview;
  const topHighlight =
    averagePerformance >= 75
      ? `Across ${totalStudents} students, overall mastery is steady at ${averagePerformance}%, showing positive momentum over the last 6 weeks.`
      : `Across ${totalStudents} students, overall mastery is ${averagePerformance}%. Focused revision sessions could lift scores over the next fortnight.`;

  const bullets = [
    `Submission health: ${assignmentCompletionPct}% of assigned work is completed (${submissions.completed} done, ${submissions.pending} pending, ${submissions.overdue} overdue).`,
    attentionList.length > 0
      ? `Support priority: Check in with ${attentionList
          .slice(0, 3)
          .map((s) => s.name)
          .join(', ')} with a short chapter recap or guided practice set.`
      : 'All students are currently keeping pace with weekly activity and deadlines.',
    'Recommended next step: Assign a short 10-mark concept quiz on Chapters 3–4 (Force & Pressure / Current Electricity) to reinforce practical understanding.',
  ];

  return {
    title: 'Class Performance Snapshot',
    summary: topHighlight,
    bullets,
  };
}

export function analyseStudentLearningGaps(student) {
  const entries = Object.entries(student.subjectPerformance || {});
  entries.sort((a, b) => a[1] - b[1]);
  const weakestSubject = entries[0];
  const strongestSubject = entries[entries.length - 1];

  const weakChapters = (student.chapterProgress || [])
    .filter((c) => c.quizScore > 0 && c.quizScore < 70)
    .sort((a, b) => a.quizScore - b.quizScore)
    .slice(0, 2);

  const suggestions = [];
  if (weakChapters.length > 0) {
    for (const ch of weakChapters) {
      suggestions.push(
        `Revise "${ch.chapterTitle}" (${ch.subject}) — current quiz score is ${ch.quizScore}% (${ch.completionPct}% read).`
      );
    }
  } else {
    suggestions.push(
      `Strengthen conceptual depth in ${weakestSubject?.[0] || 'Mathematics'} (${weakestSubject?.[1] ?? 0}%) with applied word problems.`
    );
  }

  if (student.assignmentsOverdue > 0) {
    suggestions.push(
      `Follow up gently on ${student.assignmentsOverdue} overdue assignment${student.assignmentsOverdue > 1 ? 's' : ''} and offer a shorter checkpoint.`
    );
  }
  if (student.activeDaysLast7 <= 3) {
    suggestions.push(
      `Encourage a consistent 15–20 minute daily habit (currently active ${student.activeDaysLast7} of the last 7 days).`
    );
  }
  suggestions.push(
    `Build confidence using ${strongestSubject?.[0] || 'Science'} (${strongestSubject?.[1] ?? 0}%) as a strength area during peer study.`
  );

  return {
    title: `Learning Gap Analysis — ${student.name}`,
    summary:
      student.averagePerformance >= 80
        ? `${student.name} demonstrates strong overall mastery (${student.averagePerformance}%) with opportunity for enrichment challenges.`
        : `${student.name} is progressing well in ${strongestSubject?.[0] || 'English'} (${strongestSubject?.[1] ?? 0}%) and would benefit most from targeted support in ${weakestSubject?.[0] || 'Mathematics'} (${weakestSubject?.[1] ?? 0}%).`,
    bullets: suggestions.slice(0, 3),
  };
}

export function generateAssignmentQuestions({
  chapterTitle = 'Force and Pressure',
  subject = 'Science',
  difficulty = 'Medium',
  count = 4,
  questionType = 'Practice Questions',
}) {
  const safeCount = Math.max(1, Math.min(8, Number(count) || 4));
  const pool = {
    Easy: [
      `Define the main concept introduced in "${chapterTitle}" in your own words.`,
      `List two everyday examples from your surroundings related to "${chapterTitle}".`,
      `Fill in the blank / state the standard unit or key rule covered in "${chapterTitle}".`,
      `True or False: Explain one core property discussed in "${chapterTitle}".`,
    ],
    Medium: [
      `Explain how the key principle in "${chapterTitle}" works with a neat labelled example.`,
      `Compare two important concepts or cases covered in "${chapterTitle}" (${subject}).`,
      `Solve a textbook-style numerical or reasoning problem based on "${chapterTitle}".`,
      `Why does the effect described in "${chapterTitle}" happen in daily life? Give two reasons.`,
    ],
    Hard: [
      `Analyse a real-world scenario applying multiple concepts from "${chapterTitle}" (${subject}).`,
      `Design a simple home or classroom activity to verify the main law in "${chapterTitle}".`,
      `Identify the common mistake students make when solving "${chapterTitle}" problems and correct it.`,
      `Justify your answer step-by-step for an application question from "${chapterTitle}".`,
    ],
  };

  const base = pool[difficulty] || pool.Medium;
  return Array.from({ length: safeCount }, (_, i) => ({
    id: `ai-q-${Date.now()}-${i}`,
    text: `[${questionType} • ${difficulty}] ${base[i % base.length]}`,
  }));
}
