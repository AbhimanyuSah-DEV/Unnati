import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, GraduationCap, Globe, School, Sparkles } from 'lucide-react';
import { UnnatiLogo } from '../components/UnnatiLogo';
import { BOARDS, STANDARDS, LANGUAGES } from '../data/unnatiData';

export function AuthOnboardingPage({ initialMode = 'login', onComplete, onEducatorLogin, onBackToLanding }) {
  const [mode, setMode] = useState(initialMode); // 'login' | 'register' | 'onboarding'
  const [role, setRole] = useState('student'); // 'student' | 'educator' (frontend demo role selector)
  const [step, setStep] = useState(1);
  const [formError, setFormError] = useState('');

  // Keep mode synced with direct URL hash changes (#login <-> #register)
  useEffect(() => {
    setMode(initialMode);
    setStep(1);
    setFormError('');
  }, [initialMode]);

  const [form, setForm] = useState({
    fullName: 'Aarav Kulkarni',
    email: 'aarav.kulkarni@student.in',
    password: '••••••••',
    confirmPassword: '••••••••',
    rememberMe: true,
    board: 'Maharashtra State Board',
    standard: 'Class 8',
    language: 'English',
    school: 'Vidya Mandir High School, Pune',
  });

  const handleLoginSubmit = (e) => {
    e.preventDefault();
    if (role === 'educator') {
      onEducatorLogin?.();
      return;
    }
    onComplete({
      fullName: form.fullName || 'Aarav Kulkarni',
      firstName: (form.fullName || 'Aarav').split(' ')[0],
      email: form.email || 'aarav.kulkarni@student.in',
      board: form.board,
      standard: form.standard,
      language: form.language,
      school: form.school,
      avatarInitials: (form.fullName || 'AK')
        .split(' ')
        .map((n) => n[0])
        .join('')
        .slice(0, 2)
        .toUpperCase(),
      onboardingComplete: true,
    });
  };

  const handleRegisterSubmit = (e) => {
    e.preventDefault();
    if (!form.fullName.trim()) {
      setFormError('Please enter your full name to continue.');
      return;
    }
    setFormError('');
    setMode('onboarding');
    setStep(1);
  };

  const finishOnboarding = () => {
    const cleanName = form.fullName.trim() || 'Aarav Kulkarni';
    onComplete({
      fullName: cleanName,
      firstName: cleanName.split(' ')[0],
      email: form.email.trim() || 'student@unnati.edu.in',
      board: form.board,
      standard: form.standard,
      language: form.language,
      school: form.school.trim(),
      avatarInitials: cleanName
        .split(' ')
        .map((n) => n[0])
        .join('')
        .slice(0, 2)
        .toUpperCase(),
      onboardingComplete: true,
    });
  };

  const stepLabels = ['Personal', 'Board', 'Standard', 'Language', 'School'];

  return (
    <div className="min-h-screen bg-background grid lg:grid-cols-12">
      {/* Left Branding Panel */}
      <div className="hidden lg:flex lg:col-span-5 bg-primary text-white p-10 xl:p-14 flex-col justify-between relative overflow-hidden">
        <div className="absolute -right-24 -top-24 w-80 h-80 rounded-full bg-white/5" />
        <div className="absolute -left-20 -bottom-24 w-72 h-72 rounded-full bg-light-green/10" />

        <div className="relative z-10 flex items-center justify-between">
          <button type="button" onClick={onBackToLanding} className="focus:outline-none">
            <UnnatiLogo size={36} showWordmark showTagline light />
          </button>
        </div>

        <div className="relative z-10 my-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-[12px] font-semibold mb-5">
            <Sparkles className="w-3.5 h-3.5 text-amber-accent" />
            <span>Personalised Balbharati Companion</span>
          </div>
          <h2 className="text-[34px] xl:text-[40px] font-extrabold leading-[1.12] tracking-tight">
            Learn at your pace, in your language.
          </h2>
          <p className="mt-4 text-[15px] leading-relaxed text-white/80 max-w-md">
            Set up your board and standard once. Every time you log in, Unnati opens straight to your textbooks, AI tutor, and learning progress.
          </p>

          <div className="mt-8 space-y-3">
            {[
              'Official Maharashtra State Board (Class 1 to 12)',
              'Science, Mathematics & English ready inside',
              'AI answers in English, मराठी and हिन्दी',
            ].map((item) => (
              <div key={item} className="flex items-center gap-2.5 text-[14px] text-white/90 font-medium">
                <CheckCircle2 className="w-4 h-4 text-amber-accent shrink-0" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

        <p className="relative z-10 text-[12px] text-white/65">
          “Making quality education accessible, personalised and understandable for every student.”
        </p>
      </div>

      {/* Right Form / Onboarding Panel */}
      <div className="lg:col-span-7 flex flex-col justify-center items-center p-5 sm:p-10">
        <div className="w-full max-w-[480px]">
          <div className="flex items-center justify-between mb-6 lg:hidden">
            <UnnatiLogo size={32} showWordmark />
            <button
              type="button"
              onClick={onBackToLanding}
              className="text-[13px] font-semibold text-primary inline-flex items-center gap-1"
            >
              <ArrowLeft className="w-4 h-4" /> Home
            </button>
          </div>

          <button
            type="button"
            onClick={onBackToLanding}
            className="hidden lg:inline-flex items-center gap-1.5 text-[13px] font-semibold text-text-secondary hover:text-primary mb-6 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to home</span>
          </button>

          {/* LOGIN */}
          {mode === 'login' && (
            <div className="unnati-card p-6 sm:p-8 animate-fade-up">
              <h1 className="text-[26px] font-bold text-text-primary">Welcome back!</h1>
              <p className="text-[14px] text-text-secondary mt-1">
                {role === 'educator'
                  ? 'Sign in to monitor classes, students, and assignments.'
                  : 'Log in to continue learning with Unnati.'}
              </p>

              {/* Demo Role Selector (keeps student auth untouched) */}
              <div className="mt-5 p-1 rounded-[12px] bg-background border border-border grid grid-cols-2 gap-1">
                <button
                  type="button"
                  onClick={() => {
                    setRole('student');
                    setForm((f) => ({ ...f, email: 'aarav.kulkarni@student.in' }));
                  }}
                  className={`h-9 rounded-[9px] text-[13px] font-bold transition-colors ${
                    role === 'student'
                      ? 'bg-primary text-white shadow-sm'
                      : 'text-text-secondary hover:text-primary'
                  }`}
                >
                  Student
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setRole('educator');
                    setForm((f) => ({ ...f, email: 'priya.deshmukh@unnati.edu.in' }));
                  }}
                  className={`h-9 rounded-[9px] text-[13px] font-bold transition-colors ${
                    role === 'educator'
                      ? 'bg-[#1E4E8C] text-white shadow-sm'
                      : 'text-text-secondary hover:text-[#1E4E8C]'
                  }`}
                >
                  Educator
                </button>
              </div>

              <form onSubmit={handleLoginSubmit} className="mt-6 space-y-4">
                <div>
                  <label className="block text-[13px] font-semibold text-text-primary mb-1.5">
                    Email address
                  </label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="unnati-input"
                    placeholder="you@example.com"
                  />
                </div>
                <div>
                  <label className="block text-[13px] font-semibold text-text-primary mb-1.5">
                    Password
                  </label>
                  <input
                    type="password"
                    required
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    className="unnati-input"
                    placeholder="Enter your password"
                  />
                </div>

                <div className="flex items-center justify-between text-[13px]">
                  <label className="inline-flex items-center gap-2 text-text-secondary cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.rememberMe}
                      onChange={(e) => setForm({ ...form, rememberMe: e.target.checked })}
                      className="rounded border-border text-primary focus:ring-primary/20"
                    />
                    <span>Remember me</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => alert('Password reset link sent to your email (demo).')}
                    className="font-semibold text-primary hover:underline"
                  >
                    Forgot password?
                  </button>
                </div>

                <button type="submit" className="unnati-btn-primary w-full mt-2">
                  <span>{role === 'educator' ? 'Enter Educator Dashboard' : 'Login'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>

              <p className="mt-6 text-center text-[13.5px] text-text-secondary">
                New to Unnati?{' '}
                <button
                  type="button"
                  onClick={() => setMode('register')}
                  className="font-bold text-primary hover:underline"
                >
                  Create account
                </button>
              </p>
            </div>
          )}

          {/* REGISTER */}
          {mode === 'register' && (
            <div className="unnati-card p-6 sm:p-8 animate-fade-up">
              <h1 className="text-[26px] font-bold text-text-primary">Create student account</h1>
              <p className="text-[14px] text-text-secondary mt-1">
                Start your personalised AI learning journey in under a minute.
              </p>

              <form onSubmit={handleRegisterSubmit} className="mt-6 space-y-4">
                <div>
                  <label className="block text-[13px] font-semibold text-text-primary mb-1.5">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={form.fullName}
                    onChange={(e) => {
                      setForm({ ...form, fullName: e.target.value });
                      if (formError) setFormError('');
                    }}
                    className="unnati-input"
                    placeholder="e.g. Aarav Kulkarni"
                  />
                  {formError && (
                    <p className="text-[12px] font-semibold text-red-600 mt-1">{formError}</p>
                  )}
                </div>
                <div>
                  <label className="block text-[13px] font-semibold text-text-primary mb-1.5">
                    Email address
                  </label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="unnati-input"
                    placeholder="you@example.com"
                  />
                </div>
                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[13px] font-semibold text-text-primary mb-1.5">
                      Password
                    </label>
                    <input
                      type="password"
                      required
                      value={form.password}
                      onChange={(e) => setForm({ ...form, password: e.target.value })}
                      className="unnati-input"
                    />
                  </div>
                  <div>
                    <label className="block text-[13px] font-semibold text-text-primary mb-1.5">
                      Confirm Password
                    </label>
                    <input
                      type="password"
                      required
                      value={form.confirmPassword}
                      onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                      className="unnati-input"
                    />
                  </div>
                </div>

                <button type="submit" className="unnati-btn-primary w-full mt-2">
                  <span>Continue to Profile Setup</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>

              <p className="mt-6 text-center text-[13.5px] text-text-secondary">
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => setMode('login')}
                  className="font-bold text-primary hover:underline"
                >
                  Login
                </button>
              </p>
            </div>
          )}

          {/* 5-STEP STUDENT PROFILE SETUP */}
          {mode === 'onboarding' && (
            <div className="unnati-card p-6 sm:p-8 animate-fade-up">
              {/* Step Indicator */}
              <div className="flex items-center justify-between gap-1 mb-6">
                {stepLabels.map((label, idx) => {
                  const num = idx + 1;
                  const active = step === num;
                  const done = step > num;
                  return (
                    <div key={label} className="flex-1 flex flex-col items-center">
                      <div
                        className={`w-8 h-8 rounded-full text-[12px] font-bold flex items-center justify-center transition-colors ${
                          done
                            ? 'bg-primary text-white'
                            : active
                            ? 'bg-light-green text-primary ring-2 ring-primary'
                            : 'bg-background text-text-secondary border border-border'
                        }`}
                      >
                        {done ? <CheckCircle2 className="w-4 h-4" /> : num}
                      </div>
                      <span
                        className={`text-[10.5px] mt-1 font-semibold ${
                          active ? 'text-primary' : 'text-text-secondary'
                        }`}
                      >
                        {label}
                      </span>
                    </div>
                  );
                })}
              </div>

              {step === 1 && (
                <div>
                  <h2 className="text-[22px] font-bold text-text-primary">Confirm personal details</h2>
                  <p className="text-[13.5px] text-text-secondary mt-1">
                    So Unnati can greet you and personalise your study dashboard.
                  </p>
                  <div className="mt-5 space-y-4">
                    <div>
                      <label className="block text-[13px] font-semibold mb-1.5">Full Name</label>
                      <input
                        className="unnati-input"
                        value={form.fullName}
                        onChange={(e) => {
                          setForm({ ...form, fullName: e.target.value });
                          if (formError) setFormError('');
                        }}
                      />
                      {formError && (
                        <p className="text-[12px] font-semibold text-red-600 mt-1">{formError}</p>
                      )}
                    </div>
                    <div>
                      <label className="block text-[13px] font-semibold mb-1.5">Email</label>
                      <input
                        className="unnati-input"
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                      />
                    </div>
                  </div>
                </div>
              )}

              {step === 2 && (
                <div>
                  <h2 className="text-[22px] font-bold text-text-primary">Select your board</h2>
                  <p className="text-[13.5px] text-text-secondary mt-1">
                    Saved permanently—you won’t need to pick this again.
                  </p>
                  <div className="mt-5 space-y-2.5">
                    {BOARDS.map((b) => {
                      const selected = form.board === b.name;
                      return (
                        <button
                          key={b.id}
                          type="button"
                          disabled={!b.available}
                          onClick={() => setForm({ ...form, board: b.name })}
                          className={`w-full p-4 rounded-[14px] border text-left flex items-center justify-between transition-all ${
                            !b.available
                              ? 'opacity-50 cursor-not-allowed bg-background border-border'
                              : selected
                              ? 'border-primary bg-light-green/50 ring-1 ring-primary'
                              : 'border-border bg-surface hover:border-primary/50'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-light-green text-primary flex items-center justify-center">
                              <GraduationCap className="w-5 h-5" />
                            </div>
                            <div>
                              <p className="font-bold text-[14.5px] text-text-primary">{b.name}</p>
                              <p className="text-[12px] text-text-secondary">{b.desc}</p>
                            </div>
                          </div>
                          {selected && <CheckCircle2 className="w-5 h-5 text-primary shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {step === 3 && (
                <div>
                  <h2 className="text-[22px] font-bold text-text-primary">Select your standard</h2>
                  <p className="text-[13.5px] text-text-secondary mt-1">
                    Choose your current class (Class 1 to Class 12).
                  </p>
                  <div className="mt-5 grid grid-cols-3 sm:grid-cols-4 gap-2.5">
                    {STANDARDS.map((std) => {
                      const selected = form.standard === std;
                      return (
                        <button
                          key={std}
                          type="button"
                          onClick={() => setForm({ ...form, standard: std })}
                          className={`h-11 rounded-[12px] border text-[13.5px] font-bold transition-all ${
                            selected
                              ? 'bg-primary text-white border-primary shadow-sm'
                              : 'bg-surface text-text-primary border-border hover:border-primary/50'
                          }`}
                        >
                          {std}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {step === 4 && (
                <div>
                  <h2 className="text-[22px] font-bold text-text-primary">Preferred AI language</h2>
                  <p className="text-[13.5px] text-text-secondary mt-1">
                    You can always switch this anytime while reading or chatting.
                  </p>
                  <div className="mt-5 space-y-2.5">
                    {LANGUAGES.map((l) => {
                      const selected = form.language === l.code;
                      return (
                        <button
                          key={l.code}
                          type="button"
                          onClick={() => setForm({ ...form, language: l.code })}
                          className={`w-full p-4 rounded-[14px] border flex items-center justify-between transition-all ${
                            selected
                              ? 'border-primary bg-light-green/50 ring-1 ring-primary'
                              : 'border-border bg-surface hover:border-primary/50'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-light-blue text-[#1E4E8C] flex items-center justify-center">
                              <Globe className="w-5 h-5" />
                            </div>
                            <div className="text-left">
                              <p className="font-bold text-[15px] text-text-primary">{l.native}</p>
                              <p className="text-[12px] text-text-secondary">{l.code}</p>
                            </div>
                          </div>
                          {selected && <CheckCircle2 className="w-5 h-5 text-primary" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {step === 5 && (
                <div>
                  <h2 className="text-[22px] font-bold text-text-primary">School name (optional)</h2>
                  <p className="text-[13.5px] text-text-secondary mt-1">
                    Add your school to complete your student profile.
                  </p>
                  <div className="mt-5">
                    <label className="block text-[13px] font-semibold mb-1.5">School Name</label>
                    <div className="relative">
                      <School className="w-4 h-4 text-text-secondary absolute left-3.5 top-3.5" />
                      <input
                        className="unnati-input pl-10"
                        value={form.school}
                        onChange={(e) => setForm({ ...form, school: e.target.value })}
                        placeholder="Optional — you can skip this"
                      />
                    </div>
                  </div>
                  <div className="mt-5 p-4 rounded-[14px] bg-light-green/50 border border-primary/20 text-[13px] space-y-1">
                    <p className="font-bold text-primary">Profile Summary</p>
                    <p className="text-text-primary">
                      {form.fullName} • {form.board} • {form.standard}
                    </p>
                    <p className="text-text-secondary">AI Language: {form.language}</p>
                  </div>
                </div>
              )}

              {/* Navigation Buttons */}
              <div className="mt-7 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => (step === 1 ? setMode('register') : setStep(step - 1))}
                  className="unnati-btn-secondary h-11 px-4"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back</span>
                </button>
                {step < 5 ? (
                  <button
                    type="button"
                    onClick={() => {
                      if (step === 1 && !form.fullName.trim()) {
                        setFormError('Please enter your full name to continue.');
                        return;
                      }
                      setFormError('');
                      setStep(step + 1);
                    }}
                    className="unnati-btn-primary h-11 px-6"
                  >
                    <span>Next</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={finishOnboarding}
                    className="unnati-btn-primary h-11 px-6"
                  >
                    <span>Complete Setup</span>
                    <CheckCircle2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
