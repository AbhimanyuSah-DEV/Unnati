import test from 'node:test';
import assert from 'node:assert/strict';
import { t, TRANSLATIONS } from '../src/i18n/translations.js';
import { detectLanguageMix } from '../src/services/geminiClient.js';
import { generateDoubtAnswer } from '../src/services/aiService.js';

test('t() translates core navigation and interpolates variables across EN/MR/HI', () => {
  assert.equal(t('English', 'nav.dashboard'), 'Dashboard');
  assert.equal(t('Marathi', 'nav.dashboard'), 'डॅशबोर्ड');
  assert.equal(t('Hindi', 'nav.dashboard'), 'डैशबोर्ड');

  assert.equal(t('English', 'hdr.dashboard.title', { name: 'Aarav' }), 'Good Morning, Aarav!');
  assert.equal(t('Marathi', 'hdr.dashboard.title', { name: 'Aarav' }), 'सुप्रभात, Aarav!');
  assert.equal(t('Hindi', 'hdr.dashboard.title', { name: 'Aarav' }), 'सुप्रभात, Aarav!');

  // Missing key falls back cleanly without throwing
  assert.equal(t('Marathi', 'nonexistent.key'), 'nonexistent.key');
});

test('All English translation keys exist in Marathi and Hindi dictionaries', () => {
  const enKeys = Object.keys(TRANSLATIONS.English);
  const mrMissing = enKeys.filter((k) => !(k in TRANSLATIONS.Marathi));
  const hiMissing = enKeys.filter((k) => !(k in TRANSLATIONS.Hindi));
  assert.deepEqual(mrMissing, [], `Missing Marathi keys: ${mrMissing.join(', ')}`);
  assert.deepEqual(hiMissing, [], `Missing Hindi keys: ${hiMissing.join(', ')}`);
});

test('detectLanguageMix() accurately detects Hinglish, Minglish, mixed-script, and pure languages', () => {
  assert.deepEqual(detectLanguageMix('bhaiya force aur pressure kya hota hai simple me samjhao', 'English'), {
    style: 'hinglish',
    isMixed: true,
  });
  assert.deepEqual(detectLanguageMix('resistance mhanje kay sopya bhashet sanga', 'English'), {
    style: 'minglish',
    isMixed: true,
  });
  assert.deepEqual(detectLanguageMix('Force क्या होता है?', 'Hindi'), {
    style: 'mixed-hi-en',
    isMixed: true,
  });
  assert.deepEqual(detectLanguageMix('Resistance म्हणजे काय?', 'Marathi'), {
    style: 'mixed-mr-en',
    isMixed: true,
  });
  assert.deepEqual(detectLanguageMix('Explain electric current simply', 'English'), {
    style: 'English',
    isMixed: false,
  });
  assert.deepEqual(detectLanguageMix('विद्युत प्रवाह म्हणजे काय?', 'Marathi'), {
    style: 'Marathi',
    isMixed: false,
  });
  assert.deepEqual(detectLanguageMix('प्रकाश संश्लेषण क्या है?', 'Hindi'), {
    style: 'Hindi',
    isMixed: false,
  });
});

test('generateDoubtAnswer() mirrors Hinglish, Minglish, and mixed Devanagari offline', () => {
  const hinglish = generateDoubtAnswer({
    question: 'force aur pressure kya hota hai samjhao',
    language: 'English',
    subject: 'Science',
    page: 14,
  });
  assert.match(hinglish.heading, /Hinglish/i);

  const minglish = generateDoubtAnswer({
    question: 'resistance mhanje kay mala samjha',
    language: 'English',
    subject: 'Science',
    page: 23,
  });
  assert.match(minglish.heading, /Minglish/i);

  const mixedHi = generateDoubtAnswer({
    question: 'Force क्या होता है?',
    language: 'English',
    subject: 'Science',
    page: 14,
  });
  assert.match(mixedHi.heading, /हिन्दी/);

  const mixedMr = generateDoubtAnswer({
    question: 'Resistance म्हणजे काय?',
    language: 'Marathi',
    subject: 'Science',
    page: 23,
  });
  assert.match(mixedMr.heading, /मराठीत/);
});
