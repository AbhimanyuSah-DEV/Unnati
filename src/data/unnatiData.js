// Realistic Maharashtra State Board (Balbharati) sample data for UNNATI

export const LANGUAGES = [
  { code: 'English', native: 'English', short: 'EN' },
  { code: 'Marathi', native: 'मराठी', short: 'मरा' },
  { code: 'Hindi', native: 'हिन्दी', short: 'हिं' },
];

export const BOARDS = [
  { id: 'msb', name: 'Maharashtra State Board', desc: 'Official Balbharati prescribed textbooks', available: true },
  { id: 'cbse', name: 'CBSE (NCERT)', desc: 'Coming soon', available: false },
  { id: 'icse', name: 'ICSE', desc: 'Coming soon', available: false },
];

export const STANDARDS = Array.from({ length: 12 }, (_, i) => `Class ${i + 1}`);

export const DEFAULT_USER = {
  fullName: 'Aarav Kulkarni',
  firstName: 'Aarav',
  email: 'aarav.kulkarni@student.in',
  board: 'Maharashtra State Board',
  standard: 'Class 8',
  language: 'English',
  school: 'Vidya Mandir High School, Pune',
  avatarInitials: 'AK',
  onboardingComplete: true,
};

export const TEXTBOOKS = [
  {
    id: 'sci-8',
    title: 'General Science',
    subtitle: 'Science and Technology — Class 8',
    subject: 'Science',
    medium: 'English',
    standard: 'Class 8',
    chaptersCount: 19,
    completedChapters: 6,
    totalPages: 45,
    lastVisitedPage: 28,
    progress: 62,
    coverColor: '#176B50',
    coverAccent: '#DDF2E7',
    coverPattern: 'science',
    publisher: 'Balbharati, Pune',
    sourceUrl: 'https://ebooks.ebalbharati.in/',
    pdfUrl: '/textbooks/class-8/science.pdf',
    fileSize: '8.4 MB',
    recentlyOpened: true,
    activeChapterId: 'ch-4',
    chapters: [
      {
        id: 'ch-1',
        number: 1,
        title: 'Living World',
        completed: true,
        pages: [1, 2, 3],
        subtopics: ['1.1 Biodiversity', '1.2 Five Kingdom Classification', '1.3 Microbes'],
      },
      {
        id: 'ch-2',
        number: 2,
        title: 'Health and Diseases',
        completed: true,
        pages: [10, 11],
        subtopics: ['2.1 Infectious Diseases', '2.2 Non-infectious Diseases', '2.3 Prevention'],
      },
      {
        id: 'ch-3',
        number: 3,
        title: 'Force and Pressure',
        completed: true,
        pages: [18, 19],
        subtopics: ['3.1 Contact Forces', '3.2 Atmospheric Pressure', '3.3 Buoyancy'],
      },
      {
        id: 'ch-4',
        number: 4,
        title: 'Current Electricity',
        completed: false,
        pages: [26, 27, 28, 29],
        subtopics: ['4.1 Electric Current', '4.2 Potential Difference', '4.3 Dry Cell & Circuits'],
      },
      {
        id: 'ch-5',
        number: 5,
        title: 'Inside the Atom',
        completed: false,
        pages: [34, 35],
        subtopics: ['5.1 Dalton’s Theory', '5.2 Thomson & Rutherford Models'],
      },
    ],
  },
  {
    id: 'math-8',
    title: 'Mathematics',
    subtitle: 'Mathematics — Class 8 (Balbharati)',
    subject: 'Mathematics',
    medium: 'English',
    standard: 'Class 8',
    chaptersCount: 17,
    completedChapters: 8,
    totalPages: 64,
    lastVisitedPage: 34,
    progress: 48,
    coverColor: '#1E4E8C',
    coverAccent: '#E8F1FF',
    coverPattern: 'math',
    publisher: 'Balbharati, Pune',
    sourceUrl: 'https://ebooks.ebalbharati.in/',
    pdfUrl: '/textbooks/class-8/maths.pdf',
    fileSize: '4.5 MB',
    recentlyOpened: true,
    activeChapterId: 'm-ch-4',
    chapters: [
      { id: 'm-ch-1', number: 1, title: 'Rational and Irrational Numbers', completed: true, pages: [1], subtopics: ['Number Line', 'Comparison'] },
      { id: 'm-ch-2', number: 2, title: 'Parallel Lines and Transversal', completed: true, pages: [12], subtopics: ['Corresponding Angles', 'Alternate Angles'] },
      { id: 'm-ch-3', number: 3, title: 'Indices and Cube Root', completed: true, pages: [22], subtopics: ['Laws of Indices', 'Cube Roots'] },
      { id: 'm-ch-4', number: 4, title: 'Linear Equations in One Variable', completed: false, pages: [34], subtopics: ['Solving Equations', 'Word Problems'] },
    ],
  },
  {
    id: 'eng-8',
    title: 'English Balbharati',
    subtitle: 'English — Class 8 (First Language)',
    subject: 'English',
    medium: 'English',
    standard: 'Class 8',
    chaptersCount: 12,
    completedChapters: 9,
    totalPages: 52,
    lastVisitedPage: 41,
    progress: 75,
    coverColor: '#5B3A8C',
    coverAccent: '#F2EAFE',
    coverPattern: 'english',
    publisher: 'Balbharati, Pune',
    sourceUrl: 'https://ebooks.ebalbharati.in/',
    recentlyOpened: true,
    activeChapterId: 'e-ch-3',
    chapters: [
      { id: 'e-ch-1', number: 1, title: 'A Time to Believe', completed: true, pages: [1], subtopics: ['Poem', 'Appreciation'] },
      { id: 'e-ch-2', number: 2, title: 'Dick Whittington and his Cat', completed: true, pages: [14], subtopics: ['Prose', 'Vocabulary'] },
      { id: 'e-ch-3', number: 3, title: 'The Pilgrim', completed: false, pages: [41], subtopics: ['Poem', 'Figures of Speech'] },
    ],
  },
  {
    id: 'sci-8-mr',
    title: 'सामान्य विज्ञान (मराठी)',
    subtitle: 'General Science — Class 8 (Semi-English / Marathi)',
    subject: 'Science',
    medium: 'Marathi',
    standard: 'Class 8',
    chaptersCount: 19,
    completedChapters: 2,
    totalPages: 45,
    lastVisitedPage: 10,
    progress: 18,
    coverColor: '#11563F',
    coverAccent: '#DDF2E7',
    coverPattern: 'science',
    publisher: 'Balbharati, Pune',
    recentlyOpened: false,
    activeChapterId: 'ch-1',
    chapters: [
      { id: 'mr-ch-1', number: 1, title: 'सजीव सृष्टी व सूक्ष्मजीवांचे वर्गीकरण', completed: true, pages: [1], subtopics: ['जैवविविधता'] },
      { id: 'mr-ch-2', number: 2, title: 'आरोग्य व रोग', completed: false, pages: [10], subtopics: ['संसर्गजन्य रोग'] },
    ],
  },
];

export const SUBJECT_CARDS = [
  {
    id: 'Science',
    name: 'Science',
    bookId: 'sci-8',
    chaptersCompleted: 6,
    totalChapters: 19,
    progress: 62,
    bg: '#EDF8F2',
    border: '#CBE8D8',
    iconBg: '#DDF2E7',
    iconColor: '#176B50',
    accentColor: '#176B50',
    desc: 'Living World, Electricity & Atoms',
  },
  {
    id: 'Mathematics',
    name: 'Mathematics',
    bookId: 'math-8',
    chaptersCompleted: 8,
    totalChapters: 17,
    progress: 48,
    bg: '#EEF4FF',
    border: '#D3E2FB',
    iconBg: '#E8F1FF',
    iconColor: '#1E4E8C',
    accentColor: '#1E4E8C',
    desc: 'Equations, Geometry & Indices',
  },
  {
    id: 'English',
    name: 'English',
    bookId: 'eng-8',
    chaptersCompleted: 9,
    totalChapters: 12,
    progress: 75,
    bg: '#F5F0FE',
    border: '#E1D4FA',
    iconBg: '#F2EAFE',
    iconColor: '#5B3A8C',
    accentColor: '#5B3A8C',
    desc: 'Poetry, Prose & Grammar',
  },
];

export const READER_PAGES = {
  26: {
    header: '4. Current Electricity and Magnetism',
    section: '4.1 Electric Current',
    intro:
      'Atoms consist of a positively charged nucleus surrounded by negatively charged electrons. In metals like copper and aluminium, electrons in the outermost orbit are loosely bound and can move freely throughout the conductor.',
    highlight:
      'When no external electric source is connected, these free electrons move randomly in all directions, so the net flow of electric charge across any section of the wire is zero.',
    activityTitle: 'Recall: Conductors & Insulators',
    activityText:
      'Look around your study table. Copper wire, steel scale, and graphite pencil lead conduct electricity, whereas rubber eraser and plastic ruler do not.',
  },
  27: {
    header: '4. Current Electricity and Magnetism',
    section: '4.2 Potential Difference',
    intro:
      'Just as water flows from a higher level to a lower level, electric charge flows between two points only when there is a difference in their electric potential.',
    highlight:
      'A dry cell maintains a constant potential difference (typically 1.5 V) between its positive and negative terminals, continuously pushing electrons through the connected wire.',
    activityTitle: 'Key Formula',
    activityText:
      'Electric Current (I) = Charge (Q) / Time (t). The SI unit of electric current is the Ampere (A), named after André-Marie Ampère.',
  },
  28: {
    header: '4. Current Electricity and Magnetism',
    section: '4.2 Electric Current and Potential Difference',
    intro:
      'In a conductor, free electrons move randomly in all directions when no cell is connected. When we connect a dry cell across the ends of a copper wire, the electrons begin to flow steadily from the negative terminal to the positive terminal. This directed flow of electric charge through a conductor is called an electric current.',
    highlight:
      'Every conductor offers some opposition to the flow of electric current through it. This property of a conductor is called its electrical resistance.',
    afterHighlight:
      ' Thin wires or materials like nichrome offer higher resistance, which causes electrical energy to convert into heat energy—just like in an electric iron or toaster.',
    activityTitle: 'Try This: Simple Circuit Activity',
    activityText:
      'Take a 1.5V dry cell, a small torch bulb, and two copper connecting wires. Connect the bulb between the positive and negative terminals. Observe how the bulb glows brightly when the circuit is closed.',
  },
  29: {
    header: '4. Current Electricity and Magnetism',
    section: '4.3 Dry Cell & Electric Circuits',
    intro:
      'A dry cell is the most common portable source of electric current used in torches, wall clocks, and remote controls. Inside the zinc casing lies a moist paste of zinc chloride and ammonium chloride.',
    highlight:
      'A graphite rod acts as the positive terminal, while the outer zinc container acts as the negative terminal. Chemical reactions inside generate electrical energy.',
    activityTitle: 'Did You Know?',
    activityText:
      'Connecting multiple dry cells in series adds up their voltages. Two 1.5V cells together give 3V, making a torch bulb glow brighter.',
  },
};

export const AI_RESPONSES_BY_MODE = {
  English: {
    simple: {
      title: 'Let me explain this in simple words...',
      body: 'Think of electrical resistance like a narrow, bumpy road for tiny electrons:',
      bullets: [
        'Wide, smooth copper wire = low resistance (electrons flow easily).',
        'Thin nichrome wire = high resistance (electrons bump and create heat).',
        'Higher resistance slows down current and turns electrical energy into warmth.',
      ],
    },
    story: {
      title: 'Once upon a time inside a wire...',
      body: 'Imagine millions of tiny electron runners sprinting through a school corridor toward the positive gate. In a copper corridor, the hallway is wide and empty—everyone zooms through! In a nichrome corridor, desks and hurdles slow everyone down, and all that bumping makes the hallway warm up.',
      bullets: [
        'Electron runners = Electric current',
        'Desks and hurdles = Electrical resistance',
        'Warm hallway = Heat inside a toaster or iron',
      ],
    },
    example: {
      title: 'Real-life examples around you:',
      body: 'You see electrical resistance at work every single day at home:',
      bullets: [
        'An electric iron coil gets hot because nichrome has high resistance.',
        'Phone charging cables use thick copper wire for low resistance so they stay cool.',
        'Old filament bulbs glow because the super-thin tungsten wire resists current and becomes white-hot.',
      ],
    },
    summary: {
      title: 'Page 28 Key Takeaways:',
      body: 'Three exam-ready points from this Balbharati page:',
      bullets: [
        'Electric current is the directed flow of free electrons from negative to positive terminal.',
        'Electrical resistance is the opposition offered by a conductor to the flow of current.',
        'Materials with higher resistance (like nichrome) convert electrical energy into heat.',
      ],
    },
  },
  Marathi: {
    simple: {
      title: 'चला, हे सोप्या शब्दांत समजून घेऊया...',
      body: 'विद्युत रोध (Electrical Resistance) म्हणजे इलेक्ट्रॉनसाठी एखाद्या अरुंद आणि खडबडीत रस्त्यासारखा असतो:',
      bullets: [
        'तांब्याची तार = कमी रोध (इलेक्ट्रॉन सहज वाहतात).',
        'नायक्रोमची बारीक तार = जास्त रोध (अडथळ्यामुळे उष्णता निर्माण होते).',
        'रोध जेवढा जास्त, तेवढाच विद्युत प्रवाहाला विरोध होतो.',
      ],
    },
    story: {
      title: 'तारेतील इलेक्ट्रॉनची छोटी गोष्ट...',
      body: 'समजा लाखो छोटे इलेक्ट्रॉन एका कॉरिडॉरमधून धावत आहेत. तांब्याचा कॉरिडॉर मोठा व मोकळा असल्याने ते सहज जातात. पण नायक्रोमच्या कॉरिडॉरमध्ये खूप अडथळे असतात—त्यामुळे इलेक्ट्रॉन धडकतात आणि उष्णता तयार होते!',
      bullets: [
        'धावणारे इलेक्ट्रॉन = विद्युत प्रवाह',
        'अडथळे = विद्युत रोध',
        'तयार झालेली उष्णता = इस्त्री व टोस्टरमधील उष्णता',
      ],
    },
    example: {
      title: 'तुमच्या घरातली उदाहरणे:',
      body: 'रोजच्या जीवनात विद्युत रोध कुठे दिसतो?',
      bullets: [
        'इस्त्रीतील कॉईल उच्च रोधामुळे गरम होते.',
        'चार्जिंग केबलमध्ये तांब्याची तार वापरली जाते म्हणून ती थंड राहते.',
        'बल्बमधील पातळ टंगस्टन तार गरम होऊन प्रकाश देते.',
      ],
    },
    summary: {
      title: 'पान २८ चा मुख्य सारांश:',
      body: 'परीक्षेसाठी महत्त्वाचे तीन मुद्दे:',
      bullets: [
        'इलेक्ट्रॉनच्या ठराविक दिशेने होणाऱ्या प्रवाहाला विद्युत प्रवाह म्हणतात.',
        'प्रवाहाला होणाऱ्या विरोधाला विद्युत रोध म्हणतात.',
        'जास्त रोध असणारे पदार्थ विजेचे रूपांतर उष्णतेत करतात.',
      ],
    },
  },
  Hindi: {
    simple: {
      title: 'आइए इसे आसान शब्दों में समझते हैं...',
      body: 'विद्युत प्रतिरोध (Electrical Resistance) को इलेक्ट्रॉनों के लिए एक संकरी और ऊबड़-खाबड़ सड़क की तरह समझिए:',
      bullets: [
        'ताँबे का तार = कम प्रतिरोध (इलेक्ट्रॉन आसानी से बहते हैं)।',
        'नाइक्रोम का पतला तार = अधिक प्रतिरोध (टकराव से गर्मी पैदा होती है)।',
        'अधिक प्रतिरोध विद्युत धारा की गति को धीमा कर देता है।',
      ],
    },
    story: {
      title: 'एक तार के अंदर की कहानी...',
      body: 'सोचिए कि लाखों छोटे इलेक्ट्रॉन एक गलियारे में दौड़ रहे हैं। ताँबे का गलियारा चौड़ा है, इसलिए वे बिना रुके निकल जाते हैं। लेकिन नाइक्रोम के गलियारे में बहुत बाधाएँ हैं—टकराते हुए चलने से तार गर्म हो जाता है!',
      bullets: [
        'दौड़ते इलेक्ट्रॉन = विद्युत धारा',
        'बाधाएँ = विद्युत प्रतिरोध',
        'गर्मी = प्रेस और टोस्टर में ताप',
      ],
    },
    example: {
      title: 'दैनिक जीवन के उदाहरण:',
      body: 'आपके घर में प्रतिरोध का उपयोग रोज़ होता है:',
      bullets: [
        'इलेक्ट्रिक प्रेस की कॉइल अधिक प्रतिरोध के कारण गर्म होती है।',
        'फ़ोन चार्जर की तार ताँबे की होती है ताकि वह गर्म न हो।',
        'बल्ब का पतला टंगस्टन फ़िलामेंट प्रतिरोध के कारण चमकता है।',
      ],
    },
    summary: {
      title: 'पेज 28 के मुख्य बिंदु:',
      body: 'परीक्षा के लिए याद रखने योग्य तीन बातें:',
      bullets: [
        'मुक्त इलेक्ट्रॉनों के एक निश्चित दिशा में प्रवाह को विद्युत धारा कहते हैं।',
        'धारा के प्रवाह में आने वाली रुकावट को प्रतिरोध कहते हैं।',
        'अधिक प्रतिरोध वाली धातुएँ बिजली को ऊष्मा में बदलती हैं।',
      ],
    },
  },
};

export const RECENT_ACTIVITY = [
  { id: 1, title: 'Completed Science Chapter 3', subtitle: 'Force and Pressure • 100% read', time: '2 hrs ago', color: '#176B50', bg: '#DDF2E7' },
  { id: 2, title: 'Studied Mathematics for 25 minutes', subtitle: 'Linear Equations in One Variable', time: 'Yesterday', color: '#1E4E8C', bg: '#E8F1FF' },
  { id: 3, title: 'Asked AI about fractions', subtitle: 'Explained with real-life pizza example', time: 'Yesterday', color: '#5B3A8C', bg: '#F2EAFE' },
  { id: 4, title: 'Completed English revision', subtitle: 'A Time to Believe • Quiz score 9/10', time: '2 days ago', color: '#9A6300', bg: '#FFEEDC' },
];

export const INITIAL_TASKS = [
  { id: 't1', title: 'Read Science Ch. 4 — Pages 28 to 31', subject: 'Science', deadline: 'Today, 5:00 PM', done: false, color: '#176B50', bg: '#DDF2E7' },
  { id: 't2', title: 'Solve 5 Linear Equation problems', subject: 'Mathematics', deadline: 'Today, 6:30 PM', done: false, color: '#1E4E8C', bg: '#E8F1FF' },
  { id: 't3', title: 'Revise poem appreciation notes', subject: 'English', deadline: 'Completed', done: true, color: '#5B3A8C', bg: '#F2EAFE' },
  { id: 't4', title: 'Quick AI quiz on Force & Pressure', subject: 'Science', deadline: 'Tomorrow, 4:00 PM', done: false, color: '#176B50', bg: '#DDF2E7' },
];

export const CONVERSATION_HISTORY = [
  {
    group: 'Today',
    items: [
      { id: 'c1', title: 'Understanding Resistance', subject: 'Science', chapter: 'Chapter 4' },
      { id: 'c2', title: 'Understanding Photosynthesis', subject: 'Science', chapter: 'Chapter 1' },
    ],
  },
  {
    group: 'Yesterday',
    items: [
      { id: 'c3', title: 'Solving Linear Equations', subject: 'Mathematics', chapter: 'Chapter 4' },
    ],
  },
  {
    group: 'Last Week',
    items: [
      { id: 'c4', title: 'Grammar Doubts — Tenses', subject: 'English', chapter: 'Grammar' },
    ],
  },
];

export const INITIAL_CHAT_MESSAGES = [
  {
    id: 'm1',
    role: 'ai',
    heading: 'Hello Aarav! I’m Unnati, your personal learning companion.',
    text: 'I have your Maharashtra State Board Class 8 Science textbook ready. What would you like to understand today?',
    citation: 'Context: Science • Class 8 • Chapter 4 (Current Electricity)',
  },
];

export const VOICE_SAMPLES = {
  Marathi: {
    student: 'Can you explain resistance in simple Marathi?',
    ai: 'नक्की! Resistance म्हणजे विद्युत प्रवाहाला होणारा विरोध. जसं अरुंद रस्त्यावर गाड्या हळू जातात, तसेच बारीक तारेतून इलेक्ट्रॉन हळू वाहतात आणि उष्णता तयार होते.',
  },
  English: {
    student: 'What is the difference between a conductor and an insulator?',
    ai: 'Great question! Conductors like copper let electric current pass through easily because they have free electrons. Insulators like rubber block current because their electrons are tightly held.',
  },
  Hindi: {
    student: 'विद्युत प्रतिरोध को आसान हिन्दी में समझाओ।',
    ai: 'बिल्कुल! विद्युत प्रतिरोध का मतलब है बिजली के बहाव में आने वाली रुकावट। ताँबे के तार में रुकावट कम होती है, इसलिए करंट आसानी से बहता है।',
  },
};

export const WEEKLY_STUDY_DATA = [
  { day: 'Mon', minutes: 35 },
  { day: 'Tue', minutes: 50 },
  { day: 'Wed', minutes: 40 },
  { day: 'Thu', minutes: 65 },
  { day: 'Fri', minutes: 48 },
  { day: 'Sat', minutes: 72 },
  { day: 'Sun', minutes: 30 },
];
