import {getBrandMeta} from '../data/brands';
import {
  FireButtonRecommendation,
  GameEdition,
  PhoneDevice,
  ResearchSource,
  SensitivityResult,
  SensitivityScaleConfig,
  SensitivitySettingItem,
} from '../types/sensitivity';
import {
  generateDpiRecommendation,
  parseRefreshRateHz,
  parseResolutionWidth,
  parseScreenInches,
} from './dpiEngine';
import {generateGameplayTips} from './tipsEngine';

/**
 * Current Free Fire India & Free Fire MAX sensitivity scale (0–200).
 * Centralized here so future Garena scale updates adjust cleanly.
 */
export const SENSITIVITY_SCALE_CONFIG: SensitivityScaleConfig = {
  min: 0,
  max: 200,
  versionLabel: 'Current 0–200 In-Game Scale',
};

function clampScale(value: number, scale: SensitivityScaleConfig): number {
  return Math.max(scale.min, Math.min(scale.max, Math.round(value)));
}

function hashDeviceSeed(id: string): number {
  let hash = 0;
  for (let i = 0; i < id.length; i += 1) {
    hash = (hash * 31 + id.charCodeAt(i)) % 1000;
  }
  return hash;
}

export function hasReliableHardwareBaseline(device: PhoneDevice | null): boolean {
  if (!device) return false;
  return Boolean(
    device.operating_system &&
      device.performance_category &&
      (device.processor || device.refresh_rate || device.screen_size)
  );
}

export function generateFireButtonRecommendation(device: PhoneDevice): FireButtonRecommendation {
  const screenInches = parseScreenInches(device.screen_size) ?? 6.5;
  const widthPx = parseResolutionWidth(device.resolution);
  const hz = parseRefreshRateHz(device.refresh_rate);
  const touchRate = device.touch_sampling_rate ? parseInt(device.touch_sampling_rate, 10) : null;

  let base = 44;

  if (screenInches <= 5.8) {
    base = 40;
  } else if (screenInches <= 6.2) {
    base = 42;
  } else if (screenInches >= 6.75) {
    base = 46;
  }

  if (widthPx && widthPx >= 1200) {
    base += 1;
  }

  if (touchRate && touchRate >= 360) {
    base -= 2;
  } else if (hz <= 60 && device.operating_system === 'iOS') {
    base -= 1;
  }

  const recommendedPercent = Math.max(30, Math.min(50, Math.round(base)));
  const minPercent = Math.max(30, recommendedPercent - 5);
  const maxPercent = Math.min(50, recommendedPercent + 5);

  return {
    recommendedPercent,
    minPercent,
    maxPercent,
    explanation:
      'Starting fire button size (30%–50%) calibrated for your screen size, resolution, and touch response. Adjust within the safe range to match your thumb reach and HUD comfort; no size guarantees headshots.',
  };
}

export function generateSensitivityResult(params: {
  device: PhoneDevice;
  gameEdition: GameEdition;
  calibrationPass?: number;
  scaleConfig?: SensitivityScaleConfig;
}): SensitivityResult {
  const {
    device,
    gameEdition,
    calibrationPass = 0,
    scaleConfig = SENSITIVITY_SCALE_CONFIG,
  } = params;

  const hz = parseRefreshRateHz(device.refresh_rate);
  const screenInches = parseScreenInches(device.screen_size) ?? 6.5;
  const seed = hashDeviceSeed(device.id);

  // Starting baseline on the 0–200 scale
  let general = 174;
  let redDot = 162;
  let scope2x = 148;
  let scope4x = 136;
  let sniperScope = 112;
  let freeLook = 152;

  // 1. OS touch response calibration
  if (device.operating_system === 'iOS') {
    general -= 6;
    redDot -= 4;
    scope2x -= 3;
  } else {
    general += 4;
  }

  // 2. Refresh rate & SoC performance tier
  if (hz >= 144) {
    general -= 4;
    redDot -= 3;
    scope4x += 2;
  } else if (hz >= 120) {
    general -= 1;
    redDot += 1;
  } else if (hz <= 60) {
    general += 8;
    redDot += 6;
    scope2x += 5;
    scope4x += 4;
  }

  if (device.performance_category === 'Budget / Entry') {
    general += 10;
    redDot += 8;
    scope2x += 6;
    scope4x += 4;
  } else if (device.performance_category === 'Mid-Range') {
    general += 5;
    redDot += 4;
  } else if (device.performance_category === 'Flagship') {
    general -= 3;
    sniperScope += 4;
  }

  // 3. Display diagonal scaling
  if (screenInches >= 6.75) {
    general -= 3;
    redDot -= 2;
  } else if (screenInches <= 6.1) {
    general += 4;
    redDot += 3;
  }

  // 4. Verified high touch sampling rate
  if (device.touch_sampling_rate && parseInt(device.touch_sampling_rate, 10) >= 360) {
    general -= 4;
    redDot -= 3;
  }

  // 5. Game version tuning (Free Fire India vs Free Fire MAX)
  if (gameEdition === 'Free Fire MAX') {
    general += device.performance_category === 'Flagship' ? 2 : 5;
    redDot += 3;
    scope2x += 2;
    freeLook += 4;
  } else {
    // Free Fire India lighter client responsiveness
    general += 1;
    redDot += 2;
  }

  // 6. Reproducible pass offset for Generate Again button (-4 / 0 / +4)
  const passMode = calibrationPass % 3;
  const passDelta = passMode === 1 ? -4 : passMode === 2 ? 4 : 0;
  const modelOffset = (seed % 5) - 2;

  const buildItem = (
    key: SensitivitySettingItem['key'],
    label: string,
    raw: number,
    spread: number,
    explanation: string
  ): SensitivitySettingItem => {
    const recommended = clampScale(raw + passDelta + modelOffset, scaleConfig);
    return {
      key,
      label,
      recommended,
      minRange: clampScale(recommended - spread, scaleConfig),
      maxRange: clampScale(recommended + spread, scaleConfig),
      explanation,
    };
  };

  const settings: SensitivitySettingItem[] = [
    buildItem(
      'general',
      'General',
      general,
      10,
      'Controls camera movement speed, quick 360 turns, and close-range hip-fire drag.'
    ),
    buildItem(
      'redDot',
      'Red Dot',
      redDot,
      10,
      'Controls aim tracking when firing without a magnified scope at close to medium range.'
    ),
    buildItem(
      'scope2x',
      '2x Scope',
      scope2x,
      10,
      'Balanced for mid-range AR and SMG sprays against moving targets.'
    ),
    buildItem(
      'scope4x',
      '4x Scope',
      scope4x,
      12,
      'Controlled speed for long-range scoped tracking without over-flicking.'
    ),
    buildItem(
      'sniperScope',
      'Sniper Scope / 8x Scope',
      sniperScope,
      12,
      'Steadier sensitivity for AWM, M82B, and Kar98k scoped shots and quick-switching.'
    ),
    buildItem(
      'freeLook',
      'Free Look',
      freeLook,
      15,
      'Controls the eye-button camera rotation while sprinting or parachuting.'
    ),
  ];

  const brandMeta = getBrandMeta(device.brand);
  const researchSources: ResearchSource[] = [
    ...(device.source_urls.length > 0
      ? device.source_urls.map((url) => ({
          label: `${device.brand} Official Specifications`,
          url,
          source_type: 'Manufacturer Spec' as const,
          date_checked: device.last_verified,
        }))
      : [
          {
            label: `${device.brand} Product Portal`,
            url: brandMeta.officialUrl,
            source_type: 'Manufacturer Spec' as const,
            date_checked: device.last_verified,
          },
        ]),
    {
      label: 'Garena Free Fire Official Portal',
      url: 'https://ff.garena.com/',
      source_type: 'Official Game Portal',
      date_checked: device.last_verified,
    },
  ];

  return {
    device,
    gameEdition,
    scaleConfig,
    settings,
    dpi: generateDpiRecommendation(device),
    fireButton: generateFireButtonRecommendation(device),
    tips: generateGameplayTips(device, gameEdition),
    verificationStatus: device.verification_status ?? 'Estimated Starting Settings',
    researchSources,
    dateChecked: device.last_verified,
    generatedAt: new Date().toISOString(),
  };
}
