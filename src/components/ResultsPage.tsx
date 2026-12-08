import {
  AlertTriangle,
  ArrowLeft,
  Check,
  Copy,
  Crosshair,
  ExternalLink,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  SlidersHorizontal,
} from 'lucide-react';
import {useEffect, useState} from 'react';
import {hasReliableHardwareBaseline} from '../engines/sensitivityEngine';
import {SensitivityResult} from '../types/sensitivity';
import {GameplayTipsSection} from './GameplayTipsSection';

interface ResultsPageProps {
  result: SensitivityResult;
  calibrationPass: number;
  onCopySuccess?: () => void;
  onGenerateAgain: () => void;
  onChangeDevice: () => void;
  onBack: () => void;
}

const PASS_LABELS = [
  'Primary Calibrated Baseline',
  'Control-Focused Bias (-4)',
  'Faster Drag Bias (+4)',
];

async function copyTextSafe(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function ResultsPage({
  result,
  calibrationPass,
  onGenerateAgain,
  onChangeDevice,
  onBack,
}: ResultsPageProps) {
  const [copiedAll, setCopiedAll] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [animProgress, setAnimProgress] = useState(0);

  useEffect(() => {
    setAnimProgress(0);
    let rafId = 0;
    const duration = 1150;
    const startTime = performance.now();

    const animate = (now: number) => {
      const t = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setAnimProgress(eased);
      if (t < 1) {
        rafId = window.requestAnimationFrame(animate);
      }
    };

    rafId = window.requestAnimationFrame(animate);
    return () => window.cancelAnimationFrame(rafId);
  }, [result.generatedAt, result.device.id, calibrationPass]);

  const {
    device,
    gameEdition,
    scaleConfig,
    settings,
    dpi,
    fireButton,
    tips,
    verificationStatus,
    researchSources,
    dateChecked,
  } = result;

  const isReliable = hasReliableHardwareBaseline(device);

  const handleCopyAll = async () => {
    const lines = [
      `UMP BHAI — FF India Sensei (${gameEdition})`,
      `Brand: ${device.brand}`,
      `Model: ${device.model}`,
      `OS: ${device.operating_system}`,
      `Scale: ${scaleConfig.min}–${scaleConfig.max}`,
      '',
      ...settings.map(
        (item) => `${item.label}: ${item.recommended} (Range: ${item.minRange}–${item.maxRange})`
      ),
      '',
      `DPI Recommendation: ${dpi.recommendedLabel}`,
      `Fire Button Size: ${fireButton.recommendedPercent}% (Range: ${fireButton.minPercent}%–${fireButton.maxPercent}%)`,
      '',
      `Status: ${verificationStatus} (Checked ${dateChecked})`,
    ];

    const ok = await copyTextSafe(lines.join('\n'));
    if (ok) {
      setCopiedAll(true);
      window.setTimeout(() => setCopiedAll(false), 2000);
    }
  };

  const handleCopySingle = async (key: string, label: string, value: number) => {
    const ok = await copyTextSafe(`${label}: ${value}`);
    if (ok) {
      setCopiedKey(key);
      window.setTimeout(() => {
        setCopiedKey((prev) => (prev === key ? null : prev));
      }, 1500);
    }
  };

  const passLabel = PASS_LABELS[calibrationPass % PASS_LABELS.length];

  return (
    <div className="w-full max-w-4xl mx-auto px-4 py-6 sm:py-8 space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="ump-glass-field h-11 px-4 rounded-xl inline-flex items-center gap-2 text-sm font-semibold text-white hover:border-purple-400/60 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onChangeDevice}
            className="ump-glass-field h-11 px-4 rounded-xl inline-flex items-center gap-2 text-sm font-semibold text-slate-200 hover:text-white hover:border-purple-400/60 transition-colors cursor-pointer"
          >
            <Smartphone className="w-4 h-4" />
            <span>Change Device</span>
          </button>

          <button
            type="button"
            onClick={onGenerateAgain}
            className="ump-glass-field h-11 px-4 rounded-xl inline-flex items-center gap-2 text-sm font-semibold text-slate-200 hover:text-white hover:border-purple-400/60 transition-colors cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Generate Again</span>
          </button>

          <button
            type="button"
            onClick={handleCopyAll}
            className="ump-cta-button h-11 px-5 rounded-xl inline-flex items-center gap-2 text-sm font-bold text-white transition-all cursor-pointer"
          >
            {copiedAll ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            <span>{copiedAll ? 'Copied All' : 'Copy All Settings'}</span>
          </button>
        </div>
      </div>

      {/* Selected Phone & Game Header Card */}
      <section className="ump-glass-card rounded-3xl p-5 sm:p-7 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs sm:text-sm font-medium text-purple-300">
              {device.brand} · {device.operating_system} · {gameEdition}
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              {device.model}
            </h1>
            <div className="text-xs text-slate-300">
              {passLabel} · {scaleConfig.versionLabel}
            </div>
          </div>

          <div className="text-left sm:text-right space-y-1">
            <div className="text-xs font-semibold text-emerald-400">
              {verificationStatus}
            </div>
            <div className="text-[11px] text-slate-400 tabular-nums">
              Checked {dateChecked}
            </div>
          </div>
        </div>

        {/* Verified Device Specs Row */}
        <div className="pt-4 border-t border-white/10 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div>
            <span className="block text-slate-400">Processor</span>
            <span className="font-medium text-slate-100">{device.processor ?? 'Unknown'}</span>
          </div>
          <div>
            <span className="block text-slate-400">Display</span>
            <span className="font-medium text-slate-100 tabular-nums">
              {device.screen_size ?? 'Unknown'}
            </span>
          </div>
          <div>
            <span className="block text-slate-400">Resolution</span>
            <span className="font-medium text-slate-100 tabular-nums">
              {device.resolution ?? 'Unknown'}
            </span>
          </div>
          <div>
            <span className="block text-slate-400">Refresh Rate</span>
            <span className="font-medium text-slate-100 tabular-nums">
              {device.refresh_rate ?? 'Unknown'}
            </span>
          </div>
        </div>
      </section>

      {!isReliable ? (
        <section className="ump-glass-card rounded-3xl p-6 sm:p-8 flex items-start gap-4">
          <AlertTriangle className="w-6 h-6 text-amber-400 shrink-0 mt-0.5" />
          <div className="space-y-2">
            <h2 className="font-display text-lg font-bold text-white">
              Reliable Settings Unavailable
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Verified hardware specifications for {device.model} are currently unavailable, so UMP
              BHAI does not invent sensitivity values. Please choose another verified device model.
            </p>
          </div>
        </section>
      ) : (
        <>
          {/* Complete Sensitivity Settings */}
          <section aria-labelledby="sensitivity-grid-heading" className="space-y-4">
            <div className="flex items-end justify-between gap-4 px-1">
              <div>
                <h2
                  id="sensitivity-grid-heading"
                  className="font-display text-lg sm:text-xl font-bold text-white flex items-center gap-2"
                >
                  <SlidersHorizontal className="w-5 h-5 text-purple-400" />
                  <span>Sensitivity Settings</span>
                </h2>
                <p className="text-xs sm:text-sm text-slate-300 mt-0.5">
                  Calibrated for {gameEdition} ({scaleConfig.min}–{scaleConfig.max} scale).
                </p>
              </div>
              <span className="text-xs font-mono text-slate-300 tabular-nums">
                {scaleConfig.min}–{scaleConfig.max}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {settings.map((item) => {
                const animatedValue = Math.round(item.recommended * animProgress);
                const pct = Math.max(
                  0,
                  Math.min(
                    100,
                    ((item.recommended * animProgress - scaleConfig.min) /
                      (scaleConfig.max - scaleConfig.min)) *
                      100
                  )
                );
                const isCopied = copiedKey === item.key;

                return (
                  <div
                    key={item.key}
                    className="ump-glass-card rounded-3xl p-5 flex flex-col justify-between space-y-4"
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="font-display text-base font-bold text-white">
                            {item.label}
                          </h3>
                          <p className="text-xs text-slate-400 tabular-nums mt-0.5">
                            Range: {item.minRange} – {item.maxRange}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleCopySingle(item.key, item.label, item.recommended)}
                          aria-label={`Copy ${item.label} sensitivity`}
                          className="ump-glass-field h-8 px-2.5 rounded-lg inline-flex items-center gap-1 text-xs font-medium text-slate-200 hover:text-white cursor-pointer shrink-0"
                        >
                          {isCopied ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-400" />
                              <span>Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                      </div>

                      <div className="flex items-baseline gap-2">
                        <span className="font-mono text-4xl font-bold text-white tabular-nums">
                          {animatedValue}
                        </span>
                        <span className="text-xs font-mono text-slate-400">
                          / {scaleConfig.max}
                        </span>
                      </div>

                      <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#7c3aed] via-[#9333ea] to-[#3b82f6]"
                          style={{width: `${pct}%`}}
                        />
                      </div>
                    </div>

                    <p className="text-xs text-slate-300 leading-relaxed pt-2.5 border-t border-white/10">
                      {item.explanation}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>

          {/* DPI Recommendation & Fire Button Size */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* DPI Recommendation */}
            <section className="ump-glass-card rounded-3xl p-5 sm:p-7 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-xs font-semibold text-purple-300">
                    {device.operating_system} Display Scaling
                  </div>
                  <h2 className="font-display text-lg sm:text-xl font-bold text-white mt-0.5">
                    DPI Recommendation
                  </h2>
                </div>
                <Smartphone className="w-5 h-5 text-purple-400 shrink-0" />
              </div>

              <div className="space-y-1">
                <div className="font-display text-2xl font-bold text-white tabular-nums">
                  {dpi.recommendedLabel}
                </div>
                {dpi.safeRange && (
                  <div className="text-xs text-slate-400 tabular-nums">
                    Safe starting range: {dpi.safeRange}
                  </div>
                )}
              </div>

              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                {dpi.explanation}
              </p>

              <ul className="space-y-1.5 pt-3 border-t border-white/10 text-xs text-slate-300">
                {dpi.guidance.map((line) => (
                  <li key={line} className="leading-relaxed">
                    • {line}
                  </li>
                ))}
              </ul>
            </section>

            {/* Fire Button Size */}
            <section className="ump-glass-card rounded-3xl p-5 sm:p-7 flex flex-col justify-between space-y-4">
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-xs font-semibold text-blue-300">
                      Custom HUD Layout
                    </div>
                    <h2 className="font-display text-lg sm:text-xl font-bold text-white mt-0.5">
                      Fire Button Size
                    </h2>
                  </div>
                  <Crosshair className="w-5 h-5 text-blue-400 shrink-0" />
                </div>

                <div className="flex items-baseline gap-3">
                  <span className="font-mono text-4xl font-bold text-white tabular-nums">
                    {Math.round(fireButton.recommendedPercent * animProgress)}%
                  </span>
                  <span className="text-xs sm:text-sm text-slate-300 tabular-nums">
                    Adjustment range: {fireButton.minPercent}% – {fireButton.maxPercent}%
                  </span>
                </div>

                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  {fireButton.explanation}
                </p>
              </div>

              <div className="pt-3 border-t border-white/10 text-xs text-slate-400">
                Screen size: {device.screen_size ?? 'Unknown'} · Resolution:{' '}
                {device.resolution ?? 'Unknown'} · Touch rate:{' '}
                {device.touch_sampling_rate ?? 'Standard'}
              </div>
            </section>
          </div>

          {/* Exactly Five Smooth Gameplay Tips */}
          <GameplayTipsSection tips={tips} modelName={device.model} />

          {/* Verification & Research Sources */}
          <section className="ump-glass-card rounded-3xl p-5 sm:p-6 space-y-3">
            <div className="flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h2 className="font-display text-sm sm:text-base font-bold text-white">
                  Accuracy &amp; Research Note — {verificationStatus}
                </h2>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Model: {device.model} · Game: {gameEdition} · Date Checked: {dateChecked}.
                  Settings are starting baselines derived from verified device hardware and are not
                  an official Garena preset.
                </p>
              </div>
            </div>

            <div className="pt-2.5 border-t border-white/10 flex flex-wrap gap-4">
              {researchSources.map((src) => (
                <a
                  key={`${src.label}-${src.url}`}
                  href={src.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-purple-300 hover:text-purple-200 hover:underline"
                >
                  <span>
                    {src.label} ({src.source_type})
                  </span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              ))}
            </div>
          </section>
        </>
      )}

      {/* Bottom Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <button
          type="button"
          onClick={onBack}
          className="ump-glass-field h-11 px-4 rounded-xl inline-flex items-center gap-2 text-sm font-semibold text-white hover:border-purple-400/60 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>

        <button
          type="button"
          onClick={onChangeDevice}
          className="ump-glass-field h-11 px-4 rounded-xl inline-flex items-center gap-2 text-sm font-semibold text-slate-200 hover:text-white hover:border-purple-400/60 transition-colors cursor-pointer"
        >
          <Smartphone className="w-4 h-4" />
          <span>Change Device</span>
        </button>
      </div>
    </div>
  );
}
