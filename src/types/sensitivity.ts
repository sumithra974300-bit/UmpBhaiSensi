export type BrandName =
  | 'Apple / iPhone'
  | 'Samsung'
  | 'Xiaomi'
  | 'Redmi'
  | 'POCO'
  | 'Realme'
  | 'OPPO'
  | 'Vivo'
  | 'OnePlus'
  | 'iQOO'
  | 'Motorola'
  | 'Google Pixel'
  | 'Nothing'
  | 'Infinix'
  | 'TECNO';

export type DevicePlatform = 'Android' | 'iPhone';

export type OperatingSystem = 'iOS' | 'Android';

export type PerformanceCategory =
  | 'Flagship'
  | 'Upper Mid-Range'
  | 'Mid-Range'
  | 'Budget / Entry';

export type GameEdition = 'Free Fire India' | 'Free Fire MAX';

export type VerificationStatus =
  | 'Official'
  | 'Verified Testing'
  | 'Community Tested'
  | 'Estimated Starting Settings';

export interface ResearchSource {
  label: string;
  url: string;
  source_type: 'Manufacturer Spec' | 'Official Game Portal' | 'Hardware Database' | 'Testing Baseline';
  date_checked: string;
}

export interface PhoneDevice {
  id: string;
  brand: BrandName;
  model: string;
  series: string;
  release_year: number | null;
  operating_system: OperatingSystem;
  processor: string | null;
  gpu: string | null;
  ram_variants: string[];
  screen_size: string | null;
  resolution: string | null;
  refresh_rate: string | null;
  touch_sampling_rate: string | null;
  battery_capacity: string | null;
  performance_category: PerformanceCategory;
  source_urls: string[];
  last_verified: string;
  verification_status?: VerificationStatus;
  is_popular?: boolean;
  is_recent?: boolean;
}

export interface BrandMeta {
  name: BrandName;
  shortCode: string;
  os: OperatingSystem;
  tagline: string;
  officialUrl: string;
}

export interface SensitivityScaleConfig {
  min: number;
  max: number;
  versionLabel: string;
}

export interface SensitivitySettingItem {
  key: 'general' | 'redDot' | 'scope2x' | 'scope4x' | 'sniperScope' | 'freeLook';
  label: string;
  recommended: number;
  minRange: number;
  maxRange: number;
  explanation: string;
}

export interface DpiRecommendation {
  isSupported: boolean;
  recommendedLabel: string;
  recommendedValue: number | null;
  safeRange: string | null;
  explanation: string;
  guidance: string[];
}

export interface FireButtonRecommendation {
  recommendedPercent: number;
  minPercent: number;
  maxPercent: number;
  explanation: string;
}

export interface GameplayTip {
  id: string;
  category: 'Graphics & FPS' | 'Touch & Sensitivity' | 'Lag & Memory' | 'Thermal Stability' | 'Fire Button & HUD';
  title: string;
  body: string;
  supportedSettingNote: string;
}

export interface SensitivityResult {
  device: PhoneDevice;
  gameEdition: GameEdition;
  scaleConfig: SensitivityScaleConfig;
  settings: SensitivitySettingItem[];
  dpi: DpiRecommendation;
  fireButton: FireButtonRecommendation;
  tips: GameplayTip[];
  verificationStatus: VerificationStatus;
  researchSources: ResearchSource[];
  dateChecked: string;
  generatedAt: string;
}

export interface SavedUserSelection {
  platform: DevicePlatform;
  brand: BrandName | null;
  deviceId: string | null;
  gameEdition: GameEdition | null;
}

export interface SavedProfile {
  id: string;
  deviceId: string;
  brand: BrandName;
  model: string;
  gameEdition: GameEdition;
  result: SensitivityResult;
  savedAt: string;
}
