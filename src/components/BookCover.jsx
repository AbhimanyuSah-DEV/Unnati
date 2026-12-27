import React, { useState } from 'react';
import { FlaskConical, Calculator, BookOpenText } from 'lucide-react';

export function BookCover({
  subject,
  title,
  standard,
  medium,
  compact = false,
  coverColor,
  board,
  coverImage,
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const showRealCover = Boolean(coverImage) && !imgFailed;
  const pubLabel = board === 'CBSE' ? 'NCERT' : 'Balbharati';
  const palette = {
    Science: {
      bg: coverColor || '#176B50',
      soft: '#DDF2E7',
      badge: 'SCIENCE',
      Icon: FlaskConical,
    },
    Mathematics: {
      bg: coverColor || '#1E4E8C',
      soft: '#E8F1FF',
      badge: 'MATHEMATICS',
      Icon: Calculator,
    },
    English: {
      bg: coverColor || '#5B3A8C',
      soft: '#F2EAFE',
      badge: 'ENGLISH',
      Icon: BookOpenText,
    },
  };
  const cfg = palette[subject] || palette.Science;
  const Icon = cfg.Icon;

  if (compact) {
    if (showRealCover) {
      return (
        <div
          className="w-[82px] h-[110px] rounded-[10px] shrink-0 shadow-sm border border-border overflow-hidden bg-white"
          style={{ backgroundColor: cfg.bg }}
        >
          <img
            src={coverImage}
            alt={`${title} cover`}
            loading="lazy"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover object-top block"
          />
        </div>
      );
    }
    return (
      <div
        className="w-[88px] h-[112px] rounded-[12px] p-2.5 flex flex-col justify-between text-white shrink-0 shadow-sm relative overflow-hidden"
        style={{ backgroundColor: cfg.bg }}
      >
        <div className="absolute -right-4 -top-4 w-16 h-16 rounded-full bg-white/10" />
        <div className="w-7 h-7 rounded-lg bg-white/15 flex items-center justify-center">
          <Icon className="w-4 h-4 text-white" strokeWidth={2} />
        </div>
        <div>
          <p className="text-[8.5px] font-bold tracking-wider text-white/80 uppercase">{standard}</p>
          <p className="text-[9.5px] font-bold leading-tight mt-0.5 line-clamp-2">{title}</p>
        </div>
      </div>
    );
  }

  if (showRealCover) {
    return (
      <div className="h-[220px] rounded-[12px] relative overflow-hidden bg-background border border-border/70 flex items-center justify-center p-2">
        {/* Soft tinted blurred backdrop matching actual cover art */}
        <img
          src={coverImage}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover blur-xl scale-110 opacity-30 pointer-events-none"
        />
        <img
          src={coverImage}
          alt={`${title} textbook cover`}
          loading="lazy"
          onError={() => setImgFailed(true)}
          className="relative z-10 h-full w-auto max-w-full object-contain rounded-[6px] shadow-card"
        />
        <span className="absolute top-2.5 right-2.5 z-20 text-[10px] font-bold px-2 py-0.5 rounded-full bg-surface/90 text-text-primary border border-border/70 shadow-sm">
          {medium}
        </span>
      </div>
    );
  }

  return (
    <div
      className="h-[168px] rounded-[12px] p-4 flex flex-col justify-between text-white relative overflow-hidden"
      style={{ backgroundColor: cfg.bg }}
    >
      <div className="absolute -right-8 -top-8 w-32 h-32 rounded-full bg-white/10" />
      <div className="absolute -left-6 -bottom-10 w-28 h-28 rounded-full bg-white/5" />
      <div className="flex items-center justify-between relative z-10">
        <span className="text-[10px] font-bold tracking-widest uppercase px-2 py-0.5 rounded-full bg-white/15">
          {cfg.badge}
        </span>
        <span className="text-[11px] font-semibold text-white/85">{medium}</span>
      </div>
      <div className="relative z-10 flex items-end justify-between gap-2">
        <div>
          <p className="text-[11px] font-medium text-white/75">{standard} • {pubLabel}</p>
          <h4 className="text-[17px] font-bold leading-snug mt-0.5">{title}</h4>
        </div>
        <div className="w-10 h-10 rounded-xl bg-white/15 backdrop-blur-sm flex items-center justify-center shrink-0">
          <Icon className="w-5 h-5 text-white" strokeWidth={1.9} />
        </div>
      </div>
    </div>
  );
}
