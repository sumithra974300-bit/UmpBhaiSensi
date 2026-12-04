import {ArrowRight, Gamepad2, ShieldCheck, Zap} from 'lucide-react';
import {BrandName, DevicePlatform, GameEdition, PhoneDevice} from '../types/sensitivity';
import {BrandSelectDropdown} from './BrandSelectDropdown';
import {ModelSelectDropdown} from './ModelSelectDropdown';

interface GeneratorCardProps {
  platform: DevicePlatform;
  selectedBrand: BrandName | null;
  selectedDevice: PhoneDevice | null;
  selectedGame: GameEdition | null;
  catalog: PhoneDevice[];
  validationError: string | null;
  onSelectPlatform: (platform: DevicePlatform) => void;
  onSelectBrand: (brand: BrandName | null) => void;
  onSelectDevice: (device: PhoneDevice | null) => void;
  onSelectGame: (game: GameEdition) => void;
  onGenerate: () => void;
}

export function GeneratorCard({
  platform,
  selectedBrand,
  selectedDevice,
  selectedGame,
  catalog,
  validationError,
  onSelectPlatform,
  onSelectBrand,
  onSelectDevice,
  onSelectGame,
  onGenerate,
}: GeneratorCardProps) {
  return (
    <div className="w-full max-w-[460px] mx-auto px-4 py-5 sm:py-8">
      <div className="ump-glass-card rounded-[28px] p-5 sm:p-7 space-y-5">
        {/* 1. Android / iPhone OS Selection */}
        <div
          role="radiogroup"
          aria-label="Operating System"
          className="grid grid-cols-2 rounded-2xl border border-indigo-300/30 bg-[#0d122c]/70 p-0.5 overflow-hidden"
        >
          <button
            type="button"
            role="radio"
            aria-checked={platform === 'Android'}
            onClick={() => onSelectPlatform('Android')}
            className={`h-12 rounded-[14px] flex items-center justify-center gap-2.5 text-[15px] font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-400 ${
              platform === 'Android'
                ? 'ump-os-active text-white'
                : 'text-white/90 hover:text-white'
            }`}
          >
            {/* Android Robot Icon */}
            <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current shrink-0" aria-hidden="true">
              <path d="M17.6 9.48l1.43-2.48a.5.5 0 00-.87-.5L16.7 9.03a7.95 7.95 0 00-9.4 0L5.84 6.5a.5.5 0 10-.87.5L6.4 9.48A6.97 6.97 0 004 14.5h16a6.97 6.97 0 00-2.4-5.02zM9.5 12.75a.75.75 0 110-1.5.75.75 0 010 1.5zm5 0a.75.75 0 110-1.5.75.75 0 010 1.5zM5 15.5v4a1.5 1.5 0 003 0v-4H5zm11 0v4a1.5 1.5 0 003 0v-4h-3zm-8.5 0h9v5.5a1.5 1.5 0 01-1.5 1.5h-.5v2.5a1.25 1.25 0 01-2.5 0V22.5h-2v2.5a1.25 1.25 0 01-2.5 0V22.5H9a1.5 1.5 0 01-1.5-1.5v-5.5z" />
            </svg>
            <span>Android</span>
          </button>

          <button
            type="button"
            role="radio"
            aria-checked={platform === 'iPhone'}
            onClick={() => onSelectPlatform('iPhone')}
            className={`h-12 rounded-[14px] flex items-center justify-center gap-2.5 text-[15px] font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-400 ${
              platform === 'iPhone'
                ? 'ump-os-active text-white'
                : 'text-white/90 hover:text-white'
            }`}
          >
            {/* Apple Icon */}
            <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current shrink-0" aria-hidden="true">
              <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.08zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
            </svg>
            <span>iPhone</span>
          </button>
        </div>

        {/* 2. Select Your Device (Brand Dropdown) */}
        <BrandSelectDropdown
          platform={platform}
          selectedBrand={selectedBrand}
          onSelectBrand={onSelectBrand}
        />

        {/* 3. Select Your Model (Phone Model Dropdown) */}
        <ModelSelectDropdown
          platform={platform}
          selectedBrand={selectedBrand}
          selectedDevice={selectedDevice}
          catalog={catalog}
          onSelectDevice={onSelectDevice}
        />

        {/* 4. Choose Your Game */}
        <div className="space-y-2.5">
          <div className="flex items-center gap-2.5">
            <Gamepad2 className="w-5 h-5 text-slate-200 shrink-0" strokeWidth={1.8} />
            <span className="font-display text-[15px] sm:text-base font-bold text-white tracking-tight">
              Choose Your Game
            </span>
          </div>

          <div
            role="radiogroup"
            aria-label="Choose Your Game"
            className="grid grid-cols-2 rounded-2xl border border-indigo-300/30 bg-[#101634]/75 divide-x divide-indigo-300/20 overflow-hidden"
          >
            <button
              type="button"
              role="radio"
              aria-checked={selectedGame === 'Free Fire India'}
              onClick={() => onSelectGame('Free Fire India')}
              className={`h-14 px-2.5 flex items-center justify-center gap-2 transition-all cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-purple-400 ${
                selectedGame === 'Free Fire India'
                  ? 'bg-purple-600/35 ring-1 ring-inset ring-purple-400/75 shadow-[inset_0_0_20px_rgba(147,51,234,0.35)]'
                  : 'hover:bg-white/5'
              }`}
            >
              {/* Stylized Red Emblem matching reference */}
              <svg viewBox="0 0 32 32" className="w-6 h-6 shrink-0" fill="none" aria-hidden="true">
                <path
                  d="M7 11.5C11 6.5 21 5 26 9.5C21.5 9.5 18 11 16 13.5C19.5 13 23 14.2 24.5 16.5C20.5 16 17.2 17.5 15.8 20.5C18.5 20.2 21 21 22 23C17.8 23.2 14.5 25 13 28C12.2 24.5 9.8 21.5 6.5 19.5C9.5 18.8 11.2 16.8 11 14.2C9.2 13.8 7.8 12.8 7 11.5Z"
                  fill="#ef4444"
                />
              </svg>
              <span className="text-xs sm:text-[13px] font-semibold text-white">
                Free Fire India
              </span>
            </button>

            <button
              type="button"
              role="radio"
              aria-checked={selectedGame === 'Free Fire MAX'}
              aria-label="Free Fire MAX"
              onClick={() => onSelectGame('Free Fire MAX')}
              className={`h-14 px-2.5 flex items-center justify-center transition-all cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-purple-400 ${
                selectedGame === 'Free Fire MAX'
                  ? 'bg-purple-600/35 ring-1 ring-inset ring-purple-400/75 shadow-[inset_0_0_20px_rgba(147,51,234,0.35)]'
                  : 'hover:bg-white/5'
              }`}
            >
              {/* Stylized FREE FIRE MAX wordmark matching reference */}
              <div className="flex flex-col items-center leading-none select-none">
                <span className="font-display font-extrabold italic text-[13px] sm:text-sm tracking-tight text-white">
                  FREE F<span className="text-amber-400">I</span>RE
                </span>
                <div className="flex items-center gap-1 mt-0.5">
                  <span className="h-[3px] w-3.5 bg-amber-400 rounded-xs" />
                  <span className="font-display font-extrabold italic text-[10px] tracking-wider text-amber-400">
                    MAX
                  </span>
                  <span className="h-[3px] w-3.5 bg-amber-400 rounded-xs" />
                </div>
              </div>
            </button>
          </div>
        </div>

        {/* Inline Validation Feedback */}
        {validationError && (
          <div
            role="alert"
            className="px-3.5 py-2.5 rounded-xl border border-amber-400/40 bg-amber-500/12 text-amber-200 text-xs sm:text-[13px] font-medium text-center"
          >
            {validationError}
          </div>
        )}

        {/* 5. Generate Best Sensi Button */}
        <button
          type="button"
          onClick={onGenerate}
          className="ump-cta-button w-full h-14 px-6 rounded-2xl flex items-center justify-center gap-3 text-white font-display font-bold text-base sm:text-[17px] tracking-tight transition-all cursor-pointer active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-300"
        >
          <Zap className="w-5 h-5 fill-white shrink-0" />
          <span>Generate Best Sensi</span>
          <ArrowRight className="w-5 h-5 shrink-0" />
        </button>

        {/* WhatsApp — Buy Premium Sensi Button */}
        <a
          href="https://wa.me/message/OMQZPRVTUV5WD1"
          target="_blank"
          rel="noopener noreferrer"
          className="ump-glass-field w-full h-12 px-5 rounded-2xl border-emerald-400/40 bg-emerald-500/12 hover:bg-emerald-500/20 hover:border-emerald-400/70 flex items-center justify-center gap-2.5 text-white font-display font-bold text-sm sm:text-[15px] tracking-tight transition-all cursor-pointer active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400"
        >
          <svg viewBox="0 0 24 24" className="w-5 h-5 fill-[#25D366] shrink-0" aria-hidden="true">
            <path d="M20.52 3.48A11.86 11.86 0 0012.06 0C5.5 0 .16 5.34.16 11.9c0 2.1.55 4.15 1.6 5.95L0 24l6.33-1.66a11.88 11.88 0 005.73 1.46h.01c6.56 0 11.9-5.34 11.9-11.9 0-3.18-1.24-6.17-3.45-8.42zM12.07 21.8h-.01a9.86 9.86 0 01-5.03-1.38l-.36-.21-3.76.98 1-3.66-.24-.38a9.84 9.84 0 01-1.51-5.25c0-5.44 4.43-9.87 9.88-9.87 2.64 0 5.12 1.03 6.98 2.9a9.8 9.8 0 012.89 6.98c0 5.44-4.43 9.89-9.84 9.89zm5.42-7.4c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.06 2.88 1.21 3.08.15.2 2.09 3.2 5.06 4.48.71.31 1.26.49 1.69.63.71.22 1.35.19 1.86.12.57-.09 1.76-.72 2.01-1.42.25-.7.25-1.3.17-1.42-.07-.12-.27-.2-.57-.35z" />
          </svg>
          <span>WhatsApp · Buy Premium Sensi</span>
          <ArrowRight className="w-4 h-4 text-emerald-300 shrink-0" />
        </a>

        {/* 6. Simple Safety & Optimization Footer */}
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
