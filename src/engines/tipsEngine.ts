import {GameEdition, GameplayTip, PhoneDevice} from '../types/sensitivity';

function hasLowRamVariant(ramVariants: string[]): boolean {
  return ramVariants.some((r) => {
    const num = parseInt(r, 10);
    return !Number.isNaN(num) && num <= 4;
  });
}

export function generateGameplayTips(
  device: PhoneDevice,
  gameEdition: GameEdition
): GameplayTip[] {
  const isIos = device.operating_system === 'iOS';
  const isFlagship = device.performance_category === 'Flagship';
  const isUpperMid = device.performance_category === 'Upper Mid-Range';
  const isBudget = device.performance_category === 'Budget / Entry';
  const hasHighRefresh =
    device.refresh_rate !== null &&
    (device.refresh_rate.includes('120') ||
      device.refresh_rate.includes('144') ||
      device.refresh_rate.includes('165'));
  const lowRam = hasLowRamVariant(device.ram_variants);

  // 1. Graphics and FPS settings
  let graphicsTitle = 'Use Standard Graphics & High FPS';
  let graphicsBody = `In ${gameEdition}, set Graphics to Standard and FPS to High on ${device.model} to keep frame rates steady during close-range fights.`;
  const graphicsNote = `${device.performance_category} · ${gameEdition}`;

  if (isFlagship) {
    graphicsTitle = 'High/Ultra Graphics with High FPS';
    graphicsBody = `${device.model} supports High FPS smoothly in ${gameEdition}. Keep Shadows off during long ranked sessions if you notice frame drops.`;
  } else if (isUpperMid) {
    graphicsTitle = 'Standard Graphics with High FPS';
    graphicsBody = `On ${device.model}, pair Standard graphics with High FPS in ${gameEdition} for consistent movement without late-zone stutter.`;
  } else if (isBudget) {
    graphicsTitle = 'Smooth Graphics for Steady FPS';
    graphicsBody = `Set Graphics to Smooth in ${gameEdition} on ${device.model} to reduce GPU strain and keep frame pacing stable.`;
  }

  // 2. Touch responsiveness and sensitivity
  const touchTitle = hasHighRefresh
    ? `Keep ${device.refresh_rate} Display Mode Active`
    : 'Fine-Tune Sliders Slowly';
  const touchBody = isIos
    ? `Test these starting sliders in Training Grounds for 10 minutes on ${device.model}. Adjust General or Red Dot by 4–5 points at a time if aim feels fast or slow.`
    : hasHighRefresh
      ? `Check that ${device.refresh_rate} refresh rate is enabled in Android Display settings so touch input stays fluid. Adjust Red Dot by 5 points at a time in Training Grounds.`
      : `Keep your screen clean and test these starting values in Training Grounds. Only increase General slightly if upward swipes stop too low.`;

  // 3. Background applications and lag
  const lagTitle = isIos ? 'Close Background Apps & Disable Low Power Mode' : 'Clear Background Apps Before Playing';
  const lagBody = isIos
    ? `Turn off Low Power Mode and close heavy video or social apps before opening ${gameEdition}, because Low Power Mode limits processor speed.`
    : lowRam
      ? `Close background apps and keep at least 15% free storage on ${device.model} so ${gameEdition} has enough memory and does not lag.`
      : `Close streaming or heavy social apps before matches and keep at least 10–15% storage free for smoother loading in ${gameEdition}.`;

  // 4. Overheating and performance
  const thermalTitle = 'Prevent Overheating & Thermal Drops';
  const thermalBody =
    'Avoid playing while charging your phone, lower screen brightness slightly indoors, and remove thick cases during long sessions so performance stays consistent.';

  // 5. In-game HUD and fire button adjustment
  const hudTitle = 'Adjust Fire Button & HUD Placement';
  const hudBody =
    'Place the fire button in a natural thumb position with open drag space above it. Practice consistent upward swipes in Training Grounds rather than copying extreme layouts.';

  return [
    {
      id: 'tip-graphics',
      category: 'Graphics & FPS',
      title: graphicsTitle,
      body: graphicsBody,
      supportedSettingNote: graphicsNote,
    },
    {
      id: 'tip-touch',
      category: 'Touch & Sensitivity',
      title: touchTitle,
      body: touchBody,
      supportedSettingNote: `${device.operating_system} · ${device.refresh_rate ?? 'Standard refresh'}`,
    },
    {
      id: 'tip-lag',
      category: 'Lag & Memory',
      title: lagTitle,
      body: lagBody,
      supportedSettingNote:
        device.ram_variants.length > 0 ? `RAM: ${device.ram_variants.join(' / ')}` : 'Memory management',
    },
    {
      id: 'tip-thermal',
      category: 'Thermal Stability',
      title: thermalTitle,
      body: thermalBody,
      supportedSettingNote: device.battery_capacity ? `Battery: ${device.battery_capacity}` : 'Thermal care',
    },
    {
      id: 'tip-hud',
      category: 'Fire Button & HUD',
      title: hudTitle,
      body: hudBody,
      supportedSettingNote: 'Custom HUD comfort & muscle memory',
    },
  ];
}
