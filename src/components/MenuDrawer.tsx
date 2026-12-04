import type {User} from 'firebase/auth';
import {
  Crown,
  ExternalLink,
  History,
  LogOut,
  RotateCcw,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import {SavedProfile} from '../types/sensitivity';

const WHATSAPP_PREMIUM_URL = 'https://wa.me/message/OMQZPRVTUV5WD1';

interface MenuDrawerProps {
  isOpen: boolean;
  user: User;
  savedProfiles: SavedProfile[];
  onClose: () => void;
  onGoToGenerator: () => void;
  onOpenSavedProfile: (profile: SavedProfile) => void;
  onDeleteSavedProfile: (profileId: string) => void;
  onClearAll: () => void;
  onSignOut: () => void;
}

function getSafeAvatarUrl(rawUrl: string | null | undefined): string | null {
  if (!rawUrl || typeof rawUrl !== 'string') return null;
  const trimmed = rawUrl.trim();
  if (trimmed.startsWith('https://') || trimmed.startsWith('http://')) {
    return trimmed;
  }
  return null;
}

export function MenuDrawer({
  isOpen,
  user,
  savedProfiles,
  onClose,
  onGoToGenerator,
  onOpenSavedProfile,
  onDeleteSavedProfile,
  onClearAll,
  onSignOut,
}: MenuDrawerProps) {
  if (!isOpen) return null;

  const safePhoto = getSafeAvatarUrl(user.photoURL);
  const initialLetter = (user.displayName || user.email || 'U').charAt(0).toUpperCase();

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-0 bg-black/70 backdrop-blur-sm"
      />

      <aside
        aria-label="UMP BHAI Menu"
        className="relative z-10 w-full max-w-xs bg-[#0b0f26]/95 border-l border-purple-400/30 backdrop-blur-2xl h-full flex flex-col justify-between p-5 shadow-2xl"
      >
        <div className="space-y-5 overflow-y-auto ump-scroll pr-1">
          <div className="flex items-center justify-between pb-3 border-b border-white/10">
            <div>
              <div className="font-display font-extrabold italic text-lg leading-none">
                <span className="text-white">UMP </span>
                <span className="text-[#9333ea]">BHAI</span>
              </div>
              <div className="text-[11px] italic text-slate-300 mt-0.5">FF India Sensei</div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close menu"
              className="w-9 h-9 rounded-lg border border-white/15 bg-white/5 text-slate-200 hover:text-white flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Signed-in Google User Summary */}
          <div className="ump-glass-field rounded-xl p-3 flex items-center justify-between gap-2.5">
            <div className="flex items-center gap-2.5 min-w-0">
              {safePhoto ? (
                <img
                  src={safePhoto}
                  alt={user.displayName || 'Google account avatar'}
                  referrerPolicy="no-referrer"
                  className="w-9 h-9 rounded-full object-cover border border-purple-400/50 shrink-0"
                />
              ) : (
                <div className="w-9 h-9 rounded-full bg-purple-600/35 border border-purple-400/50 flex items-center justify-center text-xs font-bold text-white shrink-0">
                  {initialLetter}
                </div>
              )}
              <div className="min-w-0">
                <div className="text-xs font-bold text-white truncate">
                  {user.displayName || 'Player'}
                </div>
                <div className="text-[11px] text-slate-400 truncate">{user.email}</div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                onClose();
                onSignOut();
              }}
              aria-label="Sign out"
              title="Sign Out"
              className="w-8 h-8 rounded-lg border border-white/10 bg-white/5 text-slate-300 hover:text-rose-300 flex items-center justify-center shrink-0 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-2">
            <button
              type="button"
              onClick={() => {
                onGoToGenerator();
                onClose();
              }}
              className="ump-glass-field w-full h-11 px-3.5 rounded-xl text-left text-sm font-semibold text-white hover:border-purple-400/60 cursor-pointer"
            >
              Sensitivity Generator
            </button>

            <a
              href={WHATSAPP_PREMIUM_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={onClose}
              className="ump-cta-button w-full h-11 px-3.5 rounded-xl flex items-center justify-between text-left text-sm font-bold text-white cursor-pointer"
            >
              <span className="inline-flex items-center gap-2">
                <Crown className="w-4 h-4 text-amber-300 shrink-0" />
                <span>Buy Premium Sensi</span>
              </span>
              <ExternalLink className="w-4 h-4 opacity-85 shrink-0" />
            </a>

            <button
              type="button"
              onClick={() => {
                onClearAll();
                onClose();
              }}
              className="ump-glass-field w-full h-11 px-3.5 rounded-xl flex items-center gap-2 text-left text-sm font-medium text-slate-300 hover:text-white cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reset Saved Selection</span>
            </button>
          </div>

          <div className="space-y-3 pt-2 border-t border-white/10">
            <div className="flex items-center gap-2 text-xs font-semibold text-purple-300">
              <History className="w-4 h-4" />
              <span>Recent Generated Settings</span>
            </div>

            {savedProfiles.length === 0 ? (
              <p className="text-xs text-slate-400 leading-relaxed">
                No generated settings saved yet. Generate sensitivity for your phone to save it
                automatically here.
              </p>
            ) : (
              <div className="space-y-2">
                {savedProfiles.map((profile) => (
                  <div
                    key={profile.id}
                    className="ump-glass-field rounded-xl p-2.5 flex items-center justify-between gap-2"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        onOpenSavedProfile(profile);
                        onClose();
                      }}
                      className="min-w-0 flex-1 text-left cursor-pointer"
                    >
                      <div className="text-xs font-semibold text-white truncate">
                        {profile.model}
                      </div>
                      <div className="text-[11px] text-slate-400 truncate">
                        {profile.brand} · {profile.gameEdition}
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => onDeleteSavedProfile(profile.id)}
                      aria-label={`Remove ${profile.model}`}
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-rose-400 cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="pt-4 border-t border-white/10 flex items-start gap-2 text-[11px] text-slate-400 leading-relaxed">
          <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
          <span>
            100% safe device-calibrated starting settings. No hacks, modified files, or third-party
            tools.
          </span>
        </div>
      </aside>
    </div>
  );
}
