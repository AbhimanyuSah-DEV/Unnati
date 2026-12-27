import React, { useState, useRef, useEffect } from 'react';
import {
  Sparkles,
  Plus,
  Send,
  Mic,
  Paperclip,
  MessageSquare,
  BookOpen,
  Volume2,
  VolumeX,
  Trash2,
  Loader2,
} from 'lucide-react';
import { INITIAL_CHAT_MESSAGES, TEXTBOOKS, LANGUAGES } from '../data/unnatiData';
import { generateDoubtAnswer } from '../services/aiService';
import { searchTextbookRag } from '../services/textbookIndexService';
import { callGeminiTutor, isGeminiConfigured } from '../services/geminiClient';
import { evaluateQueryGuardrail } from '../services/guardrails';
import { STORAGE_KEYS, loadJSON, saveJSON } from '../services/storageService';
import { speakText, stopSpeaking } from '../services/voiceService';
import { t } from '../i18n/translations';

const SUGGESTED_PROMPTS = [
  'Explain a difficult concept',
  'Give me a real-life example',
  'Explain this as a story',
  'Summarise a chapter',
  'Help me solve an exercise',
];

const DEFAULT_CONVERSATIONS = [
  {
    id: 'c1',
    title: 'Understanding Resistance',
    subject: 'Science',
    bookId: 'sci-8',
    group: 'Today',
    messages: INITIAL_CHAT_MESSAGES,
  },
  {
    id: 'c2',
    title: 'Solving Linear Equations',
    subject: 'Mathematics',
    bookId: 'math-8',
    group: 'Yesterday',
    messages: [
      {
        id: 'm-math-1',
        role: 'student',
        text: 'How do I solve 2x + 3 = 11?',
      },
      {
        id: 'm-math-2',
        role: 'ai',
        heading: 'Step-by-step equation solution:',
        text: 'Keep the equation balanced like a weighing scale:',
        bullets: [
          'Subtract 3 from both sides: 2x = 8',
          'Divide both sides by 2: x = 4',
          'Check: 2(4) + 3 = 11 ✓',
        ],
        citation: 'Source: Mathematics Balbharati • Class 8, Chapter 4',
      },
    ],
  },
];

export function AiTutorPage({ user, onLanguageChange, onOpenVoice }) {
  const lang = user.language;
  const [conversations, setConversations] = useState(() =>
    loadJSON(STORAGE_KEYS.chats, DEFAULT_CONVERSATIONS)
  );
  const [activeConvId, setActiveConvId] = useState(() => conversations[0]?.id || 'c1');
  const [input, setInput] = useState('');
  const [thinking, setThinking] = useState(false);
  const [speakingMsgId, setSpeakingMsgId] = useState(null);
  const endRef = useRef(null);
  const geminiLive = isGeminiConfigured();

  const activeConv =
    conversations.find((c) => c.id === activeConvId) || conversations[0] || DEFAULT_CONVERSATIONS[0];
  const activeBook = TEXTBOOKS.find((b) => b.id === activeConv.bookId) || TEXTBOOKS[0];

  useEffect(() => {
    saveJSON(STORAGE_KEYS.chats, conversations);
  }, [conversations]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [activeConv?.messages?.length]);

  useEffect(() => {
    return () => stopSpeaking();
  }, []);

  const updateActiveConv = (updater) => {
    setConversations((prev) =>
      prev.map((c) => (c.id === activeConv.id ? updater(c) : c))
    );
  };

  const sendMessage = async (textToSend) => {
    const text = (textToSend ?? input).trim();
    if (!text || thinking) return;
    const studentMsg = { id: `u-${Date.now()}`, role: 'student', text };
    setInput('');
    updateActiveConv((c) => ({
      ...c,
      title: c.messages.length <= 1 ? text.slice(0, 32) : c.title,
      messages: [...c.messages, studentMsg],
    }));

    // Layer 1 Guardrail: block off-topic / unsafe / jailbreak BEFORE RAG or Gemini (zero fake citations!)
    const guard = evaluateQueryGuardrail(text, {
      subject: activeBook.subject,
      language: user.language,
    });
    if (!guard.allowed && guard.reply) {
      const blockedMsg = { id: `a-${Date.now() + 1}`, role: 'ai', ...guard.reply };
      updateActiveConv((c) => ({
        ...c,
        messages: [...c.messages, blockedMsg],
      }));
      return;
    }

    // Retrieve real textbook passages via RAG when PDF exists (never hardcode page: 28!)
    let retrievedPassages = [];
    if (activeBook.pdfUrl) {
      setThinking(true);
      try {
        const rag = await searchTextbookRag(activeBook, text, { topK: 4 });
        retrievedPassages = rag.passages || [];
      } catch {
        retrievedPassages = [];
      }
    }

    let reply = null;
    if (geminiLive) {
      setThinking(true);
      reply = await callGeminiTutor({
        prompt: text,
        language: user.language,
        subject: activeBook.subject,
        standard: user.standard,
        chapterTitle: retrievedPassages[0]?.chapterTitle || '',
        printedPage: retrievedPassages[0]?.printedPage ?? null,
        pdfPage: retrievedPassages[0]?.pdfPage ?? null,
        retrievedPassages,
        ragMode: 'rag',
        mode: 'doubt',
        history: activeConv.messages,
      });
    }
    setThinking(false);

    if (!reply) {
      reply = generateDoubtAnswer({
        question: text,
        language: user.language,
        subject: activeBook.subject,
        page: retrievedPassages[0]?.printedPage ?? null,
      });
      if (retrievedPassages.length > 0) {
        const top = retrievedPassages[0];
        reply.citation = `Verified offline match: ${top.chapterTitle} (${top.printedPage ? `p${top.printedPage}` : `PDF p${top.pdfPage}`})`;
      } else {
        reply.citation = 'Offline guidance (no matching textbook passage retrieved)';
      }
    }

    const aiMsg = { id: `a-${Date.now() + 1}`, role: 'ai', ...reply };
    updateActiveConv((c) => ({
      ...c,
      messages: [...c.messages, aiMsg],
    }));
  };

  const handleNewChat = () => {
    const id = `c-${Date.now()}`;
    const newConv = {
      id,
      title: 'New Study Chat',
      subject: activeBook.subject,
      bookId: activeBook.id,
      group: 'Today',
      messages: [
        {
          id: `init-${Date.now()}`,
          role: 'ai',
          heading: `Hello ${user.firstName}! Ready for a fresh topic?`,
          text: `I’m connected to your ${activeBook.title} (${user.standard}) textbook. Ask anything in ${user.language}!`,
          citation: `Context: ${activeBook.subject} • ${user.standard}`,
        },
      ],
    };
    setConversations((prev) => [newConv, ...prev]);
    setActiveConvId(id);
  };

  const handleDeleteConv = (id, e) => {
    e.stopPropagation();
    setConversations((prev) => {
      const remaining = prev.filter((c) => c.id !== id);
      if (remaining.length === 0) return DEFAULT_CONVERSATIONS;
      if (activeConvId === id) setActiveConvId(remaining[0].id);
      return remaining;
    });
  };

  const handleSwitchBook = (bookId) => {
    const book = TEXTBOOKS.find((b) => b.id === bookId) || TEXTBOOKS[0];
    updateActiveConv((c) => ({ ...c, bookId: book.id, subject: book.subject }));
  };

  const handleToggleSpeak = (msg) => {
    if (speakingMsgId === msg.id) {
      stopSpeaking();
      setSpeakingMsgId(null);
      return;
    }
    const text = `${msg.heading || ''} ${msg.text || ''} ${(msg.bullets || []).join('. ')}`;
    speakText(text, user.language, {
      onStart: () => setSpeakingMsgId(msg.id),
      onEnd: () => setSpeakingMsgId(null),
      onError: () => setSpeakingMsgId(null),
    });
  };

  const groups = Array.from(new Set(conversations.map((c) => c.group || 'Today')));

  return (
    <div className="unnati-card overflow-hidden flex min-h-[calc(100vh-140px)] max-h-[820px] animate-fade-up">
      {/* Left History Sidebar */}
      <aside className="hidden md:flex md:w-[260px] md:shrink-0 border-r border-border bg-surface-low flex-col p-3.5">
        <button
          type="button"
          onClick={handleNewChat}
          className="unnati-btn-primary w-full h-10 text-[13.5px]"
        >
          <Plus className="w-4 h-4" />
          <span>{t(lang, 'tutor.newChat')}</span>
        </button>

        <div className="mt-5 space-y-5 overflow-y-auto flex-1">
          {groups.map((group) => (
            <div key={group}>
              <p className="text-[11px] font-bold uppercase tracking-wider text-text-secondary px-2 mb-1.5">
                {group}
              </p>
              <div className="space-y-1">
                {conversations
                  .filter((c) => (c.group || 'Today') === group)
                  .map((item) => {
                    const active = activeConv.id === item.id;
                    return (
                      <div
                        key={item.id}
                        onClick={() => setActiveConvId(item.id)}
                        className={`w-full text-left px-2.5 py-2 rounded-[10px] flex items-start gap-2.5 cursor-pointer group transition-colors ${
                          active
                            ? 'bg-light-green text-primary'
                            : 'text-text-secondary hover:bg-background hover:text-text-primary'
                        }`}
                      >
                        <MessageSquare className="w-4 h-4 mt-0.5 shrink-0" />
                        <div className="min-w-0 flex-1">
                          <p className="text-[13px] font-semibold truncate">{item.title}</p>
                          <p className="text-[11px] opacity-80 truncate">{item.subject}</p>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => handleDeleteConv(item.id, e)}
                          aria-label="Delete conversation"
                          className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-red-50 hover:text-red-700 transition-opacity"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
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
              <h2 className="text-[16px] font-bold text-text-primary leading-tight flex items-center gap-2">
                <span>{t(lang, 'hdr.tutor.title')}</span>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    geminiLive
                      ? 'bg-primary text-white'
                      : 'bg-background border border-border text-text-secondary'
                  }`}
                >
                  {geminiLive ? t(lang, 'tutor.aiReady') : t(lang, 'tutor.basicMode')}
                </span>
              </h2>
              <p className="text-[12px] text-text-secondary truncate">
                {t(lang, 'tutor.savedNote')}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative flex items-center">
              <BookOpen className="w-3.5 h-3.5 text-primary absolute left-2.5 pointer-events-none" />
              <select
                aria-label="Switch textbook context"
                value={activeBook.id}
                onChange={(e) => handleSwitchBook(e.target.value)}
                className="h-9 py-0 leading-9 pl-8 pr-6 rounded-[10px] border border-border bg-background text-[12.5px] font-semibold text-text-primary focus:outline-none focus:border-primary"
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
              <span className="hidden sm:inline">{t(lang, 'tutor.voiceMode')}</span>
            </button>
          </div>
        </div>

        {/* Conversation Messages */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 bg-background/40">
          {activeConv.messages.map((msg) => (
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
                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-border/70">
                    {msg.citation && (
                      <p className="text-[11.5px] font-semibold text-text-secondary">
                        {msg.citation}
                      </p>
                    )}
                    <button
                      type="button"
                      onClick={() => handleToggleSpeak(msg)}
                      className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11.5px] font-semibold transition-colors shrink-0 ${
                        speakingMsgId === msg.id
                          ? 'bg-primary text-white'
                          : 'text-primary hover:bg-light-green'
                      }`}
                    >
                      {speakingMsgId === msg.id ? (
                        <>
                          <VolumeX className="w-3.5 h-3.5" /> {t(lang, 'reader.stop')}
                        </>
                      ) : (
                        <>
                          <Volume2 className="w-3.5 h-3.5" /> {t(lang, 'reader.listen')}
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
          {thinking && (
            <div className="flex justify-start">
              <div className="rounded-[16px] rounded-bl-[4px] bg-surface border border-border px-4 py-3 shadow-sm flex items-center gap-2 text-[13px] font-semibold text-primary">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Thinking with Gemini AI...</span>
              </div>
            </div>
          )}
          <div ref={endRef} />

          {/* Suggested Prompts */}
          {activeConv.messages.length <= 2 && (
            <div className="pt-2">
              <p className="text-[12px] font-bold text-text-secondary mb-2">{t(lang, 'tutor.suggested')}</p>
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
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-1.5">
              <span className="text-[11.5px] font-semibold text-text-secondary mr-1">{t(lang, 'tutor.replyIn')}</span>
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
              {activeBook.subject} • {user.standard}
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
              placeholder={t(lang, 'tutor.placeholder')}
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
