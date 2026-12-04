import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  Lock,
  ShieldCheck,
  Unlock,
  Zap,
} from 'lucide-react';
import {GameEdition, PhoneDevice} from '../types/sensitivity';

export type SocialChannelId = 'youtube' | 'instagram' | 'telegram';

export interface SocialUnlockState {
  youtube: boolean;
  instagram: boolean;
  telegram: boolean;
}

interface SocialUnlockPageProps {
  selectedDevice: PhoneDevice;
  selectedGame: GameEdition;
  unlockState: SocialUnlockState;
  onMarkChannelCompleted: (channel: SocialChannelId) => void;
  onUnlockContinue: () => void;
  onBack: () => void;
}

interface SocialChannelItem {
  id: SocialChannelId;
  name: string;
  handle: string;
  actionLabel: string;
  doneLabel: string;
  url: string;
  hoverBorderClass: string;
}

const SOCIAL_CHANNELS: SocialChannelItem[] = [
  {
    id: 'youtube',
    name: 'YouTube',
    handle: 'Subscribe to @UmpBhai60',
    actionLabel: 'Subscribe',
    doneLabel: 'Subscribed',
    url: 'https://www.youtube.com/@UmpBhai60',
    hoverBorderClass: 'hover:border-red-500/60',
  },
  {
    id: 'instagram',
    name: 'Instagram',
    handle: 'Follow @monster_x_esports',
    actionLabel: 'Follow',
    doneLabel: 'Followed',
    url: 'https://www.instagram.com/monster_x_esports?jplx=cjZybGd6ZzRhYXg5&utm_source=qr',
    hoverBorderClass: 'hover:border-pink-500/60',
  },
  {
    id: 'telegram',
    name: 'Telegram',
    handle: 'Join t.me/UmpBhai06',
    actionLabel: 'Join',
    doneLabel: 'Joined',
    url: 'https://t.me/UmpBhai06',
    hoverBorderClass: 'hover:border-sky-400/60',
  },
];

function ChannelLogo({id}: {id: SocialChannelId}) {
  if (id === 'youtube') {
    return (
      <svg viewBox="0 0 40 40" className="w-10 h-10 shrink-0" aria-hidden="true">
        <rect x="2" y="7" width="36" height="26" rx="7.5" fill="#FF0000" />
        <path d="M16.5 14.2L26.5 20L16.5 25.8V14.2Z" fill="#FFFFFF" />
      </svg>
    );
  }

  if (id === 'instagram') {
    return (
      <svg viewBox="0 0 40 40" className="w-10 h-10 shrink-0" aria-hidden="true">
        <defs>
          <linearGradient id="ump-ig-grad" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#FD5949" />
            <stop offset="45%" stopColor="#D6249F" />
            <stop offset="100%" stopColor="#285AEB" />
          </linearGradient>
        </defs>
        <rect x="3" y="3" width="34" height="34" rx="9.5" fill="url(#ump-ig-grad)" />
        <rect
          x="9.5"
          y="9.5"
          width="21"
          height="21"
          rx="6"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="2.4"
        />
        <circle cx="20" cy="20" r="5" fill="none" stroke="#FFFFFF" strokeWidth="2.4" />
        <circle cx="26.2" cy="13.8" r="1.5" fill="#FFFFFF" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 40 40" className="w-10 h-10 shrink-0" aria-hidden="true">
      <defs>
        <linearGradient id="ump-tg-grad" x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stopColor="#2AABEE" />
          <stop offset="100%" stopColor="#229ED9" />
        </linearGradient>
      </defs>
      <circle cx="20" cy="20" r="17" fill="url(#ump-tg-grad)" />
      <path
        d="M27.8 13.1L24.9 26.8C24.7 27.8 24.1 28 23.3 27.5L18.9 24.3L16.8 26.3C16.5 26.6 16.3 26.8 15.8 26.8L16.1 22.3L24.4 14.8C24.8 14.5 24.3 14.3 23.8 14.6L13.6 21L9.2 19.6C8.2 19.3 8.2 18.6 9.4 18.2L26.5 11.6C27.3 11.3 28 11.8 27.8 13.1Z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

export function SocialUnlockPage({
  selectedDevice,
  selectedGame,
  unlockState,
  onMarkChannelCompleted,
  onUnlockContinue,
  onBack,
}: SocialUnlockPageProps) {
  const completedCount = SOCIAL_CHANNELS.filter((ch) => unlockState[ch.id]).length;
  const totalCount = SOCIAL_CHANNELS.length;
  const isAllUnlocked = completedCount === totalCount;
  const progressPercent = Math.round((completedCount / totalCount) * 100);

  return (
    <div className="w-full max-w-[460px] mx-auto px-4 py-5 sm:py-8">
      <div className="ump-glass-card rounded-[28px] p-5 sm:p-7 space-y-5">
        {/* Top Row: Back & Step Progress */}
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            className="ump-glass-field h-10 px-3.5 rounded-xl inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-white hover:border-purple-400/60 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>

          <div
            className={`h-9 px-3 rounded-xl border inline-flex items-center gap-1.5 text-xs font-bold tabular-nums transition-colors ${
              isAllUnlocked
                ? 'border-emerald-400/50 bg-emerald-500/15 text-emerald-300'
                : 'border-purple-400/40 bg-purple-500/15 text-purple-200'
            }`}
          >
            {isAllUnlocked ? (
              <Unlock className="w-3.5 h-3.5 shrink-0" />
            ) : (
              <Lock className="w-3.5 h-3.5 shrink-0" />
            )}
            <span>
              {completedCount} / {totalCount} {isAllUnlocked ? 'Unlocked' : 'Completed'}
            </span>
          </div>
        </div>

        {/* Heading & Selected Device Summary */}
        <div className="space-y-2.5 text-center">
          <h1 className="font-display text-xl sm:text-2xl font-extrabold text-white tracking-tight">
            {isAllUnlocked ? 'Sensitivity Unlocked!' : 'Complete 3 Steps to Unlock'}
          </h1>
          <p className="text-xs sm:text-[13px] text-slate-300 leading-relaxed">
            Subscribe on YouTube, follow on Instagram, and join our Telegram channel to unlock your
            device sensitivity.
          </p>

          <div className="ump-glass-field rounded-xl px-3.5 py-2 text-xs text-slate-200 flex items-center justify-center gap-1.5 flex-wrap">
            <span className="font-semibold text-purple-300">{selectedDevice.brand}</span>
            <span className="text-slate-500">·</span>
            <span className="font-semibold text-white">{selectedDevice.model}</span>
            <span className="text-slate-500">·</span>
            <span className="text-slate-300">{selectedGame}</span>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="space-y-1.5">
          <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                isAllUnlocked
                  ? 'bg-gradient-to-r from-emerald-400 to-teal-400'
                  : 'bg-gradient-to-r from-[#7c3aed] via-[#9333ea] to-[#3b82f6]'
              }`}
              style={{width: `${progressPercent}%`}}
            />
          </div>
        </div>

        {/* 3 Required Social Links with Logos */}
        <div className="space-y-3">
          {SOCIAL_CHANNELS.map((channel) => {
            const isDone = unlockState[channel.id];

            return (
              <a
                key={channel.id}
                href={channel.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => onMarkChannelCompleted(channel.id)}
                className={`ump-glass-field rounded-2xl p-3.5 flex items-center justify-between gap-3 transition-all group ${
                  isDone
                    ? 'border-emerald-400/55 bg-emerald-500/10'
                    : `${channel.hoverBorderClass} hover:bg-white/5`
                }`}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <ChannelLogo id={channel.id} />
                  <div className="min-w-0">
                    <div className="font-display text-sm sm:text-[15px] font-bold text-white leading-tight">
                      {channel.name}
                    </div>
                    <div className="text-xs text-slate-300 truncate mt-0.5">{channel.handle}</div>
                  </div>
                </div>

                <span
                  className={`h-9 px-3 rounded-xl inline-flex items-center gap-1.5 text-xs font-bold shrink-0 transition-colors ${
                    isDone
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
                      : 'bg-purple-600/30 text-white border border-purple-400/40 group-hover:bg-purple-600/50'
                  }`}
                >
                  {isDone ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                      <span>{channel.doneLabel}</span>
                    </>
                  ) : (
                    <>
                      <span>{channel.actionLabel}</span>
                      <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                    </>
                  )}
                </span>
              </a>
            );
          })}
        </div>

        {/* Unlock / Generate Best Sensi CTA */}
        <button
          type="button"
          disabled={!isAllUnlocked}
          onClick={onUnlockContinue}
          className={`w-full h-14 px-6 rounded-2xl flex items-center justify-center gap-2.5 font-display font-bold text-sm sm:text-base tracking-tight transition-all ${
            isAllUnlocked
              ? 'ump-cta-button text-white cursor-pointer active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-300'
              : 'border border-indigo-300/20 bg-[#101634]/70 text-slate-400 cursor-not-allowed'
          }`}
        >
          {isAllUnlocked ? (
            <>
              <Zap className="w-5 h-5 fill-white shrink-0" />
              <span>Unlock &amp; Generate Best Sensi</span>
              <ArrowRight className="w-5 h-5 shrink-0" />
            </>
          ) : (
            <>
              <Lock className="w-4 h-4 shrink-0" />
              <span>
                Complete All 3 Links to Unlock ({completedCount}/{totalCount})
              </span>
            </>
          )}
        </button>

        {/* Simple Safety & Optimization Footer */}
        <footer className="pt-1 flex items-center justify-center gap-2 text-xs sm:text-[13px] text-slate-200/90">
          <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
          <span className="whitespace-nowrap">100% Safe &amp; Trusted</span>
          <span className="text-slate-500" aria-hidden="true">
            |
          </span>
          <span className="whitespace-nowrap">Optimized for Free Fire</span>
        </footer>
      </div>
    </div>
  );
}
