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

// Verified from public/textbooks/class-8/english.pdf (116 PDF pages, TOC on PDF p10, printed p1 == PDF p11)
export const ENGLISH_8_OFFSET = 10;
export const ENGLISH_8_CHAPTERS = [
  ch(1.1, 'A Time to Believe', 1, 4, ENGLISH_8_OFFSET, { id: 'u1-1' }),
  ch(1.2, 'Dick Whittington and his Cat', 5, 11, ENGLISH_8_OFFSET, { id: 'u1-2' }),
  ch(1.3, 'The Pilgrim', 12, 15, ENGLISH_8_OFFSET, { id: 'u1-3' }),
  ch(1.4, 'Revathi’s Musical Plants', 16, 25, ENGLISH_8_OFFSET, { id: 'u1-4' }),
  ch(2.1, 'Vocation', 26, 29, ENGLISH_8_OFFSET, { id: 'u2-1' }),
  ch(2.2, 'Nature Created Man and Woman as Equals', 30, 35, ENGLISH_8_OFFSET, { id: 'u2-2' }),
  ch(2.3, 'The Worm', 36, 38, ENGLISH_8_OFFSET, { id: 'u2-3' }),
  ch(2.4, 'Three Visions for India', 39, 44, ENGLISH_8_OFFSET, { id: 'u2-4' }),
  ch(2.5, 'The Happy Prince', 45, 55, ENGLISH_8_OFFSET, { id: 'u2-5' }),
  ch(3.1, 'The Plate of Gold', 56, 60, ENGLISH_8_OFFSET, { id: 'u3-1' }),
  ch(3.2, 'The Kite Festival', 61, 65, ENGLISH_8_OFFSET, { id: 'u3-2' }),
  ch(3.3, 'The Last Leaf', 66, 72, ENGLISH_8_OFFSET, { id: 'u3-3' }),
  ch(3.4, 'Leisure', 73, 75, ENGLISH_8_OFFSET, { id: 'u3-4' }),
  ch(4.1, 'The Vet', 76, 79, ENGLISH_8_OFFSET, { id: 'u4-1' }),
  ch(4.2, 'Revolutionary Steps in Surgery', 80, 86, ENGLISH_8_OFFSET, { id: 'u4-2' }),
  ch(4.3, 'The Bees', 87, 90, ENGLISH_8_OFFSET, { id: 'u4-3' }),
  ch(4.4, 'Ramanujan', 91, 97, ENGLISH_8_OFFSET, { id: 'u4-4' }),
  ch(4.5, 'A Battle to Baffle', 98, 106, ENGLISH_8_OFFSET, { id: 'u4-5' }),
];

// Verified from merged NCERT Class 8 Science (196 PDF pages, ps = 14p, printed p1 == PDF p15)
export const NCERT_SCIENCE_8_OFFSET = 14;
export const NCERT_SCIENCE_8_CHAPTERS = [
  ch(1, 'Crop Production and Management', 1, 16, NCERT_SCIENCE_8_OFFSET),
  ch(2, 'Microorganisms: Friend and Foe', 17, 31, NCERT_SCIENCE_8_OFFSET),
  ch(3, 'Coal and Petroleum', 32, 39, NCERT_SCIENCE_8_OFFSET),
  ch(4, 'Combustion and Flame', 40, 52, NCERT_SCIENCE_8_OFFSET),
  ch(5, 'Conservation of Plants and Animals', 53, 65, NCERT_SCIENCE_8_OFFSET),
  ch(6, 'Reproduction in Animals', 66, 78, NCERT_SCIENCE_8_OFFSET),
  ch(7, 'Reaching the Age of Adolescence', 79, 92, NCERT_SCIENCE_8_OFFSET),
  ch(8, 'Force and Pressure', 93, 111, NCERT_SCIENCE_8_OFFSET),
  ch(9, 'Friction', 112, 122, NCERT_SCIENCE_8_OFFSET),
  ch(10, 'Sound', 123, 137, NCERT_SCIENCE_8_OFFSET),
  ch(11, 'Chemical Effects of Electric Current', 138, 149, NCERT_SCIENCE_8_OFFSET),
  ch(12, 'Some Natural Phenomena', 150, 164, NCERT_SCIENCE_8_OFFSET),
  ch(13, 'Light', 165, 182, NCERT_SCIENCE_8_OFFSET),
];

// Verified from merged NCERT Class 8 Mathematics (196 PDF pages, ps = 14p, printed p1 == PDF p15)
export const NCERT_MATHS_8_OFFSET = 14;
export const NCERT_MATHS_8_CHAPTERS = [
  ch(1, 'Rational Numbers', 1, 14, NCERT_MATHS_8_OFFSET),
  ch(2, 'Linear Equations in One Variable', 15, 20, NCERT_MATHS_8_OFFSET),
  ch(3, 'Understanding Quadrilaterals', 21, 36, NCERT_MATHS_8_OFFSET),
  ch(4, 'Data Handling', 37, 50, NCERT_MATHS_8_OFFSET),
  ch(5, 'Squares and Square Roots', 51, 70, NCERT_MATHS_8_OFFSET),
  ch(6, 'Cubes and Cube Roots', 71, 78, NCERT_MATHS_8_OFFSET),
  ch(7, 'Comparing Quantities', 79, 92, NCERT_MATHS_8_OFFSET),
  ch(8, 'Algebraic Expressions and Identities', 93, 102, NCERT_MATHS_8_OFFSET),
  ch(9, 'Mensuration', 103, 120, NCERT_MATHS_8_OFFSET),
  ch(10, 'Exponents and Powers', 121, 128, NCERT_MATHS_8_OFFSET),
  ch(11, 'Direct and Inverse Proportions', 129, 144, NCERT_MATHS_8_OFFSET),
  ch(12, 'Factorisation', 145, 156, NCERT_MATHS_8_OFFSET),
  ch(13, 'Introduction to Graphs', 157, 170, NCERT_MATHS_8_OFFSET),
  ch(14, 'Answers', 171, 182, NCERT_MATHS_8_OFFSET, { id: 'answers', kind: 'exercise' }),
];

// Verified from merged NCERT Class 8 Honeydew (124 PDF pages, ps = 10p, printed p1 == PDF p11)
export const NCERT_ENGLISH_8_OFFSET = 10;
export const NCERT_ENGLISH_8_CHAPTERS = [
  ch(1, 'The Best Christmas Present in the World', 1, 23, NCERT_ENGLISH_8_OFFSET),
  ch(2, 'The Tsunami', 24, 35, NCERT_ENGLISH_8_OFFSET),
  ch(3, 'Glimpses of the Past', 36, 49, NCERT_ENGLISH_8_OFFSET),
  ch(4, 'Bepin Choudhury’s Lapse of Memory', 50, 71, NCERT_ENGLISH_8_OFFSET),
  ch(5, 'The Summit Within', 72, 82, NCERT_ENGLISH_8_OFFSET),
  ch(6, 'This is Jody’s Fawn', 83, 92, NCERT_ENGLISH_8_OFFSET),
  ch(7, 'A Visit to Cambridge', 93, 101, NCERT_ENGLISH_8_OFFSET),
  ch(8, 'A Short Monsoon Diary', 102, 114, NCERT_ENGLISH_8_OFFSET),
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
    coverImage: '/textbooks/covers/sci-8.jpg',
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
    coverImage: '/textbooks/covers/math-8.jpg',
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

  // --- Maharashtra State Board | Class 8 | Verified Local PDFs (English Balbharati & Marathi Medium) ---
  {
    id: 'eng-8',
    boardId: 'maharashtra',
    board: 'Maharashtra State Board',
    standard: 'Class 8',
    medium: 'English',
    subject: 'English',
    title: 'English Balbharati',
    subtitle: 'English — Standard VIII (First Language)',
    edition: '2018 Edition (Balbharati)',
    publisher: 'Maharashtra State Bureau of Textbook Production, Pune',
    sourceUrl: 'https://ebooks.ebalbharati.in/pdfs/803020001.pdf',
    pdfUrl: '/textbooks/class-8/english.pdf',
    coverImage: '/textbooks/covers/eng-8.jpg',
    fileSize: '7.2 MB',
    verificationStatus: 'verified-local',
    printedPageOffset: ENGLISH_8_OFFSET,
    pdfPageCount: 116,
    totalPages: 116,
    printedContentPages: 106,
    chaptersCount: 18,
    lastVisitedPage: 11,
    activeChapterId: 'u1-1',
    coverColor: '#5B3A8C',
    recentlyOpened: false,
    chapters: ENGLISH_8_CHAPTERS,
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
    edition: '2018 Edition (Balbharati)',
    publisher: 'Maharashtra State Bureau of Textbook Production, Pune',
    sourceUrl: 'https://ebooks.ebalbharati.in/pdfs/801020012.pdf',
    pdfUrl: '/textbooks/class-8/science-mr.pdf',
    coverImage: '/textbooks/covers/sci-8-mr.jpg',
    fileSize: '7.9 MB',
    verificationStatus: 'verified-local',
    printedPageOffset: SCIENCE_8_OFFSET,
    pdfPageCount: 148,
    totalPages: 148,
    printedContentPages: 138,
    chaptersCount: 19,
    lastVisitedPage: 11,
    activeChapterId: 'ch-1',
    coverColor: '#11563F',
    recentlyOpened: false,
    chapters: SCIENCE_8_CHAPTERS,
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
    edition: '2018 Edition (Balbharati)',
    publisher: 'Maharashtra State Bureau of Textbook Production, Pune',
    sourceUrl: 'https://ebooks.ebalbharati.in/pdfs/801020004.pdf',
    pdfUrl: '/textbooks/class-8/maths-mr.pdf',
    coverImage: '/textbooks/covers/math-8-mr.jpg',
    fileSize: '4.8 MB',
    verificationStatus: 'verified-local',
    printedPageOffset: MATHS_8_OFFSET,
    pdfPageCount: 132,
    totalPages: 132,
    printedContentPages: 120,
    chaptersCount: 17,
    lastVisitedPage: 11,
    activeChapterId: 'ch-1',
    coverColor: '#1B4378',
    recentlyOpened: false,
    chapters: MATHS_8_CHAPTERS,
  },

  // --- CBSE | NCERT | Class 8 | Verified Local PDFs (2024-25 Reprint) ---
  {
    id: 'cbse-sci-8',
    boardId: 'cbse',
    board: 'CBSE',
    standard: 'Class 8',
    medium: 'English',
    subject: 'Science',
    title: 'NCERT Science',
    subtitle: 'Science — Textbook for Class VIII (NCERT)',
    edition: '2024-25 Edition (NCERT)',
    publisher: 'NCERT, New Delhi',
    sourceUrl: 'https://ncert.nic.in/textbook.php?hesc1=0-13',
    pdfUrl: '/textbooks/class-8/ncert-science.pdf',
    coverImage: '/textbooks/covers/cbse-sci-8.jpg',
    fileSize: '21.1 MB',
    verificationStatus: 'verified-local',
    printedPageOffset: NCERT_SCIENCE_8_OFFSET,
    pdfPageCount: 196,
    totalPages: 196,
    printedContentPages: 182,
    chaptersCount: 13,
    lastVisitedPage: 15,
    activeChapterId: 'ch-1',
    coverColor: '#1B6E5B',
    recentlyOpened: false,
    chapters: NCERT_SCIENCE_8_CHAPTERS,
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
    edition: '2024-25 Edition (NCERT)',
    publisher: 'NCERT, New Delhi',
    sourceUrl: 'https://ncert.nic.in/textbook.php?hemh1=0-13',
    pdfUrl: '/textbooks/class-8/ncert-maths.pdf',
    coverImage: '/textbooks/covers/cbse-math-8.jpg',
    fileSize: '18.8 MB',
    verificationStatus: 'verified-local',
    printedPageOffset: NCERT_MATHS_8_OFFSET,
    pdfPageCount: 196,
    totalPages: 196,
    printedContentPages: 182,
    chaptersCount: 13,
    lastVisitedPage: 15,
    activeChapterId: 'ch-1',
    coverColor: '#254E85',
    recentlyOpened: false,
    chapters: NCERT_MATHS_8_CHAPTERS,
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
    edition: '2024-25 Edition (NCERT)',
    publisher: 'NCERT, New Delhi',
    sourceUrl: 'https://ncert.nic.in/textbook.php?hehd1=0-8',
    pdfUrl: '/textbooks/class-8/ncert-english.pdf',
    coverImage: '/textbooks/covers/cbse-eng-8.jpg',
    fileSize: '17.0 MB',
    verificationStatus: 'verified-local',
    printedPageOffset: NCERT_ENGLISH_8_OFFSET,
    pdfPageCount: 124,
    totalPages: 124,
    printedContentPages: 114,
    chaptersCount: 8,
    lastVisitedPage: 11,
    activeChapterId: 'ch-1',
    coverColor: '#5B3A8C',
    recentlyOpened: false,
    chapters: NCERT_ENGLISH_8_CHAPTERS,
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
    return { label: 'Ready to Read', bg: '#DDF2E7', color: '#176B50' };
  }
  if (status === 'imported-local') {
    return { label: 'My Textbook', bg: '#E8F1FF', color: '#1E4E8C' };
  }
  return { label: 'Official Website', bg: '#F7F8F4', color: '#55615B' };
}
