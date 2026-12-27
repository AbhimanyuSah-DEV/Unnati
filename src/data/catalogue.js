// Normalized UNNATI Textbook Catalogue
// Verified against actual Maharashtra State Board (Balbharati) PDFs in public/textbooks/class-8/
// Hierarchy: Board -> Class -> Medium -> Subject -> Textbook
//
// verificationStatus:
//   'verified-local'  -> Full official PDF bundled locally & chapter mapping verified against PDF TOC
//   'imported-local'  -> Student-imported PDF stored persistently in IndexedDB
//   'official-portal' -> Verified official source portal entry (no PDF redistributed in repo)

export const CATALOGUE_BOARDS = [
  {
    id: 'maharashtra',
    name: 'Maharashtra State Board',
    shortName: 'Maharashtra',
    publisher: 'Balbharati, Pune',
    portalUrl: 'https://ebooks.ebalbharati.in/',
    available: true,
    classes: ['Class 8'],
    mediums: ['English', 'Marathi'],
  },
  {
    id: 'cbse',
    name: 'CBSE',
    shortName: 'CBSE (NCERT)',
    publisher: 'NCERT, New Delhi',
    portalUrl: 'https://ncert.nic.in/textbook.php',
    available: true,
    classes: ['Class 8'],
    mediums: ['English'],
  },
];

// Helper to build exact chapter objects using verified front-matter offset
function ch(number, title, printedStart, printedEnd, offset, extra = {}) {
  return {
    id: extra.id || `ch-${number}`,
    number,
    title,
    printedStart,
    printedEnd,
    pdfStart: printedStart + offset,
    pdfEnd: printedEnd + offset,
    pageCount: printedEnd - printedStart + 1,
    kind: extra.kind || 'chapter',
    subtopics: extra.subtopics || [],
  };
}

// Verified from public/textbooks/class-8/science.pdf (148 PDF pages, TOC on PDF p10, printed p1 == PDF p11)
export const SCIENCE_8_OFFSET = 10;
export const SCIENCE_8_CHAPTERS = [
  ch(1, 'Living World and Classification of Microbes', 1, 5, SCIENCE_8_OFFSET),
  ch(2, 'Health and Diseases', 6, 13, SCIENCE_8_OFFSET),
  ch(3, 'Force and Pressure', 14, 22, SCIENCE_8_OFFSET),
  ch(4, 'Current Electricity and Magnetism', 23, 27, SCIENCE_8_OFFSET),
  ch(5, 'Inside the Atom', 28, 38, SCIENCE_8_OFFSET),
  ch(6, 'Composition of Matter', 39, 48, SCIENCE_8_OFFSET),
  ch(7, 'Metals and Nonmetals', 49, 53, SCIENCE_8_OFFSET),
  ch(8, 'Pollution', 54, 61, SCIENCE_8_OFFSET),
  ch(9, 'Disaster Management', 62, 66, SCIENCE_8_OFFSET),
  ch(10, 'Cell and Cell Organelles', 67, 74, SCIENCE_8_OFFSET),
  ch(11, 'Human Body and Organ System', 75, 82, SCIENCE_8_OFFSET),
  ch(12, 'Introduction to Acid and Base', 83, 88, SCIENCE_8_OFFSET),
  ch(13, 'Chemical Change and Chemical Bond', 89, 94, SCIENCE_8_OFFSET),
  ch(14, 'Measurement and Effects of Heat', 95, 103, SCIENCE_8_OFFSET),
  ch(15, 'Sound', 104, 109, SCIENCE_8_OFFSET),
  ch(16, 'Reflection of Light', 110, 115, SCIENCE_8_OFFSET),
  ch(17, 'Man made Materials', 116, 121, SCIENCE_8_OFFSET),
  ch(18, 'Ecosystems', 122, 128, SCIENCE_8_OFFSET),
  ch(19, 'Life Cycle of Stars', 129, 138, SCIENCE_8_OFFSET),
];

// Verified from public/textbooks/class-8/maths.pdf (132 PDF pages, TOC on PDF p10, printed p1 == PDF p11)
export const MATHS_8_OFFSET = 10;
export const MATHS_8_CHAPTERS = [
  ch(1, 'Rational and Irrational numbers', 1, 6, MATHS_8_OFFSET),
  ch(2, 'Parallel lines and transversals', 7, 13, MATHS_8_OFFSET),
  ch(3, 'Indices and Cube root', 14, 18, MATHS_8_OFFSET),
  ch(4, 'Altitudes and Medians of a triangle', 19, 22, MATHS_8_OFFSET),
  ch(5, 'Expansion formulae', 23, 28, MATHS_8_OFFSET),
  ch(6, 'Factorisation of Algebraic expressions', 29, 34, MATHS_8_OFFSET),
  ch(7, 'Variation', 35, 40, MATHS_8_OFFSET),
  ch(8, 'Quadrilateral : Constructions and Types', 41, 50, MATHS_8_OFFSET),
  ch(9, 'Discount and Commission', 51, 58, MATHS_8_OFFSET),
  ch(9.5, 'Miscellaneous Exercise 1', 59, 60, MATHS_8_OFFSET, { id: 'misc-1', kind: 'exercise' }),
  ch(10, 'Division of Polynomials', 61, 66, MATHS_8_OFFSET),
  ch(11, 'Statistics', 67, 74, MATHS_8_OFFSET),
  ch(12, 'Equations in one variable', 75, 80, MATHS_8_OFFSET),
  ch(13, 'Congruence of triangles', 81, 87, MATHS_8_OFFSET),
  ch(14, 'Compound interest', 88, 93, MATHS_8_OFFSET),
  ch(15, 'Area', 94, 105, MATHS_8_OFFSET),
  ch(16, 'Surface area and Volume', 106, 113, MATHS_8_OFFSET),
  ch(17, 'Circle : Chord and Arc', 114, 118, MATHS_8_OFFSET),
  ch(17.5, 'Miscellaneous Exercise 2', 119, 120, MATHS_8_OFFSET, { id: 'misc-2', kind: 'exercise' }),
];

export const OFFICIAL_CATALOGUE = [
  // --- Maharashtra State Board | Class 8 | Verified Local PDFs ---
  {
    id: 'sci-8',
    boardId: 'maharashtra',
    board: 'Maharashtra State Board',
    standard: 'Class 8',
    medium: 'English',
    subject: 'Science',
    title: 'General Science',
    subtitle: 'General Science — Standard VIII (Balbharati)',
    edition: '2018 Edition (Balbharati)',
    publisher: 'Maharashtra State Bureau of Textbook Production, Pune',
    sourceUrl: 'https://ebooks.ebalbharati.in/',
    pdfUrl: '/textbooks/class-8/science.pdf',
    fileSize: '8.4 MB',
    verificationStatus: 'verified-local',
    printedPageOffset: SCIENCE_8_OFFSET,
    pdfPageCount: 148,
    totalPages: 148,
    printedContentPages: 138,
    chaptersCount: 19,
    lastVisitedPage: 11, // PDF p11 = printed p1
    activeChapterId: 'ch-1',
    coverColor: '#176B50',
    recentlyOpened: true,
    chapters: SCIENCE_8_CHAPTERS,
  },
  {
    id: 'math-8',
    boardId: 'maharashtra',
    board: 'Maharashtra State Board',
    standard: 'Class 8',
    medium: 'English',
    subject: 'Mathematics',
    title: 'Mathematics',
    subtitle: 'Mathematics — Standard VIII (Balbharati)',
    edition: '2018 Edition (Balbharati)',
    publisher: 'Maharashtra State Bureau of Textbook Production, Pune',
    sourceUrl: 'https://ebooks.ebalbharati.in/',
    pdfUrl: '/textbooks/class-8/maths.pdf',
    fileSize: '4.5 MB',
    verificationStatus: 'verified-local',
    printedPageOffset: MATHS_8_OFFSET,
    pdfPageCount: 132,
    totalPages: 132,
    printedContentPages: 120,
    chaptersCount: 17,
    lastVisitedPage: 11, // PDF p11 = printed p1
    activeChapterId: 'ch-1',
    coverColor: '#1E4E8C',
    recentlyOpened: true,
    chapters: MATHS_8_CHAPTERS,
  },

  // --- Maharashtra State Board | Class 8 | Official Portal Links (No PDF bundled) ---
  {
    id: 'eng-8',
    boardId: 'maharashtra',
    board: 'Maharashtra State Board',
    standard: 'Class 8',
    medium: 'English',
    subject: 'English',
    title: 'English Balbharati',
    subtitle: 'English — Standard VIII (First Language)',
    edition: 'Official Balbharati Catalogue',
    publisher: 'Maharashtra State Bureau of Textbook Production, Pune',
    sourceUrl: 'https://ebooks.ebalbharati.in/',
    pdfUrl: null,
    fileSize: null,
    verificationStatus: 'official-portal',
    printedPageOffset: 0,
    pdfPageCount: null,
    totalPages: null,
    chaptersCount: null,
    lastVisitedPage: 1,
    activeChapterId: null,
    coverColor: '#5B3A8C',
    recentlyOpened: false,
    chapters: [],
  },
  {
    id: 'sci-8-mr',
    boardId: 'maharashtra',
    board: 'Maharashtra State Board',
    standard: 'Class 8',
    medium: 'Marathi',
    subject: 'Science',
    title: 'सामान्य विज्ञान (मराठी)',
    subtitle: 'General Science — Standard VIII (Marathi Medium)',
    edition: 'Official Balbharati Catalogue',
    publisher: 'Maharashtra State Bureau of Textbook Production, Pune',
    sourceUrl: 'https://ebooks.ebalbharati.in/',
    pdfUrl: null,
    fileSize: null,
    verificationStatus: 'official-portal',
    printedPageOffset: 0,
    pdfPageCount: null,
    totalPages: null,
    chaptersCount: null,
    lastVisitedPage: 1,
    activeChapterId: null,
    coverColor: '#11563F',
    recentlyOpened: false,
    chapters: [],
  },
  {
    id: 'math-8-mr',
    boardId: 'maharashtra',
    board: 'Maharashtra State Board',
    standard: 'Class 8',
    medium: 'Marathi',
    subject: 'Mathematics',
    title: 'गणित (मराठी)',
    subtitle: 'Mathematics — Standard VIII (Marathi Medium)',
    edition: 'Official Balbharati Catalogue',
    publisher: 'Maharashtra State Bureau of Textbook Production, Pune',
    sourceUrl: 'https://ebooks.ebalbharati.in/',
    pdfUrl: null,
    fileSize: null,
    verificationStatus: 'official-portal',
    printedPageOffset: 0,
    pdfPageCount: null,
    totalPages: null,
    chaptersCount: null,
    lastVisitedPage: 1,
    activeChapterId: null,
    coverColor: '#1B4378',
    recentlyOpened: false,
    chapters: [],
  },

  // --- CBSE | NCERT | Class 8 | Official Portal Links ---
  {
    id: 'cbse-sci-8',
    boardId: 'cbse',
    board: 'CBSE',
    standard: 'Class 8',
    medium: 'English',
    subject: 'Science',
    title: 'NCERT Science',
    subtitle: 'Science — Textbook for Class VIII (NCERT)',
    edition: 'Official NCERT Catalogue',
    publisher: 'NCERT, New Delhi',
    sourceUrl: 'https://ncert.nic.in/textbook.php?hesc1=0-13',
    pdfUrl: null,
    fileSize: null,
    verificationStatus: 'official-portal',
    printedPageOffset: 0,
    pdfPageCount: null,
    totalPages: null,
    chaptersCount: 13,
    lastVisitedPage: 1,
    activeChapterId: null,
    coverColor: '#1B6E5B',
    recentlyOpened: false,
    chapters: [],
  },
  {
    id: 'cbse-math-8',
    boardId: 'cbse',
    board: 'CBSE',
    standard: 'Class 8',
    medium: 'English',
    subject: 'Mathematics',
    title: 'NCERT Mathematics',
    subtitle: 'Mathematics — Textbook for Class VIII (NCERT)',
    edition: 'Official NCERT Catalogue',
    publisher: 'NCERT, New Delhi',
    sourceUrl: 'https://ncert.nic.in/textbook.php?hemh1=0-13',
    pdfUrl: null,
    fileSize: null,
    verificationStatus: 'official-portal',
    printedPageOffset: 0,
    pdfPageCount: null,
    totalPages: null,
    chaptersCount: 13,
    lastVisitedPage: 1,
    activeChapterId: null,
    coverColor: '#254E85',
    recentlyOpened: false,
    chapters: [],
  },
  {
    id: 'cbse-eng-8',
    boardId: 'cbse',
    board: 'CBSE',
    standard: 'Class 8',
    medium: 'English',
    subject: 'English',
    title: 'Honeydew (NCERT English)',
    subtitle: 'Textbook in English for Class VIII (NCERT)',
    edition: 'Official NCERT Catalogue',
    publisher: 'NCERT, New Delhi',
    sourceUrl: 'https://ncert.nic.in/textbook.php?hehd1=0-8',
    pdfUrl: null,
    fileSize: null,
    verificationStatus: 'official-portal',
    printedPageOffset: 0,
    pdfPageCount: null,
    totalPages: null,
    chaptersCount: 8,
    lastVisitedPage: 1,
    activeChapterId: null,
    coverColor: '#5B3A8C',
    recentlyOpened: false,
    chapters: [],
  },
];

// --- Pure mapping utilities (unit-tested in tests/catalogueMapping.test.mjs) ---

export function printedToPdfPage(book, printedPage) {
  const offset = book?.printedPageOffset || 0;
  return Number(printedPage) + offset;
}

export function pdfToPrintedPage(book, pdfPage) {
  if (!book || !book.printedPageOffset) return Number(pdfPage);
  const printed = Number(pdfPage) - book.printedPageOffset;
  return printed >= 1 ? printed : null; // null indicates front matter / cover
}

export function getChapterForPdfPage(book, pdfPage) {
  if (!book || !Array.isArray(book.chapters) || book.chapters.length === 0) return null;
  const page = Number(pdfPage);
  return (
    book.chapters.find((c) => page >= c.pdfStart && page <= c.pdfEnd) || null
  );
}

export function formatPageBadge(book, pdfPage) {
  const printed = pdfToPrintedPage(book, pdfPage);
  if (!book?.printedPageOffset) return `Page ${pdfPage}`;
  if (printed === null) return `Front Matter • PDF p${pdfPage}`;
  return `Printed p${printed} • PDF p${pdfPage}`;
}

export function getVerificationBadge(status) {
  if (status === 'verified-local') {
    return { label: 'Verified PDF', bg: '#DDF2E7', color: '#176B50' };
  }
  if (status === 'imported-local') {
    return { label: 'Imported PDF (Saved)', bg: '#E8F1FF', color: '#1E4E8C' };
  }
  return { label: 'Official Portal', bg: '#F7F8F4', color: '#55615B' };
}
