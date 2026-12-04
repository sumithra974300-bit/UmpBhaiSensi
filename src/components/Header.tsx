import {Menu, X} from 'lucide-react';

interface HeaderProps {
  isMenuOpen: boolean;
  onToggleMenu: () => void;
  onLogoClick: () => void;
}

export function Header({isMenuOpen, onToggleMenu, onLogoClick}: HeaderProps) {
  return (
    <header className="relative z-30 w-full">
      <div className="max-w-xl mx-auto px-4 sm:px-6 pt-4 pb-3 flex items-center justify-between">
        <button
          type="button"
          onClick={onLogoClick}
          className="flex items-center gap-3 text-left cursor-pointer group focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-purple-400 rounded-xl"
        >
          {/* Crosshair Target Logo Icon matching reference */}
          <svg
            viewBox="0 0 40 40"
            className="w-9 h-9 sm:w-10 sm:h-10 shrink-0 text-[#8b5cf6] group-hover:text-[#a855f7] transition-colors"
            fill="none"
            aria-hidden="true"
          >
            <circle cx="20" cy="20" r="12" stroke="currentColor" strokeWidth="3.2" />
            <circle cx="20" cy="20" r="3.2" fill="currentColor" />
            <path
              d="M20 3V10M20 30V37M3 20H10M30 20H37"
              stroke="currentColor"
              strokeWidth="3.2"
              strokeLinecap="round"
            />
          </svg>

          <div className="flex flex-col">
            <div className="font-display font-extrabold italic tracking-tight text-2xl sm:text-[28px] leading-none">
              <span className="text-white">UMP </span>
              <span className="text-[#9333ea]">BHAI</span>
            </div>
            <span className="text-[11px] sm:text-xs italic text-slate-300/90 tracking-wide mt-0.5">
              FF India Sensei
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={onToggleMenu}
          aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={isMenuOpen}
          className="w-11 h-11 rounded-xl border border-indigo-300/25 bg-[#121735]/75 hover:border-purple-400/60 text-white flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-400"
        >
          {isMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Subtle luminous purple/blue divider line matching reference */}
      <div
        aria-hidden="true"
        className="h-px w-full bg-gradient-to-r from-transparent via-purple-400/75 to-transparent shadow-[0_0_14px_rgba(168,85,247,0.7)]"
      />
    </header>
  );
}
