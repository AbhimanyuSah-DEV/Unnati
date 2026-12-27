// Central Students mock data with chapter progress mapped to OFFICIAL_CATALOGUE
import { SCIENCE_8_CHAPTERS, MATHS_8_CHAPTERS } from '../catalogue';

function buildScienceChapterProgress(scores) {
  return SCIENCE_8_CHAPTERS.slice(0, 6).map((ch, idx) => ({
    chapterId: ch.id,
    chapterNumber: ch.number,
    chapterTitle: ch.title,
    subject: 'Science',
    completionPct: scores[idx]?.c ?? 40,
    quizScore: scores[idx]?.q ?? 60,
  }));
}

function buildMathsChapterProgress(scores) {
  return [
    MATHS_8_CHAPTERS[0],
    MATHS_8_CHAPTERS[1],
    MATHS_8_CHAPTERS[2],
    MATHS_8_CHAPTERS[3],
    MATHS_8_CHAPTERS[11], // Ch. 12: Equations in one variable
  ].map((ch, idx) => ({
    chapterId: ch.id,
    chapterNumber: ch.number,
    chapterTitle: ch.title,
    subject: 'Mathematics',
    completionPct: scores[idx]?.c ?? 40,
    quizScore: scores[idx]?.q ?? 60,
  }));
}

const daysAgoIso = (n) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().slice(0, 10);
};

export const STUDENTS = [
  // Class 8A (5 students)
  {
    id: 'stu-101',
    rollNo: '8A-01',
    name: 'Aarav Kulkarni',
    initials: 'AK',
    classId: 'cls-8a',
    overallProgress: 78,
    averagePerformance: 84,
    activeDaysLast7: 6,
    avgDailyMinutes: 46,
    lastActiveDate: daysAgoIso(0),
    weeklyMinutes: [40, 52, 48, 38, 60, 44, 42],
    subjectPerformance: { Mathematics: 82, Science: 88, English: 82 },
    chapterProgress: [
      ...buildScienceChapterProgress([
        { c: 100, q: 90 }, { c: 100, q: 85 }, { c: 95, q: 88 }, { c: 82, q: 80 }, { c: 55, q: 72 }, { c: 20, q: 65 },
      ]),
      ...buildMathsChapterProgress([
        { c: 100, q: 86 }, { c: 90, q: 80 }, { c: 80, q: 78 }, { c: 70, q: 84 }, { c: 60, q: 82 },
      ]),
    ],
    quizHistory: [
      { id: 'q1', title: 'Force and Pressure', subject: 'Science', score: 9, total: 10, date: daysAgoIso(1) },
      { id: 'q2', title: 'Indices and Cube Root', subject: 'Mathematics', score: 8, total: 10, date: daysAgoIso(3) },
    ],
  },
  {
    id: 'stu-102',
    rollNo: '8A-02',
    name: 'Ananya Joshi',
    initials: 'AJ',
    classId: 'cls-8a',
    overallProgress: 86,
    averagePerformance: 91,
    activeDaysLast7: 7,
    avgDailyMinutes: 58,
    lastActiveDate: daysAgoIso(0),
    weeklyMinutes: [55, 62, 50, 65, 58, 60, 56],
    subjectPerformance: { Mathematics: 90, Science: 93, English: 90 },
    chapterProgress: [
      ...buildScienceChapterProgress([
        { c: 100, q: 95 }, { c: 100, q: 92 }, { c: 100, q: 94 }, { c: 95, q: 90 }, { c: 80, q: 88 }, { c: 45, q: 85 },
      ]),
      ...buildMathsChapterProgress([
        { c: 100, q: 92 }, { c: 100, q: 90 }, { c: 92, q: 88 }, { c: 88, q: 90 }, { c: 76, q: 90 },
      ]),
    ],
    quizHistory: [
      { id: 'q3', title: 'Current Electricity', subject: 'Science', score: 10, total: 10, date: daysAgoIso(1) },
      { id: 'q4', title: 'Equations in one variable', subject: 'Mathematics', score: 9, total: 10, date: daysAgoIso(2) },
    ],
  },
  {
    id: 'stu-103',
    rollNo: '8A-03',
    name: 'Rohan Patil',
    initials: 'RP',
    classId: 'cls-8a',
    overallProgress: 42,
    averagePerformance: 54,
    activeDaysLast7: 2,
    avgDailyMinutes: 18,
    lastActiveDate: daysAgoIso(4),
    weeklyMinutes: [22, 0, 0, 28, 0, 0, 0],
    subjectPerformance: { Mathematics: 48, Science: 56, English: 58 },
    chapterProgress: [
      ...buildScienceChapterProgress([
        { c: 85, q: 65 }, { c: 60, q: 58 }, { c: 40, q: 50 }, { c: 25, q: 48 }, { c: 10, q: 45 }, { c: 0, q: 0 },
      ]),
      ...buildMathsChapterProgress([
        { c: 70, q: 55 }, { c: 50, q: 46 }, { c: 30, q: 42 }, { c: 15, q: 44 }, { c: 10, q: 48 },
      ]),
    ],
    quizHistory: [
      { id: 'q5', title: 'Force and Pressure', subject: 'Science', score: 5, total: 10, date: daysAgoIso(4) },
      { id: 'q6', title: 'Parallel lines', subject: 'Mathematics', score: 4, total: 10, date: daysAgoIso(6) },
    ],
  },
  {
    id: 'stu-104',
    rollNo: '8A-04',
    name: 'Meera Nair',
    initials: 'MN',
    classId: 'cls-8a',
    overallProgress: 69,
    averagePerformance: 76,
    activeDaysLast7: 5,
    avgDailyMinutes: 38,
    lastActiveDate: daysAgoIso(1),
    weeklyMinutes: [34, 42, 40, 0, 44, 36, 0],
    subjectPerformance: { Mathematics: 72, Science: 78, English: 78 },
    chapterProgress: [
      ...buildScienceChapterProgress([
        { c: 100, q: 80 }, { c: 92, q: 76 }, { c: 80, q: 74 }, { c: 65, q: 78 }, { c: 35, q: 72 }, { c: 15, q: 70 },
      ]),
      ...buildMathsChapterProgress([
        { c: 95, q: 78 }, { c: 82, q: 70 }, { c: 70, q: 68 }, { c: 55, q: 72 }, { c: 40, q: 70 },
      ]),
    ],
    quizHistory: [
      { id: 'q7', title: 'Inside the Atom', subject: 'Science', score: 8, total: 10, date: daysAgoIso(2) },
    ],
  },
  {
    id: 'stu-105',
    rollNo: '8A-05',
    name: 'Siddharth Shinde',
    initials: 'SS',
    classId: 'cls-8a',
    overallProgress: 56,
    averagePerformance: 61,
    activeDaysLast7: 3,
    avgDailyMinutes: 25,
    lastActiveDate: daysAgoIso(3),
    weeklyMinutes: [25, 0, 30, 0, 28, 0, 0],
    subjectPerformance: { Mathematics: 54, Science: 62, English: 67 },
    chapterProgress: [
      ...buildScienceChapterProgress([
        { c: 95, q: 72 }, { c: 75, q: 64 }, { c: 60, q: 58 }, { c: 45, q: 55 }, { c: 20, q: 50 }, { c: 0, q: 0 },
      ]),
      ...buildMathsChapterProgress([
        { c: 80, q: 62 }, { c: 65, q: 54 }, { c: 45, q: 48 }, { c: 30, q: 50 }, { c: 20, q: 52 },
      ]),
    ],
    quizHistory: [
      { id: 'q8', title: 'Indices and Cube Root', subject: 'Mathematics', score: 5, total: 10, date: daysAgoIso(3) },
    ],
  },

  // Class 8B (4 students)
  {
    id: 'stu-106',
    rollNo: '8B-01',
    name: 'Ishita Sawant',
    initials: 'IS',
    classId: 'cls-8b',
    overallProgress: 81,
    averagePerformance: 86,
    activeDaysLast7: 6,
    avgDailyMinutes: 48,
    lastActiveDate: daysAgoIso(0),
    weeklyMinutes: [46, 54, 42, 50, 52, 44, 0],
    subjectPerformance: { Mathematics: 84, Science: 89, English: 85 },
    chapterProgress: buildScienceChapterProgress([
      { c: 100, q: 92 }, { c: 100, q: 88 }, { c: 92, q: 86 }, { c: 84, q: 88 }, { c: 58, q: 82 }, { c: 30, q: 80 },
    ]),
    quizHistory: [{ id: 'q9', title: 'Health and Diseases', subject: 'Science', score: 9, total: 10, date: daysAgoIso(1) }],
  },
  {
    id: 'stu-107',
    rollNo: '8B-02',
    name: 'Kabir Deshpande',
    initials: 'KD',
    classId: 'cls-8b',
    overallProgress: 64,
    averagePerformance: 72,
    activeDaysLast7: 4,
    avgDailyMinutes: 32,
    lastActiveDate: daysAgoIso(1),
    weeklyMinutes: [30, 38, 0, 32, 0, 28, 0],
    subjectPerformance: { Mathematics: 75, Science: 70, English: 71 },
    chapterProgress: buildScienceChapterProgress([
      { c: 90, q: 74 }, { c: 80, q: 70 }, { c: 70, q: 68 }, { c: 55, q: 72 }, { c: 30, q: 64 }, { c: 10, q: 0 },
    ]),
    quizHistory: [{ id: 'q10', title: 'Altitudes and Medians', subject: 'Mathematics', score: 7, total: 10, date: daysAgoIso(2) }],
  },
  {
    id: 'stu-108',
    rollNo: '8B-03',
    name: 'Tanvi Pawar',
    initials: 'TP',
    classId: 'cls-8b',
    overallProgress: 38,
    averagePerformance: 51,
    activeDaysLast7: 1,
    avgDailyMinutes: 14,
    lastActiveDate: daysAgoIso(5),
    weeklyMinutes: [0, 20, 0, 0, 0, 0, 0],
    subjectPerformance: { Mathematics: 45, Science: 52, English: 56 },
    chapterProgress: buildScienceChapterProgress([
      { c: 70, q: 58 }, { c: 45, q: 52 }, { c: 30, q: 48 }, { c: 15, q: 44 }, { c: 0, q: 0 }, { c: 0, q: 0 },
    ]),
    quizHistory: [{ id: 'q11', title: 'Force and Pressure', subject: 'Science', score: 4, total: 10, date: daysAgoIso(5) }],
  },
  {
    id: 'stu-109',
    rollNo: '8B-04',
    name: 'Aditya Gokhale',
    initials: 'AG',
    classId: 'cls-8b',
    overallProgress: 74,
    averagePerformance: 80,
    activeDaysLast7: 5,
    avgDailyMinutes: 41,
    lastActiveDate: daysAgoIso(0),
    weeklyMinutes: [40, 44, 0, 42, 38, 0, 41],
    subjectPerformance: { Mathematics: 83, Science: 79, English: 78 },
    chapterProgress: buildMathsChapterProgress([
      { c: 100, q: 86 }, { c: 92, q: 82 }, { c: 82, q: 80 }, { c: 74, q: 84 }, { c: 60, q: 78 },
    ]),
    quizHistory: [{ id: 'q12', title: 'Rational numbers', subject: 'Mathematics', score: 8, total: 10, date: daysAgoIso(1) }],
  },

  // Class 9A (3 students)
  {
    id: 'stu-110',
    rollNo: '9A-01',
    name: 'Devika More',
    initials: 'DM',
    classId: 'cls-9a',
    overallProgress: 84,
    averagePerformance: 89,
    activeDaysLast7: 6,
    avgDailyMinutes: 52,
    lastActiveDate: daysAgoIso(0),
    weeklyMinutes: [50, 58, 48, 52, 54, 48, 0],
    subjectPerformance: { Mathematics: 88, Science: 92, English: 87 },
    chapterProgress: buildScienceChapterProgress([
      { c: 100, q: 94 }, { c: 100, q: 90 }, { c: 95, q: 92 }, { c: 88, q: 88 }, { c: 68, q: 85 }, { c: 40, q: 82 },
    ]),
    quizHistory: [{ id: 'q13', title: 'Laws of Motion', subject: 'Science', score: 9, total: 10, date: daysAgoIso(1) }],
  },
  {
    id: 'stu-111',
    rollNo: '9A-02',
    name: 'Omkar Jadhav',
    initials: 'OJ',
    classId: 'cls-9a',
    overallProgress: 59,
    averagePerformance: 66,
    activeDaysLast7: 4,
    avgDailyMinutes: 29,
    lastActiveDate: daysAgoIso(2),
    weeklyMinutes: [28, 30, 0, 32, 0, 26, 0],
    subjectPerformance: { Mathematics: 64, Science: 68, English: 66 },
    chapterProgress: buildMathsChapterProgress([
      { c: 88, q: 70 }, { c: 72, q: 64 }, { c: 60, q: 60 }, { c: 42, q: 66 }, { c: 30, q: 62 },
    ]),
    quizHistory: [{ id: 'q14', title: 'Sets & Polynomials', subject: 'Mathematics', score: 7, total: 10, date: daysAgoIso(2) }],
  },
  {
    id: 'stu-112',
    rollNo: '9A-03',
    name: 'Snehal Bhosale',
    initials: 'SB',
    classId: 'cls-9a',
    overallProgress: 71,
    averagePerformance: 77,
    activeDaysLast7: 5,
    avgDailyMinutes: 37,
    lastActiveDate: daysAgoIso(1),
    weeklyMinutes: [36, 40, 34, 0, 38, 36, 0],
    subjectPerformance: { Mathematics: 75, Science: 78, English: 78 },
    chapterProgress: buildScienceChapterProgress([
      { c: 96, q: 82 }, { c: 88, q: 78 }, { c: 76, q: 76 }, { c: 60, q: 74 }, { c: 35, q: 72 }, { c: 15, q: 70 },
    ]),
    quizHistory: [{ id: 'q15', title: 'Work and Energy', subject: 'Science', score: 8, total: 10, date: daysAgoIso(2) }],
  },
];
