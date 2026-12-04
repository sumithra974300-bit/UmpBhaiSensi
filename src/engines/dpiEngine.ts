import {DpiRecommendation, PhoneDevice} from '../types/sensitivity';

export function parseRefreshRateHz(refreshRate: string | null): number {
  if (!refreshRate) return 60;
  const match = refreshRate.match(/(\d{2,3})/);
  return match ? parseInt(match[1], 10) : 60;
}

export function parseScreenInches(screenSize: string | null): number | null {
  if (!screenSize) return null;
  const match = screenSize.match(/(\d+(\.\d+)?)/);
  return match ? parseFloat(match[1]) : null;
}

export function parseResolutionWidth(resolution: string | null): number | null {
  if (!resolution) return null;
  const parts = resolution.split('x').map((p) => parseInt(p.trim(), 10));
  if (parts.length !== 2 || parts.some(Number.isNaN)) return null;
  return Math.min(parts[0], parts[1]);
}

export function generateDpiRecommendation(device: PhoneDevice): DpiRecommendation {
  if (device.operating_system === 'iOS') {
    return {
      isSupported: false,
      recommendedLabel: 'Keep Default DPI',
      recommendedValue: null,
      safeRange: null,
      explanation:
        'Normal iOS settings do not provide an officially supported DPI adjustment. Keep Default DPI and avoid jailbreak or unsupported system modifications.',
      guidance: [
        'Keep iOS Display Zoom on Standard in Settings > Display & Brightness.',
        'Use the in-game 0–200 sensitivity sliders to control camera speed safely.',
        'Do not use third-party tools or jailbreak tweaks to alter touch scaling.',
      ],
    };
  }

  const widthPx = parseResolutionWidth(device.resolution);
  const screenInches = parseScreenInches(device.screen_size);
  const hz = parseRefreshRateHz(device.refresh_rate);

  if (!widthPx || !screenInches) {
    return {
      isSupported: true,
      recommendedLabel: 'Keep Default DPI',
      recommendedValue: null,
      safeRange: 'Factory default display width',
      explanation:
        'Verified display density specifications are incomplete for this model, so keeping your factory Android DPI avoids distorting menus, icons, and text.',
      guidance: [
        'Changing Android Smallest Width (DPI) affects your entire phone interface, not just Free Fire.',
        'Adjust your in-game General and Red Dot sliders first before modifying Developer Options.',
        'No DPI value guarantees headshots.',
      ],
    };
  }

  const isFhdPlusOrHigher = widthPx >= 1080;
  const isLargeDisplay = screenInches >= 6.45;

  if (!isFhdPlusOrHigher || device.performance_category === 'Budget / Entry') {
    return {
      isSupported: true,
      recommendedLabel: 'Keep Default DPI',
      recommendedValue: null,
      safeRange: 'Factory default (360 – 411 dp)',
      explanation:
        'On HD+ screens or entry-tier hardware, raising DPI shrinks system text and icons without increasing physical touch sensor speed.',
      guidance: [
        'Changing display density affects your entire phone interface, keyboards, and system menus.',
        'Avoid extreme DPI values (such as 700+), which can make Android UI elements unreadable or unstable.',
        'DPI is optional and does not guarantee headshots.',
      ],
    };
  }

  // Conservative, hardware-safe Android Smallest Width starting value
  const baseSafeDpi =
    device.performance_category === 'Flagship' && hz >= 120
      ? 416
      : isLargeDisplay
        ? 428
        : 412;

  return {
    isSupported: true,
    recommendedLabel: `${baseSafeDpi} dp (or Keep Default DPI)`,
    recommendedValue: baseSafeDpi,
    safeRange: `${baseSafeDpi - 12} – ${baseSafeDpi + 22} dp`,
    explanation:
      'Optional conservative Android Smallest Width starting point for FHD+/QHD+ panels. Changing display density scales your entire phone interface—revert to default if text feels too small.',
    guidance: [
      'Changing DPI shrinks or enlarges Android icons, keyboards, and system dialogs across all apps.',
      'Never apply extreme DPI values; stay within a modest, safe range near factory scaling.',
      'DPI changes comfort only and never guarantee headshots.',
    ],
  };
}
