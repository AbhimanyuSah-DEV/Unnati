import React, { useState, useRef, useEffect } from 'react';
import {
  Sparkles,
  Plus,
  Send,
  Mic,
  Paperclip,
  MessageSquare,
  BookOpen,
} from 'lucide-react';
import {
  CONVERSATION_HISTORY,
  INITIAL_CHAT_MESSAGES,
  TEXTBOOKS,
  LANGUAGES,
} from '../data/unnatiData';

const SUGGESTED_PROMPTS = [
  'Explain a difficult concept',
  'Give me a real-life example',
  'Explain this as a story',
  'Summarise a chapter',
  'Help me solve an exercise',
];

function generateTutorReply(prompt, language, subject) {
  const lower = prompt.toLowerCase();
  if (language === 'Marathi') {
    return {
      heading: 'नक्की! सोप्या मराठीत समजून घेऊया:',
      text: `तुमचा प्रश्न ("${prompt}") ${subject} विषयातील एका महत्त्वाच्या संकल्पनेशी संबंधित आहे. दैनंदिन उदाहरणासह समजल्यास तो लक्षात ठेवणे खूप सोपे होते.`,
      bullets: [
        '१. मुख्य संकल्पना आधी एका वाक्यात समजून घ्या.',
        '२. घरातील किंवा शाळेतील एखाद्या उदाहरणाशी जोडा.',
        '३. परीक्षेसाठी महत्त्वाची सूत्रे आणि व्याख्या अधोरेखित करा.',
      ],
      citation: `Source: ${subject} Balbharati Textbook • Class 8`,
    };
  }
  if (language === 'Hindi') {
    return {
      heading: 'बिल्कुल! इसे आसान हिन्दी में समझते हैं:',
      text: `आपका प्रश्न ("${prompt}") ${subject} की एक महत्वपूर्ण अवधारणा से जुड़ा है। इसे छोटे-छोटे चरणों में समझें:`,
      bullets: [
        '1. सबसे पहले परिभाषा को अपने शब्दों में समझें।',
        '2. इसे रोज़मर्रा के किसी उदाहरण से जोड़ें।',
        '3. अभ्यास के लिए एक छोटा प्रश्न हल करें।',
      ],
      citation: `Source: ${subject} Balbharati Textbook • Class 8`,
    };
  }
  if (lower.includes('story')) {
    return {
      heading: 'Here’s a short story to remember this easily:',
      text: 'Imagine a bustling village road where electrons are bicycle riders carrying lamps to every house. On a wide copper road, they ride effortlessly. On a rocky nichrome road, they pedal hard and warm up the whole street—just like an electric iron!',
      bullets: [
        'Riders = Free electrons (Electric current)',
        'Rocky road = Electrical resistance',
        'Warm street = Heat energy produced',
      ],
      citation: `Source: ${subject} Balbharati • Chapter 4, Page 28`,
    };
  }
  if (lower.includes('example')) {
    return {
      heading: 'Real-life examples from around your home:',
      text: 'Textbook ideas show up everywhere once you notice them:',
      bullets: [
        'Electric toaster & iron coils glow red-hot due to high resistance.',
        'Copper charger cables have low resistance so they stay cool while charging.',
        'Dry cells inside wall clocks maintain steady potential difference.',
      ],
      citation: `Source: ${subject} Balbharati • Chapter 4, Page 28`,
    };
  }
  return {
    heading: 'Step-by-step explanation:',
    text: `Great question! Let’s break down “${prompt}” in a clear, exam-friendly way:`,
    bullets: [
      'Core idea: Electric current is the directed flow of free electrons through a conductor.',
      'Formula: I = Q / t (where I is current in Amperes, Q is charge, and t is time).',
      'Tip: Always write the SI unit clearly to earn full marks in board exams.',
    ],
    citation: `Source: ${subject} Balbharati • Class 8, Chapter 4`,
  };
}

export function AiTutorPage({ user, onLanguageChange, onOpenVoice }) {
  const [selectedBookId, setSelectedBookId] = useState('sci-8');
  const [activeConvId, setActiveConvId] = useState('c1');
  const [messages, setMessages] = useState(INITIAL_CHAT_MESSAGES);
  const [input, setInput] = useState('');
  const endRef = useRef(null);

  const activeBook = TEXTBOOKS.find((b) => b.id === selectedBookId) || TEXTBOOKS[0];

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = (textToSend) => {
    const text = (textToSend ?? input).trim();
    if (!text) return;
    const studentMsg = { id: `u-${Date.now()}`, role: 'student', text };
    const reply = generateTutorReply(text, user.language, activeBook.subject);
    const aiMsg = { id: `a-${Date.now() + 1}`, role: 'ai', ...reply };
    setMessages((prev) => [...prev, studentMsg, aiMsg]);
    setInput('');
  };

  const handleNewChat = () => {
    setMessages([
      {
        id: `init-${Date.now()}`,
        role: 'ai',
        heading: `Hello ${user.firstName}! Ready for a fresh topic?`,
        text: `I’m connected to your ${activeBook.title} (${user.standard}) textbook. Ask anything in ${user.language}!`,
        citation: `Context: ${activeBook.subject} • ${user.standard}`,
      },
    ]);
  };

  return (
    <div className="unnati-card overflow-hidden flex min-h-[calc(100vh-140px)] max-h-[820px] animate-fade-up">
      {/* Left History Sidebar */}
      <aside className="hidden md:flex md:w-[252px] md:shrink-0 border-r border-border bg-surface-low flex-col p-3.5">
        <button
          type="button"
          onClick={handleNewChat}
          className="unnati-btn-primary w-full h-10 text-[13.5px]"
        >
          <Plus className="w-4 h-4" />
          <span>New Conversation</span>
        </button>

        <div className="mt-5 space-y-5 overflow-y-auto flex-1">
          {CONVERSATION_HISTORY.map((group) => (
            <div key={group.group}>
              <p className="text-[11px] font-bold uppercase tracking-wider text-text-secondary px-2 mb-1.5">
                {group.group}
              </p>
              <div className="space-y-1">
                {group.items.map((item) => {
                  const active = activeConvId === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveConvId(item.id)}
                      className={`w-full text-left px-2.5 py-2 rounded-[10px] flex items-start gap-2.5 transition-colors ${
                        active
                          ? 'bg-light-green text-primary'
                          : 'text-text-secondary hover:bg-background hover:text-text-primary'
                      }`}
                    >
                      <MessageSquare className="w-4 h-4 mt-0.5 shrink-0" />
                      <div className="min-w-0">
                        <p className="text-[13px] font-semibold truncate">{item.title}</p>
                        <p className="text-[11px] opacity-80 truncate">
                          {item.subject} • {item.chapter}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </aside>

      {/* Main Chat Panel */}
      <div className="flex-1 min-w-0 flex flex-col bg-surface">
        {/* Chat Context Header */}
        <div className="px-4 sm:px-6 py-3.5 border-b border-border flex flex-wrap items-center justify-between gap-3 bg-surface">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-light-green text-primary flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-[16px] font-bold text-text-primary leading-tight">
                Unnati AI Tutor
              </h2>
              <p className="text-[12px] text-text-secondary truncate">
                Your personal companion for understanding every concept.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative flex items-center">
              <BookOpen className="w-3.5 h-3.5 text-primary absolute left-2.5 pointer-events-none" />
              <select
                aria-label="Switch textbook context"
                value={selectedBookId}
                onChange={(e) => setSelectedBookId(e.target.value)}
                className="h-9 pl-8 pr-6 rounded-[10px] border border-border bg-background text-[12.5px] font-semibold text-text-primary focus:outline-none focus:border-primary"
              >
                {TEXTBOOKS.slice(0, 3).map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.subject} | {b.standard}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="button"
              onClick={onOpenVoice}
              className="inline-flex items-center gap-1.5 px-3 h-9 rounded-[10px] bg-light-green text-primary text-[12.5px] font-bold hover:bg-primary hover:text-white transition-colors"
            >
              <Mic className="w-4 h-4" />
              <span className="hidden sm:inline">Voice Mode</span>
            </button>
          </div>
        </div>

        {/* Conversation Messages */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 bg-background/40">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.role === 'student' ? 'justify-end' : 'justify-start'}`}
            >
              {msg.role === 'student' ? (
                <div className="max-w-[82%] sm:max-w-[70%] rounded-[16px] rounded-br-[4px] bg-light-green text-on-light-green px-4 py-3 text-[14px] font-medium leading-relaxed shadow-sm">
                  {msg.text}
                </div>
              ) : (
                <div className="max-w-[90%] sm:max-w-[78%] rounded-[16px] rounded-bl-[4px] bg-surface border border-border px-4 py-3.5 shadow-sm space-y-2">
                  {msg.heading && (
                    <p className="text-[14.5px] font-bold text-primary">{msg.heading}</p>
                  )}
                  <p className="text-[14px] text-text-primary leading-relaxed">{msg.text}</p>
                  {msg.bullets && (
                    <ul className="list-disc pl-5 space-y-1 text-[13.5px] text-text-secondary">
                      {msg.bullets.map((b, i) => (
                        <li key={i}>{b}</li>
                      ))}
                    </ul>
                  )}
                  {msg.citation && (
                    <p className="text-[11.5px] font-semibold text-text-secondary pt-2 border-t border-border/70">
                      {msg.citation}
                    </p>
                  )}
                </div>
              )}
            </div>
          ))}
          <div ref={endRef} />

          {/* Suggested Prompts */}
          {messages.length <= 2 && (
            <div className="pt-2">
              <p className="text-[12px] font-bold text-text-secondary mb-2">Suggested prompts</p>
              <div className="flex flex-wrap gap-2">
                {SUGGESTED_PROMPTS.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => sendMessage(p)}
                    className="px-3.5 py-2 rounded-full bg-surface border border-border text-[12.5px] font-semibold text-text-primary hover:border-primary hover:text-primary hover:bg-light-green/40 transition-colors"
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Message Composer */}
        <div className="p-3.5 sm:p-4 border-t border-border bg-surface space-y-2.5">
          {/* Language Switcher Pills */}
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-1.5">
              <span className="text-[11.5px] font-semibold text-text-secondary mr-1">Reply in:</span>
              {LANGUAGES.map((l) => {
                const active = user.language === l.code;
                return (
                  <button
                    key={l.code}
                    type="button"
                    onClick={() => onLanguageChange(l.code)}
                    className={`px-2.5 py-1 rounded-full text-[11.5px] font-bold transition-colors ${
                      active
                        ? 'bg-primary text-white'
                        : 'bg-background text-text-secondary hover:text-primary border border-border'
                    }`}
                  >
                    {l.native}
                  </button>
                );
              })}
            </div>
            <span className="text-[11px] font-medium text-text-secondary">
              {activeBook.subject} • {user.standard} • Chapter 4
            </span>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="flex items-center gap-2 rounded-[16px] border border-border bg-background px-3 py-1.5 focus-within:border-primary focus-within:bg-white focus-within:ring-2 focus-within:ring-primary/15 transition-all"
          >
            <button
              type="button"
              aria-label="Attach textbook page"
              className="w-9 h-9 rounded-lg flex items-center justify-center text-text-secondary hover:text-primary hover:bg-light-green/60 shrink-0"
            >
              <Paperclip className="w-4 h-4" />
            </button>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask your doubt here..."
              className="flex-1 bg-transparent border-0 focus:outline-none text-[14px] text-text-primary placeholder:text-text-secondary/80 h-10"
            />
            <button
              type="button"
              onClick={onOpenVoice}
              aria-label="Switch to voice assistant"
              className="w-9 h-9 rounded-lg flex items-center justify-center text-primary hover:bg-light-green shrink-0 transition-colors"
            >
              <Mic className="w-4 h-4" />
            </button>
            <button
              type="submit"
              aria-label="Send message"
              className="w-10 h-10 rounded-[12px] bg-primary text-white hover:bg-primary-hover flex items-center justify-center shrink-0 transition-colors"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
