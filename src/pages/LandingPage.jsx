import React from 'react';
import {
  BookOpen,
  Sparkles,
  Languages,
  Mic,
  ArrowRight,
  CheckCircle2,
  MessageSquare,
  GraduationCap,
} from 'lucide-react';
import { UnnatiLogo } from '../components/UnnatiLogo';

const FEATURES = [
  {
    icon: BookOpen,
    title: 'Digital Textbooks',
    desc: 'Read official Maharashtra State Board Balbharati textbooks in a clean, distraction-free workspace.',
    bg: '#DDF2E7',
    color: '#176B50',
  },
  {
    icon: Sparkles,
    title: 'AI-Powered Doubt Solving',
    desc: 'Highlight any paragraph to get instant simple explanations, stories, summaries, and real-life examples.',
    bg: '#FFEEDC',
    color: '#9A6300',
  },
  {
    icon: Languages,
    title: 'Multilingual Learning',
    desc: 'Switch effortlessly between English, मराठी, and हिन्दी so every concept clicks naturally.',
    bg: '#E8F1FF',
    color: '#1E4E8C',
  },
  {
    icon: Mic,
    title: 'Voice-Based AI Tutor',
    desc: 'Speak your doubts aloud and listen to friendly, step-by-step explanations just like a personal teacher.',
    bg: '#F2EAFE',
    color: '#5B3A8C',
  },
];

const STEPS = [
  {
    num: '01',
    title: 'Choose Your Textbook',
    desc: 'Your board and standard are saved once. Pick Science, Mathematics, or English from your library.',
  },
  {
    num: '02',
    title: 'Learn with Your AI Tutor',
    desc: 'Read, highlight tough lines, ask doubts via text or voice, and switch languages anytime.',
  },
  {
    num: '03',
    title: 'Understand, Practice and Grow',
    desc: 'Track chapters completed, revise with summaries, and build a consistent learning streak.',
  },
];

export function LandingPage({ onLogin, onGetStarted }) {
  return (
    <div className="min-h-screen bg-background text-text-primary flex flex-col">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 bg-surface/90 backdrop-blur-md border-b border-border/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[72px] flex items-center justify-between gap-4">
          <a href="#home" className="shrink-0">
            <UnnatiLogo size={34} showWordmark />
          </a>

          <nav className="hidden md:flex items-center gap-8 text-[14px] font-semibold text-text-secondary">
            <a href="#home" className="text-primary hover:text-primary transition-colors">
              Home
            </a>
            <a href="#features" className="hover:text-primary transition-colors">
              Features
            </a>
            <a href="#how-it-works" className="hover:text-primary transition-colors">
              How It Works
            </a>
            <a href="#about" className="hover:text-primary transition-colors">
              About Us
            </a>
          </nav>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={onLogin}
              className="px-4 h-10 rounded-[12px] text-[14px] font-semibold text-text-primary hover:bg-light-green/60 hover:text-primary transition-colors"
            >
              Login
            </button>
            <button
              type="button"
              onClick={onGetStarted}
              className="unnati-btn-primary h-10 px-4 sm:px-5 text-[14px]"
            >
              <span>Get Started</span>
              <ArrowRight className="w-4 h-4 hidden sm:inline" />
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section id="home" className="relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-16 lg:pt-20 lg:pb-24 grid lg:grid-cols-12 gap-12 items-center">
          {/* Left Column */}
          <div className="lg:col-span-6 animate-fade-up">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-light-green text-primary text-[13px] font-semibold mb-6">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Your Personal AI Learning Companion</span>
            </div>

            <h1 className="text-[40px] sm:text-[52px] lg:text-[58px] font-extrabold leading-[1.08] tracking-[-0.025em] text-text-primary">
              Your Learning Journey,{' '}
              <span className="text-primary">Made Smarter.</span>
            </h1>

            <p className="mt-5 text-[16px] sm:text-[18px] leading-relaxed text-text-secondary max-w-xl">
              Learn from your textbooks, clear your doubts with AI, and explore concepts in the language you understand best.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={onGetStarted}
                className="unnati-btn-primary h-12 px-7 text-[15px] shadow-sm"
              >
                <span>Start Learning</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <a
                href="#features"
                className="unnati-btn-secondary h-12 px-6 text-[15px]"
              >
                Explore Features
              </a>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] text-text-secondary font-medium">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-primary" />
                Personalised learning.
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-primary" />
                Powered by AI.
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-primary" />
                Designed for every student.
              </span>
            </div>
          </div>

          {/* Right Column: Clean Editorial EdTech Illustration */}
          <div className="lg:col-span-6 relative">
            <div className="relative mx-auto max-w-[540px]">
              {/* Soft background halo */}
              <div className="absolute -inset-4 rounded-[32px] bg-gradient-to-br from-light-green/80 via-white to-light-blue/50 blur-xl opacity-80" />

              <div className="relative bg-surface border border-border rounded-[24px] p-5 sm:p-6 shadow-elevated">
                {/* Mock Reader Window Header */}
                <div className="flex items-center justify-between pb-4 border-b border-border">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-light-green text-primary flex items-center justify-center">
                      <BookOpen className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-[13px] font-bold text-text-primary leading-tight">
                        General Science • Class 8
                      </p>
                      <p className="text-[11px] text-text-secondary">Balbharati • Chapter 4, Page 28</p>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-light-green text-primary text-[11px] font-bold">
                    EN • मरा • हिं
                  </span>
                </div>

                {/* Illustrated digital textbook content */}
                <div className="mt-4 grid grid-cols-12 gap-3.5 items-stretch">
                  <div className="col-span-7 rounded-[14px] bg-background border border-border p-4 flex flex-col justify-between">
                    <div>
                      <p className="text-[11px] font-bold text-primary uppercase tracking-wider">
                        4.2 Electrical Resistance
                      </p>
                      <div className="mt-2.5 space-y-1.5">
                        <div className="h-2 rounded-full bg-text-primary/15 w-full" />
                        <div className="h-2 rounded-full bg-text-primary/15 w-11/12" />
                      </div>
                      <div className="mt-3 p-2.5 rounded-lg bg-amber-soft border border-amber-accent/40">
                        <p className="text-[11.5px] font-semibold text-amber-dark leading-snug">
                          “Every conductor offers opposition to the flow of electric current.”
                        </p>
                      </div>
                    </div>
                    <div className="mt-3 inline-flex items-center gap-1.5 text-[11px] font-bold text-primary">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Ask Unnati AI about this</span>
                    </div>
                  </div>

                  {/* AI Companion Card */}
                  <div className="col-span-5 rounded-[14px] bg-primary text-white p-4 flex flex-col justify-between relative overflow-hidden">
                    <div className="absolute -right-5 -bottom-5 w-20 h-20 rounded-full bg-white/10" />
                    <div className="flex items-center gap-1.5 text-[11px] font-bold text-light-green">
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>Unnati AI</span>
                    </div>
                    <p className="text-[12px] leading-snug mt-2 text-white/95 font-medium">
                      Think of resistance like speed-breakers on a road for tiny electrons!
                    </p>
                    <div className="mt-3 flex items-center gap-2 pt-2 border-t border-white/15">
                      <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center">
                        <Mic className="w-3.5 h-3.5 text-white" />
                      </div>
                      <div className="flex items-center gap-0.5 h-4">
                        {[0.5, 0.9, 0.6, 1, 0.7, 0.4].map((h, i) => (
                          <span
                            key={i}
                            className="w-1 rounded-full bg-amber-accent wave-bar"
                            style={{ height: `${h * 16}px`, animationDelay: `${i * 0.12}s` }}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Floating badge strip */}
                <div className="mt-4 flex items-center justify-between gap-2 pt-3 border-t border-border/70">
                  <div className="flex items-center gap-2 text-[12px] font-semibold text-text-primary">
                    <GraduationCap className="w-4 h-4 text-primary" />
                    <span>Maharashtra State Board</span>
                  </div>
                  <div className="text-[12px] font-bold text-primary">Science • Maths • English</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="bg-surface border-y border-border py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto">
            <span className="text-[13px] font-bold uppercase tracking-wider text-primary">
              Core Features
            </span>
            <h2 className="mt-2 text-[30px] sm:text-[38px] font-extrabold tracking-tight text-text-primary">
              Everything you need to learn better.
            </h2>
            <p className="mt-3 text-[15px] sm:text-[16px] text-text-secondary">
              Built around the textbooks you already study from, supercharged with a calm and helpful AI tutor.
            </p>
          </div>

          <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {FEATURES.map((f) => {
              const Icon = f.icon;
              return (
                <div
                  key={f.title}
                  className="unnati-card unnati-card-hover p-6 flex flex-col justify-between"
                >
                  <div>
                    <div
                      className="w-12 h-12 rounded-[14px] flex items-center justify-center"
                      style={{ backgroundColor: f.bg, color: f.color }}
                    >
                      <Icon className="w-6 h-6" strokeWidth={1.9} />
                    </div>
                    <h3 className="mt-5 text-[17px] font-bold text-text-primary">{f.title}</h3>
                    <p className="mt-2 text-[14px] leading-relaxed text-text-secondary">{f.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto">
            <span className="text-[13px] font-bold uppercase tracking-wider text-primary">
              How It Works
            </span>
            <h2 className="mt-2 text-[30px] sm:text-[38px] font-extrabold tracking-tight text-text-primary">
              Simple, guided learning in 3 steps.
            </h2>
          </div>

          <div className="mt-12 grid md:grid-cols-3 gap-6 relative">
            {/* Connecting dashed line on desktop */}
            <div className="hidden md:block absolute top-11 left-[16%] right-[16%] border-t-2 border-dashed border-primary/25 pointer-events-none" />

            {STEPS.map((s) => (
              <div key={s.num} className="relative unnati-card p-7 flex flex-col items-start">
                <div className="w-12 h-12 rounded-full bg-light-green text-primary font-extrabold text-[15px] flex items-center justify-center ring-8 ring-surface">
                  {s.num}
                </div>
                <h3 className="mt-5 text-[19px] font-bold text-text-primary">{s.title}</h3>
                <p className="mt-2 text-[14px] leading-relaxed text-text-secondary">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section id="about" className="pb-16 lg:pb-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto rounded-[24px] bg-primary text-white p-8 sm:p-14 text-center relative overflow-hidden shadow-elevated">
          <div className="absolute -left-16 -top-16 w-64 h-64 rounded-full bg-white/5" />
          <div className="absolute -right-16 -bottom-20 w-72 h-72 rounded-full bg-light-green/10" />
          <div className="relative z-10 max-w-2xl mx-auto">
            <h2 className="text-[28px] sm:text-[40px] font-extrabold leading-tight tracking-tight">
              Start your journey towards smarter learning.
            </h2>
            <p className="mt-4 text-[15px] sm:text-[17px] text-white/85">
              Making quality education accessible, personalised and understandable for every student.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3.5">
              <button
                type="button"
                onClick={onGetStarted}
                className="inline-flex items-center justify-center gap-2 bg-white text-primary font-bold rounded-[12px] px-7 h-12 text-[15px] hover:bg-light-green transition-colors shadow-sm"
              >
                <span>Get Started with Unnati</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-surface border-t border-border py-10 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <UnnatiLogo size={30} showWordmark showTagline />
            <p className="mt-2 text-[12px] text-text-secondary">
              © {new Date().getFullYear()} UNNATI EdTech. Maharashtra State Board (Balbharati) Companion.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[13.5px] font-medium text-text-secondary shrink-0">
            <a href="#home" className="hover:text-primary whitespace-nowrap">Home</a>
            <a href="#features" className="hover:text-primary whitespace-nowrap">Features</a>
            <a href="#how-it-works" className="hover:text-primary whitespace-nowrap">How It Works</a>
            <a href="#about" className="hover:text-primary whitespace-nowrap">Contact</a>
            <a href="#about" className="hover:text-primary whitespace-nowrap">Privacy Policy</a>
            <a href="#about" className="hover:text-primary whitespace-nowrap">Terms</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
