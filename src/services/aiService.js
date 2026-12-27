// Simulated multilingual AI service decoupled from UI components.
// Ready to swap with a real Gemini / backend API endpoint in production.

import { AI_RESPONSES_BY_MODE } from '../data/unnatiData.js';
import { detectLanguageMix } from './geminiClient.js';
import { evaluateQueryGuardrail } from './guardrails.js';

export function getPageExplanation({ mode = 'simple', language = 'English', subject = 'Science', page = 28, chapterTitle = '' }) {
  const pack = AI_RESPONSES_BY_MODE[language] || AI_RESPONSES_BY_MODE.English;

  if (subject === 'Mathematics') {
    if (/triangle|altitude|median/i.test(chapterTitle)) {
      const triPack = {
        simple: {
          title: 'Altitudes & Medians of a Triangle:',
          body: 'An altitude measures a triangle’s straight height (90° to the base), while a median joins a vertex to the exact midpoint of the opposite side.',
          bullets: [
            'All 3 altitudes meet at one point called the orthocentre (O).',
            'All 3 medians meet at one point called the centroid (G).',
            'The centroid divides every median in the exact ratio 2 : 1.',
          ],
        },
        story: {
          title: 'Balancing a Cardboard Triangle:',
          body: 'Draw all 3 medians on a cardboard triangle and mark where they cross (the centroid G). You can literally balance the entire triangle on the tip of your pencil right at G!',
          bullets: ['Midpoint = exact half of a side', 'Median = vertex to midpoint', 'Centroid G = perfect balance point'],
        },
        example: {
          title: 'Where triangles appear around you:',
          body: 'Geometry helps engineers build super-strong structures:',
          bullets: [
            'Roof trusses and bridges use triangular beams for strength.',
            'A carpenter’s set-square measures exact 90° altitudes.',
            'Pizza slices balanced on one finger demonstrate centroids.',
          ],
        },
        summary: {
          title: `Altitudes & Medians (Page ${page}):`,
          body: 'Key exam points from your Balbharati Mathematics chapter:',
          bullets: [
            'Altitude = perpendicular segment from vertex to opposite side.',
            'Median = segment joining vertex to midpoint of opposite side.',
            'Orthocentre = meeting point of altitudes; Centroid = meeting point of medians.',
          ],
        },
      };
      return triPack[mode] || triPack.simple;
    }
    const mathPack = {
      English: {
        simple: {
          title: 'Let’s make this equation super simple...',
          body: 'A linear equation is like a balanced weighing scale—whatever you do to one side, do the exact same thing to the other!',
          bullets: [
            'To isolate x, move constant numbers to the right side and flip their sign.',
            'Division undoes multiplication; subtraction undoes addition.',
            'Always plug your answer back in to verify Left Side = Right Side.',
          ],
        },
        story: {
          title: 'The Balanced Fruit Cart Story:',
          body: 'Imagine a shopkeeper holding a perfectly balanced scale. One side has 2 mystery mango bags and a 3 kg weight; the other has 11 kg. Remove 3 kg from both sides (8 kg left), then split by 2—each bag is exactly 4 kg!',
          bullets: ['Equation: 2x + 3 = 11', 'Subtract 3 → 2x = 8', 'Divide by 2 → x = 4'],
        },
        example: {
          title: 'Where linear equations appear in daily life:',
          body: 'You use algebra without even realizing it!',
          bullets: [
            'Finding how many notebooks you can buy with ₹200 after buying a pen.',
            'Calculating travel time when speed and distance are known.',
            'Splitting a group snack bill equally among friends.',
          ],
        },
        summary: {
          title: `Maths Page ${page} Key Takeaways:`,
          body: 'Core rules from your Balbharati Mathematics textbook:',
          bullets: [
            'Linear equations have degree 1 (highest power of variable is 1).',
            'Maintain balance by performing the same operation on both sides.',
            'Check your solution by substituting the value into the original equation.',
          ],
        },
      },
      Marathi: {
        simple: {
          title: 'हे समीकरण अगदी सोप्या पद्धतीने सोडवूया...',
          body: 'एकचल रेषीय समीकरण म्हणजे समतोल तराजू आहे. एका बाजूला जी क्रिया करतो, तीच दुसऱ्या बाजूला करणे आवश्यक आहे.',
          bullets: [
            'x एकटा ठेवण्यासाठी संख्या दुसऱ्या बाजूला नेऊन चिन्ह बदला.',
            'बेरीज ↔ वजाबाकी आणि गुणाकार ↔ भागाकार.',
            'उत्तर बरोबर आहे का ते तपासून पहा.',
          ],
        },
      },
      Hindi: {
        simple: {
          title: 'आइए इस समीकरण को आसान तरीके से समझें...',
          body: 'रैखिक समीकरण एक संतुलित तराज़ू जैसा है। एक तरफ़ जो बदलाव करते हैं, वही दूसरी तरफ़ भी करें।',
          bullets: [
            'x का मान निकालने के लिए संख्या को दूसरी ओर ले जाकर चिन्ह बदलें।',
            'जोड़ का उल्टा घटाव और गुणा का उल्टा भाग होता है।',
            'बायाँ पक्ष = दायाँ पक्ष रखकर उत्तर जाँचें।',
          ],
        },
      },
    };
    const langEntry = mathPack[language] || mathPack.English;
    return langEntry[mode] || langEntry.simple || mathPack.English.simple;
  }

  if (subject === 'English') {
    const engPack = {
      English: {
        simple: {
          title: 'Poem & Passage Made Easy:',
          body: 'Focus on the main feeling the author wants to share, then notice the imagery (word pictures) and rhyming words.',
          bullets: [
            'Identify the central theme in one simple sentence.',
            'Look for poetic devices like simile, metaphor, or alliteration.',
            'Write appreciation notes in 3 short parts: Title/Poet, Theme, and Lines you like.',
          ],
        },
        story: {
          title: 'Visualise the scene like a short film:',
          body: 'Close your eyes as you read the stanza aloud. Picture the characters, the weather, and the lesson they discover by the end of the journey.',
          bullets: ['Beginning: Setting & challenge', 'Middle: Turning point', 'Ending: Moral & takeaway'],
        },
        example: {
          title: 'Using new vocabulary in real life:',
          body: 'Try speaking one new textbook word during dinner or in a WhatsApp message to remember it forever.',
          bullets: ['Write 1 synonym and 1 antonym next to each new word.', 'Make one personal sentence using the phrase.'],
        },
        summary: {
          title: `English Page ${page} Key Takeaways:`,
          body: 'Quick exam-ready highlights:',
          bullets: [
            'Understand the core message and speaker’s tone.',
            'Highlight difficult words with their Marathi/Hindi meanings.',
            'Practise writing a 5-sentence summary in your own words.',
          ],
        },
      },
    };
    return (engPack.English[mode] || engPack.English.simple);
  }

  return pack[mode] || pack.simple;
}

export function generateDoubtAnswer({ question, language = 'English', subject = 'Science', page = 28 }) {
  const q = question.trim();
  const guard = evaluateQueryGuardrail(q, { subject, language });
  if (!guard.allowed && guard.reply) {
    return guard.reply;
  }
  const lower = q.toLowerCase();
  const detected = detectLanguageMix(q, language);

  // Mirror Hinglish / Minglish naturally even in offline fallback!
  if (detected.style === 'hinglish') {
    return {
      heading: 'Bilkul! Simple Hinglish me samajhte hain:',
      text: `Tumhara question ("${q}") ${subject} ke ek important topic se related hai. Chalo step-by-step easy language me dekhte hain:`,
      bullets: [
        'Pehle main definition ko apne words me samjho — ratna nahi hai!',
        'Isko ghar ya daily life ke ek example se connect karo.',
        'Exam me full marks ke liye formula aur SI unit clearly likhna.',
      ],
      citation: page ? `Source: ${subject} Balbharati • Class 8, Page ${page}` : `Context: ${subject} • Class 8`,
    };
  }

  if (detected.style === 'minglish') {
    return {
      heading: 'Nakki! Sopya Minglish madhe samjuya:',
      text: `Tumcha prashna ("${q}") ${subject} madhlya ek mahatwachya concept baddal ahe. Step-by-step easy padhatine baghuya:`,
      bullets: [
        'Aadhi mukhya definition sopya shabdat lakshat theva.',
        'Rozchya jivnatlya ekhadya example shi joda.',
        'Exam madhe formula ani SI unit vyavasthit liha.',
      ],
      citation: page ? `Source: ${subject} Balbharati • Class 8, Page ${page}` : `Context: ${subject} • Class 8`,
    };
  }

  if (language === 'Marathi' || detected.style === 'mixed-mr-en') {
    if (lower.includes('photosynthesis') || lower.includes('प्रकाश')) {
      return {
        heading: 'प्रकाशसंश्लेषण (Photosynthesis) सोप्या मराठीत:',
        text: 'हिरव्या वनस्पती सूर्यप्रकाश, पाणी आणि कार्बन डायऑक्साइड वापरून स्वतःचे अन्न (ग्लुकोज) तयार करतात. या क्रियेला प्रकाशसंश्लेषण म्हणतात.',
        bullets: [
          'हरितद्रव्य (Chlorophyll) सूर्यप्रकाश शोषून घेते.',
          'या क्रियेत ऑक्सिजन (O₂) बाहेर पडतो.',
          'वनस्पतींचे पान हे त्यांचे स्वयंपाकघर मानले जाते!',
        ],
        citation: `Source: Science Balbharati • Class 8`,
      };
    }
    return {
      heading: 'नक्की! सोप्या मराठीत समजून घेऊया:',
      text: `तुमचा प्रश्न ("${q}") ${subject} विषयातील पान ${page} शी संबंधित आहे. ही संकल्पना छोट्या मुद्द्यांत अशी समजता येईल:`,
      bullets: [
        'मुख्य व्याख्या एका सोप्या वाक्यात लक्षात ठेवा.',
        'रोजच्या जीवनातील उदाहरणाशी जोडून पहा.',
        'परीक्षेसाठी महत्त्वाची सूत्रे व एकके लिहून ठेवा.',
      ],
      citation: `Source: ${subject} Balbharati • Class 8, Page ${page}`,
    };
  }

  if (language === 'Hindi' || detected.style === 'mixed-hi-en') {
    if (lower.includes('photosynthesis') || lower.includes('प्रकाश')) {
      return {
        heading: 'प्रकाश संश्लेषण (Photosynthesis) आसान हिन्दी में:',
        text: 'हरे पौधे सूरज की रोशनी, पानी और कार्बन डाइऑक्साइड की मदद से अपना भोजन (ग्लूकोज़) बनाते हैं। इस प्रक्रिया को प्रकाश संश्लेषण कहते हैं।',
        bullets: [
          'क्लोरोफ़िल (हरा रंग) सूर्य का प्रकाश सोखता है।',
          'इस प्रक्रिया में ऑक्सीजन (O₂) गैस निकलती है।',
          'पत्तियाँ पौधों की रसोई की तरह काम करती हैं!',
        ],
        citation: `Source: Science Balbharati • Class 8`,
      };
    }
    return {
      heading: 'बिल्कुल! इसे आसान हिन्दी में समझते हैं:',
      text: `आपका प्रश्न ("${q}") ${subject} के पेज ${page} से जुड़ा है। इसे इन आसान चरणों में समझें:`,
      bullets: [
        'सबसे पहले मुख्य परिभाषा को अपने शब्दों में दोहराएँ।',
        'इसे घर या स्कूल के किसी उदाहरण से जोड़कर देखें।',
        'परीक्षा में पूरे अंक पाने के लिए SI मात्रक या चरण साफ़ लिखें।',
      ],
      citation: `Source: ${subject} Balbharati • Class 8, Page ${page}`,
    };
  }

  // Smart topic detection for realistic English offline answers
  if (/^(hi|hello|hey|good morning|good evening)\b/i.test(lower)) {
    return {
      heading: 'Hello! Great to study with you today.',
      text: `Ask me any question from your ${subject} Balbharati textbook, or ask for a story, real-life example, or quick summary!`,
      bullets: [
        'Try: “Explain photosynthesis simply”',
        'Try: “How do I solve 2x + 3 = 11?”',
        'Try: “Give a real-life example of electrical resistance”',
      ],
      citation: `Context: ${subject} Balbharati • Class 8`,
    };
  }

  if (lower.includes('photosynthesis')) {
    return {
      heading: 'Photosynthesis — How Plants Make Food:',
      text: 'Green plants use sunlight, water (from roots), and carbon dioxide (from air) to prepare glucose (food) and release oxygen.',
      bullets: [
        'Chlorophyll (green pigment in leaves) traps sunlight.',
        'Equation: CO₂ + H₂O + Sunlight → Glucose + O₂.',
        'Leaves are called the “food factories” of the plant!',
      ],
      citation: `Source: Science Balbharati • Class 8`,
    };
  }

  if (lower.includes('force') || lower.includes('pressure')) {
    return {
      heading: 'Force and Pressure Explained:',
      text: 'A force is a push or pull that can change an object’s speed, direction, or shape. Pressure is the force applied per unit area.',
      bullets: [
        'Formula: Pressure = Force ÷ Area (SI unit: Pascal, Pa).',
        'Smaller area = higher pressure (that’s why a sharp knife cuts easily!).',
        'School bags have wide straps to spread force over a larger area.',
      ],
      citation: `Source: Science Balbharati • Class 8, Chapter 3`,
    };
  }

  if (lower.includes('resistance') || lower.includes('ohm') || lower.includes('current') || lower.includes('electric')) {
    return {
      heading: 'Electrical Resistance & Current:',
      text: 'Electric current is the directed flow of free electrons. Resistance is how strongly a conductor opposes that flow.',
      bullets: [
        'Wide copper wire = low resistance (electrons flow smoothly).',
        'Thin nichrome wire = high resistance (turns electricity into heat in an iron or toaster).',
        'Current formula: I = Q / t (SI unit: Ampere, A).',
      ],
      citation: `Source: Science Balbharati • Class 8, Chapter 4, Page 28`,
    };
  }

  if (lower.includes('atom') || lower.includes('electron') || lower.includes('proton')) {
    return {
      heading: 'Inside the Atom:',
      text: 'Everything around you is made of tiny particles called atoms. At the center is the nucleus containing protons (+) and neutrons (0), with electrons (−) orbiting outside.',
      bullets: [
        'Protons carry positive charge (+); electrons carry negative charge (−).',
        'In a neutral atom, number of protons = number of electrons.',
        'Most of an atom is actually empty space!',
      ],
      citation: `Source: Science Balbharati • Class 8, Chapter 5`,
    };
  }

  if (lower.includes('linear') || lower.includes('equation') || /2x\s*\+\s*3/.test(lower)) {
    return {
      heading: 'Solving Linear Equations Step-by-Step:',
      text: 'Treat an equation like a balanced weighing scale—whatever you do to one side, do to the other.',
      bullets: [
        'Example: 2x + 3 = 11',
        'Subtract 3 from both sides → 2x = 8',
        'Divide both sides by 2 → x = 4 (Check: 2×4 + 3 = 11 ✓)',
      ],
      citation: `Source: Mathematics Balbharati • Class 8, Chapter 4`,
    };
  }

  if (lower.includes('story')) {
    return {
      heading: 'Here’s a short story to remember this easily:',
      text:
        subject === 'Mathematics'
          ? 'Two friends split a treasure chest using a secret balance scale. Every time they removed the same number of gold coins from both trays, the scale stayed level until they discovered the exact weight of one mystery pouch!'
          : 'Imagine a bustling road where tiny electron cyclists carry light to every house. On a wide copper road, they zoom smoothly. On a rocky nichrome road, they bump and warm up the street—just like an electric iron!',
      bullets: [
        subject === 'Mathematics' ? 'Balance scale = Equals (=) sign' : 'Cyclists = Free electrons (Current)',
        subject === 'Mathematics' ? 'Mystery pouch = Unknown variable (x)' : 'Rocky road = Electrical resistance',
        subject === 'Mathematics' ? 'Same removal = Keeping equation balanced' : 'Warm street = Heat energy produced',
      ],
      citation: `Source: ${subject} Balbharati • Class 8, Page ${page}`,
    };
  }

  if (lower.includes('example')) {
    return {
      heading: 'Real-life examples around you:',
      text: `Here is how this ${subject} idea shows up in everyday life:`,
      bullets:
        subject === 'Mathematics'
          ? [
              'Calculating pocket money savings over several weeks.',
              'Comparing distances, speed, and travel time to school.',
              'Dividing pizzas or notebooks equally among classmates.',
            ]
          : [
              'Electric toaster & iron coils heat up due to high resistance.',
              'Copper charger cables stay cool because of low resistance.',
              'Dry cells inside wall clocks maintain steady potential difference.',
            ],
      citation: `Source: ${subject} Balbharati • Class 8, Page ${page}`,
    };
  }

  if (lower.includes('summari')) {
    return {
      heading: `Quick Summary — ${subject} (Page ${page}):`,
      text: 'Three high-yield revision points for your unit test:',
      bullets:
        subject === 'Mathematics'
          ? [
              'Keep the variable on one side and constants on the other.',
              'Reverse operations step by step while preserving equality.',
              'Verify your final value by substituting back into the equation.',
            ]
          : [
              'Electric current is the directed flow of free electrons (I = Q / t).',
              'Potential difference pushes electrons from negative to positive terminal.',
              'Resistance opposes current flow; thin nichrome wires convert electricity into heat.',
            ],
      citation: `Source: ${subject} Balbharati • Class 8, Page ${page}`,
    };
  }

  return {
    heading: `Step-by-step explanation (${subject}):`,
    text: `Great question! Let’s break down “${q}” clearly for your Class 8 exam:`,
    bullets:
      subject === 'Mathematics'
        ? [
            'Identify what the question asks you to find (name it x).',
            'Form a balanced equation from the given sentences.',
            'Simplify both sides carefully and double-check units.',
          ]
        : [
            'Start with the key definition straight from your Balbharati page.',
            'Connect it to a real object (like a copper wire, dry cell, or bulb).',
            'Include the SI unit or formula whenever writing a board answer.',
          ],
    citation: `Source: ${subject} Balbharati • Class 8, Page ${page}`,
  };
}

export const QUIZ_BANK = {
  Science: [
    {
      id: 's1',
      question: 'What is the directed flow of free electrons through a conductor called?',
      options: ['Electrical resistance', 'Electric current', 'Magnetic field', 'Insulation'],
      answer: 1,
      explanation: 'Electric current is the steady, directed flow of electric charge (free electrons) through a conductor.',
    },
    {
      id: 's2',
      question: 'Which wire material offers HIGH resistance and is used in electric irons?',
      options: ['Copper', 'Aluminium', 'Nichrome', 'Silver'],
      answer: 2,
      explanation: 'Nichrome has high electrical resistance, converting electrical energy into heat energy effectively.',
    },
    {
      id: 's3',
      question: 'What is the SI unit of electric current?',
      options: ['Volt (V)', 'Ohm (Ω)', 'Ampere (A)', 'Watt (W)'],
      answer: 2,
      explanation: 'The SI unit of electric current is the Ampere (A), named after André-Marie Ampère.',
    },
    {
      id: 's4',
      question: 'Inside a standard dry cell, which material acts as the positive terminal?',
      options: ['Zinc container', 'Graphite rod', 'Copper coil', 'Plastic cap'],
      answer: 1,
      explanation: 'The central graphite rod is the positive terminal, while the outer zinc casing is the negative terminal.',
    },
  ],
  Mathematics: [
    {
      id: 'm1',
      question: 'Solve for x:  2x + 3 = 11',
      options: ['x = 3', 'x = 4', 'x = 7', 'x = 5'],
      answer: 1,
      explanation: 'Subtract 3 from both sides: 2x = 8. Divide by 2: x = 4.',
    },
    {
      id: 'm2',
      question: 'What is the cube root of 64?',
      options: ['8', '4', '6', '16'],
      answer: 1,
      explanation: '4 × 4 × 4 = 64, so ∛64 = 4.',
    },
    {
      id: 'm3',
      question: 'When a transversal intersects two parallel lines, corresponding angles are:',
      options: ['Complementary', 'Supplementary', 'Congruent (Equal)', 'Always 90°'],
      answer: 2,
      explanation: 'Corresponding angles formed by a transversal crossing parallel lines are always equal.',
    },
    {
      id: 'm4',
      question: 'Which of the following is a rational number?',
      options: ['√2', 'π', '3/7', '√5'],
      answer: 2,
      explanation: '3/7 can be expressed as p/q where p and q are integers and q ≠ 0.',
    },
  ],
  English: [
    {
      id: 'e1',
      question: 'In “A Time to Believe”, what does the poet encourage us to do?',
      options: ['Fear failure', 'Stay hopeful and trust in new beginnings', 'Ignore others', 'Stop dreaming'],
      answer: 1,
      explanation: 'The poem inspires readers to believe in themselves, stay positive, and cherish everyday wonders.',
    },
    {
      id: 'e2',
      question: 'Identify the figure of speech: “The wind whispered softly through the trees.”',
      options: ['Simile', 'Personification', 'Alliteration', 'Hyperbole'],
      answer: 1,
      explanation: 'Giving the human action “whispered” to the wind is personification.',
    },
    {
      id: 'e3',
      question: 'Choose the correct synonym for “perseverance”.',
      options: ['Laziness', 'Determination', 'Fear', 'Confusion'],
      answer: 1,
      explanation: 'Perseverance means steady determination to keep trying despite difficulty.',
    },
    {
      id: 'e4',
      question: 'In “The Pilgrim”, why did the old man build a bridge across the chasm?',
      options: ['To collect money', 'To help a youth who would follow after him', 'To return home', 'To win a prize'],
      answer: 1,
      explanation: 'He built it selflessly so the younger traveller coming behind him would cross safely.',
    },
  ],
};
