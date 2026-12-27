import React, { useEffect, useState } from 'react';
import {
  Mic,
  MicOff,
  Square,
  RotateCcw,
  MessageSquare,
  FileText,
  Sparkles,
} from 'lucide-react';
import { LANGUAGES, VOICE_SAMPLES } from '../data/unnatiData';

const STATE_CONFIG = {
  IDLE: {
    label: 'Tap to start talking.',
    badge: 'Ready',
    sub: 'Ask about your Science, Maths, or English textbook.',
  },
  LISTENING: {
    label: "I'm listening...",
    badge: 'Listening',
    sub: 'Speak naturally in English, मराठी or हिन्दी.',
  },
  THINKING: {
    label: 'Let me think...',
    badge: 'Thinking',
    sub: 'Checking your Balbharati Class 8 Science chapter.',
  },
  SPEAKING: {
    label: "Here's your explanation...",
    badge: 'Speaking',
    sub: 'Listening to Unnati AI Tutor.',
  },
};

export function VoiceAssistantPage({ user, onLanguageChange, onOpenTutor }) {
  const [voiceState, setVoiceState] = useState('LISTENING');
  const [muted, setMuted] = useState(false);
  const [showTranscript, setShowTranscript] = useState(true);

  const sample = VOICE_SAMPLES[user.language] || VOICE_SAMPLES.Marathi;
  const cfg = STATE_CONFIG[voiceState];

  // Auto-cycle demo flow when started from IDLE
  useEffect(() => {
    if (voiceState === 'THINKING') {
      const t = setTimeout(() => setVoiceState('SPEAKING'), 1600);
      return () => clearTimeout(t);
    }
    return undefined;
  }, [voiceState]);

  const handlePrimaryTap = () => {
    if (voiceState === 'IDLE') setVoiceState('LISTENING');
    else if (voiceState === 'LISTENING') setVoiceState('THINKING');
    else if (voiceState === 'THINKING') setVoiceState('SPEAKING');
    else setVoiceState('IDLE');
  };

  return (
    <div className="min-h-[calc(100vh-140px)] flex flex-col items-center justify-center py-6 px-2 animate-fade-up">
      <div className="w-full max-w-2xl text-center space-y-6">
        {/* Heading */}
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-light-green text-primary text-[12px] font-bold mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Science → Chapter 4 → Current Electricity</span>
          </span>
          <h2 className="text-[32px] sm:text-[40px] font-extrabold tracking-tight text-text-primary leading-tight">
            Talk to Unnati
          </h2>
          <p className="text-[15px] text-text-secondary mt-1.5">
            Ask anything. Learn through conversation.
          </p>
        </div>

        {/* Central Animated Circular Microphone */}
        <div className="py-6 flex flex-col items-center justify-center relative">
          <div className="relative flex items-center justify-center w-56 h-56 sm:w-64 sm:h-64">
            {/* Soft animated rings */}
            {(voiceState === 'LISTENING' || voiceState === 'SPEAKING') && !muted && (
              <>
                <span className="absolute inset-0 rounded-full bg-primary/15 animate-soft-ring" />
                <span
                  className="absolute inset-4 rounded-full bg-primary/20 animate-soft-ring"
                  style={{ animationDelay: '0.7s' }}
                />
              </>
            )}
            {voiceState === 'THINKING' && (
              <span className="absolute inset-5 rounded-full border-4 border-dashed border-primary/40 animate-spin" style={{ animationDuration: '7s' }} />
            )}

            {/* Main Circular Mic Button */}
            <button
              type="button"
              onClick={handlePrimaryTap}
              aria-label={`Voice state: ${voiceState}. Tap to advance.`}
              className={`relative z-10 w-36 h-36 sm:w-40 sm:h-40 rounded-full flex flex-col items-center justify-center text-white shadow-elevated transition-all duration-200 ${
                muted
                  ? 'bg-text-secondary'
                  : voiceState === 'THINKING'
                  ? 'bg-primary animate-thinking'
                  : 'bg-primary hover:bg-primary-hover active:scale-95'
              }`}
            >
              {muted ? (
                <MicOff className="w-12 h-12" strokeWidth={1.8} />
              ) : (
                <Mic className="w-12 h-12" strokeWidth={1.8} />
              )}
              <span className="text-[11px] font-bold uppercase tracking-widest mt-2 text-light-green">
                {muted ? 'Muted' : cfg.badge}
              </span>
            </button>
          </div>

          {/* Dynamic Waveform */}
          <div className="h-10 flex items-center justify-center gap-1.5 mt-1">
            {Array.from({ length: 17 }).map((_, i) => {
              const active = (voiceState === 'LISTENING' || voiceState === 'SPEAKING') && !muted;
              const baseHeights = [22, 34, 48, 65, 88, 60, 95, 72, 100, 70, 90, 56, 82, 60, 42, 30, 20];
              return (
                <span
                  key={i}
                  className={`w-1.5 rounded-full transition-all duration-200 ${
                    active ? 'bg-primary wave-bar' : voiceState === 'THINKING' ? 'bg-amber-accent animate-pulse' : 'bg-border'
                  }`}
                  style={{
                    height: active ? `${Math.max(10, (baseHeights[i] / 100) * 38)}px` : '8px',
                    animationDelay: `${i * 0.08}s`,
                  }}
                />
              );
            })}
          </div>

          {/* State Label */}
          <p className="mt-4 text-[20px] font-bold text-primary">{cfg.label}</p>
          <p className="text-[13px] text-text-secondary mt-0.5">{cfg.sub}</p>

          {/* Interactive State Preview Pills */}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-1.5">
            {['IDLE', 'LISTENING', 'THINKING', 'SPEAKING'].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setVoiceState(st)}
                className={`px-3 py-1 rounded-full text-[11px] font-bold transition-colors ${
                  voiceState === st
                    ? 'bg-primary text-white'
                    : 'bg-surface border border-border text-text-secondary hover:text-primary'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        {/* Voice Controls */}
        <div className="unnati-card p-3 sm:p-4 inline-flex flex-wrap items-center justify-center gap-2 sm:gap-2.5">
          <button
            type="button"
            onClick={() => setVoiceState(voiceState === 'IDLE' ? 'LISTENING' : 'IDLE')}
            className="unnati-btn-primary h-10 px-4 text-[13px]"
          >
            {voiceState === 'IDLE' ? (
              <>
                <Mic className="w-4 h-4" />
                <span>Start</span>
              </>
            ) : (
              <>
                <Square className="w-3.5 h-3.5" fill="currentColor" />
                <span>Stop</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            className={`h-10 px-3.5 rounded-[12px] border text-[13px] font-semibold inline-flex items-center gap-1.5 transition-colors ${
              muted
                ? 'bg-amber-soft border-amber-accent text-amber-dark'
                : 'bg-surface border-border text-text-primary hover:border-primary'
            }`}
          >
            {muted ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            <span>{muted ? 'Unmute' : 'Mute'}</span>
          </button>

          <button
            type="button"
            onClick={() => setVoiceState('SPEAKING')}
            className="h-10 px-3.5 rounded-[12px] border border-border bg-surface text-text-primary hover:border-primary text-[13px] font-semibold inline-flex items-center gap-1.5 transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Replay</span>
          </button>

          <button
            type="button"
            onClick={() => setShowTranscript((v) => !v)}
            className="h-10 px-3.5 rounded-[12px] border border-border bg-surface text-text-primary hover:border-primary text-[13px] font-semibold inline-flex items-center gap-1.5 transition-colors"
          >
            <FileText className="w-4 h-4" />
            <span>{showTranscript ? 'Hide Transcript' : 'Transcript'}</span>
          </button>

          <button
            type="button"
            onClick={onOpenTutor}
            className="h-10 px-3.5 rounded-[12px] border border-border bg-background text-primary hover:bg-light-green text-[13px] font-semibold inline-flex items-center gap-1.5 transition-colors"
          >
            <MessageSquare className="w-4 h-4" />
            <span>Text Chat</span>
          </button>
        </div>

        {/* Language Switcher */}
        <div className="flex items-center justify-center gap-2">
          {LANGUAGES.map((l) => (
            <button
              key={l.code}
              type="button"
              onClick={() => onLanguageChange(l.code)}
              className={`px-3.5 py-1.5 rounded-full text-[12.5px] font-bold transition-colors ${
                user.language === l.code
                  ? 'bg-light-green text-primary border border-primary/30'
                  : 'bg-surface border border-border text-text-secondary hover:text-primary'
              }`}
            >
              {l.native}
            </button>
          ))}
        </div>

        {/* Live Bilingual Transcript */}
        {showTranscript && (
          <div className="unnati-card p-5 text-left space-y-3.5 animate-fade-up">
            <div className="flex items-center justify-between border-b border-border pb-2.5">
              <span className="text-[12.5px] font-bold text-text-primary">Conversation Transcript</span>
              <span className="text-[11.5px] font-semibold text-primary">
                Language: {user.language}
              </span>
            </div>
            <div className="space-y-3 text-[14px]">
              <div className="flex items-start gap-2.5">
                <span className="text-[11px] font-bold uppercase px-2 py-0.5 rounded-full bg-background border border-border text-text-secondary shrink-0 mt-0.5">
                  Student
                </span>
                <p className="text-text-primary font-medium">{sample.student}</p>
              </div>
              <div className="flex items-start gap-2.5">
                <span className="text-[11px] font-bold uppercase px-2 py-0.5 rounded-full bg-light-green text-primary shrink-0 mt-0.5">
                  Unnati
                </span>
                <p className="text-text-primary leading-relaxed">{sample.ai}</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
