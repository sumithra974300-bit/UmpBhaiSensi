import {GameplayTip} from '../types/sensitivity';

interface GameplayTipsSectionProps {
  tips: GameplayTip[];
  modelName: string;
}

export function GameplayTipsSection({tips, modelName}: GameplayTipsSectionProps) {
  return (
    <section
      aria-labelledby="gameplay-tips-heading"
      className="ump-glass-card rounded-3xl p-5 sm:p-7 space-y-5"
    >
      <div>
        <h2
          id="gameplay-tips-heading"
          className="font-display text-lg sm:text-xl font-bold text-white"
        >
          Five Smooth Gameplay Tips
        </h2>
        <p className="text-xs sm:text-sm text-slate-300 mt-0.5">
          Practical, supported settings tailored for {modelName}.
        </p>
      </div>

      <div className="divide-y divide-white/10">
        {tips.map((tip, index) => (
          <div key={tip.id} className="py-4 first:pt-0 last:pb-0 space-y-1.5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="font-display text-sm sm:text-[15px] font-semibold text-white">
                0{index + 1}. {tip.title}
              </h3>
              <span className="text-[11px] font-medium text-purple-300">
                {tip.category} · {tip.supportedSettingNote}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{tip.body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
