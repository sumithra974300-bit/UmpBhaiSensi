import {ArrowLeft, Check, ChevronDown, Search, Smartphone, X} from 'lucide-react';
import {useEffect, useMemo, useRef, useState} from 'react';
import {getBrandsForPlatform} from '../data/brands';
import {BrandName, DevicePlatform} from '../types/sensitivity';

interface BrandSelectDropdownProps {
  platform: DevicePlatform;
  selectedBrand: BrandName | null;
  onSelectBrand: (brand: BrandName | null) => void;
}

export function BrandSelectDropdown({
  platform,
  selectedBrand,
  onSelectBrand,
}: BrandSelectDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const availableBrands = useMemo(() => getBrandsForPlatform(platform), [platform]);

  const filteredBrands = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return availableBrands;
    return availableBrands.filter(
      (b) =>
        b.name.toLowerCase().includes(q) ||
        b.tagline.toLowerCase().includes(q)
    );
  }, [availableBrands, searchQuery]);

  useEffect(() => {
    if (!isOpen) return;
    const handleOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      window.setTimeout(() => searchInputRef.current?.focus(), 40);
    } else {
      setSearchQuery('');
    }
  }, [isOpen]);

  const handleChoose = (brand: BrandName) => {
    onSelectBrand(brand);
    setIsOpen(false);
  };

  return (
    <div ref={containerRef} className="relative space-y-2.5">
      <div className="flex items-center gap-2.5">
        <Smartphone className="w-5 h-5 text-slate-200 shrink-0" strokeWidth={1.8} />
        <label className="font-display text-[15px] sm:text-base font-bold text-white tracking-tight">
          Select Your Device
        </label>
      </div>

      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        className="ump-glass-field w-full h-[52px] px-4 rounded-2xl flex items-center justify-between gap-3 text-left transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-400"
      >
        <span
          className={`text-sm sm:text-[15px] truncate ${
            selectedBrand ? 'text-white font-medium' : 'text-slate-400'
          }`}
        >
          {selectedBrand ?? 'Device Name'}
        </span>
        <ChevronDown
          className={`w-5 h-5 text-slate-300 shrink-0 transition-transform duration-200 ${
            isOpen ? 'rotate-180 text-purple-300' : ''
          }`}
        />
      </button>

      {isOpen && (
        <div
          role="listbox"
          aria-label="Select mobile phone brand"
          className="absolute left-0 right-0 top-full mt-2 z-50 rounded-2xl border border-purple-400/35 bg-[#0c1028]/95 backdrop-blur-2xl shadow-[0_20px_50px_rgba(0,0,0,0.85)] overflow-hidden"
        >
          <div className="p-2.5 border-b border-white/10 space-y-2">
            <div className="flex items-center justify-between gap-2 px-1">
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="inline-flex items-center gap-1 text-xs font-medium text-slate-300 hover:text-white cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back</span>
              </button>

              {selectedBrand && platform === 'Android' && (
                <button
                  type="button"
                  onClick={() => {
                    onSelectBrand(null);
                    setIsOpen(false);
                  }}
                  className="text-xs font-medium text-purple-300 hover:text-purple-200 cursor-pointer"
                >
                  Clear selection
                </button>
              )}
            </div>

            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search brand..."
                aria-label="Search brand"
                className="w-full h-10 pl-9 pr-8 rounded-xl bg-[#151c42] border border-indigo-300/20 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-purple-400"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          <div className="max-h-60 overflow-y-auto ump-scroll p-1.5 space-y-0.5">
            {filteredBrands.length === 0 ? (
              <div className="py-6 text-center text-xs text-slate-400">
                No matching brand found.
              </div>
            ) : (
              filteredBrands.map((brand) => {
                const isSelected = selectedBrand === brand.name;
                return (
                  <button
                    key={brand.name}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => handleChoose(brand.name)}
                    className={`w-full px-3 py-2.5 min-h-[44px] rounded-xl flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-purple-600/35 text-white border border-purple-400/50'
                        : 'text-slate-200 hover:bg-white/8'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-semibold truncate">{brand.name}</div>
                      <div className="text-[11px] text-slate-400 truncate">{brand.tagline}</div>
                    </div>
                    {isSelected && <Check className="w-4 h-4 text-purple-300 shrink-0" />}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
