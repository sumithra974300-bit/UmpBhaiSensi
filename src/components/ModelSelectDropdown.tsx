import {ArrowLeft, Check, ChevronDown, Search, X} from 'lucide-react';
import {useEffect, useMemo, useRef, useState} from 'react';
import {filterBrandModels} from '../data/phones';
import {BrandName, DevicePlatform, PhoneDevice} from '../types/sensitivity';

interface ModelSelectDropdownProps {
  platform: DevicePlatform;
  selectedBrand: BrandName | null;
  selectedDevice: PhoneDevice | null;
  catalog: PhoneDevice[];
  onSelectDevice: (device: PhoneDevice | null) => void;
}

export function ModelSelectDropdown({
  platform,
  selectedBrand,
  selectedDevice,
  catalog,
  onSelectDevice,
}: ModelSelectDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const filteredModels = useMemo(() => {
    if (!selectedBrand) return [];
    return filterBrandModels(selectedBrand, searchQuery, platform, catalog);
  }, [selectedBrand, searchQuery, platform, catalog]);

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

  const handleChoose = (device: PhoneDevice) => {
    onSelectDevice(device);
    setIsOpen(false);
  };

  return (
    <div ref={containerRef} className="relative space-y-2.5">
      <div className="flex items-center gap-2.5">
        {/* Dual-phone outline icon matching reference image */}
        <svg
          viewBox="0 0 24 24"
          className="w-5 h-5 text-slate-200 shrink-0"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x="4" y="3" width="9" height="15" rx="2" />
          <path d="M7.5 15h2" />
          <rect x="11" y="7" width="9" height="14" rx="2" fill="#0d1126" />
          <path d="M14.5 18h2" />
        </svg>
        <label className="font-display text-[15px] sm:text-base font-bold text-white tracking-tight">
          Select Your Model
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
            selectedDevice ? 'text-white font-medium' : 'text-slate-400'
          }`}
        >
          {selectedDevice ? selectedDevice.model : 'Select Model'}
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
          aria-label="Select phone model"
          className="absolute left-0 right-0 top-full mt-2 z-50 rounded-2xl border border-purple-400/35 bg-[#0c1028]/95 backdrop-blur-2xl shadow-[0_20px_50px_rgba(0,0,0,0.85)] overflow-hidden"
        >
          {!selectedBrand ? (
            <div className="p-4 text-center space-y-2">
              <p className="text-xs sm:text-sm text-slate-300">
                Please select a device brand in Select Your Device first.
              </p>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="px-3 py-1.5 rounded-lg bg-purple-600/35 text-xs font-medium text-white hover:bg-purple-600/50 cursor-pointer"
              >
                Back
              </button>
            </div>
          ) : (
            <>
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

                  {selectedDevice && (
                    <button
                      type="button"
                      onClick={() => {
                        onSelectDevice(null);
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
                    placeholder={`Search ${selectedBrand} models...`}
                    aria-label="Search phone model"
                    className="w-full h-10 pl-9 pr-8 rounded-xl bg-[#151c42] border border-indigo-300/20 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-purple-400"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label="Clear model search"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              <div className="max-h-64 overflow-y-auto ump-scroll p-1.5 space-y-0.5">
                {filteredModels.length === 0 ? (
                  <div className="py-6 px-3 text-center text-xs text-slate-400">
                    No matching {selectedBrand} model found for &ldquo;{searchQuery}&rdquo;.
                  </div>
                ) : (
                  filteredModels.map((device) => {
                    const isSelected = selectedDevice?.id === device.id;
                    return (
                      <button
                        key={device.id}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        onClick={() => handleChoose(device)}
                        className={`w-full px-3 py-2.5 min-h-[44px] rounded-xl flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-purple-600/35 text-white border border-purple-400/50'
                            : 'text-slate-200 hover:bg-white/8'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="text-sm font-semibold truncate">{device.model}</div>
                          <div className="text-[11px] text-slate-400 truncate tabular-nums">
                            {device.series}
                            {device.release_year ? ` · ${device.release_year}` : ''}
                            {device.refresh_rate ? ` · ${device.refresh_rate}` : ''}
                          </div>
                        </div>
                        {isSelected && <Check className="w-4 h-4 text-purple-300 shrink-0" />}
                      </button>
                    );
                  })
                )}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
