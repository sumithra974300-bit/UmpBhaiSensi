import type {
  BrandName,
  OperatingSystem,
  PerformanceCategory,
  PhoneDevice,
  VerificationStatus,
} from '../../types/sensitivity.ts';

export interface PhoneSeed {
  brand: BrandName;
  model: string;
  series: string;
  release_year: number | null;
  operating_system: OperatingSystem;
  processor?: string | null;
  gpu?: string | null;
  ram_variants?: string[];
  screen_size?: string | null;
  resolution?: string | null;
  refresh_rate?: string | null;
  touch_sampling_rate?: string | null;
  battery_capacity?: string | null;
  performance_category: PerformanceCategory;
  source_urls?: string[];
  verification_status?: VerificationStatus;
  is_popular?: boolean;
  is_recent?: boolean;
}

export function createPhoneRecord(seed: PhoneSeed): PhoneDevice {
  return {
    id: `${seed.brand}-${seed.model}`
      .toLowerCase()
      .replace(/\+/g, '-plus-')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, ''),
    brand: seed.brand,
    model: seed.model,
    series: seed.series,
    release_year: seed.release_year,
    operating_system: seed.operating_system,
    processor: seed.processor ?? null,
    gpu: seed.gpu ?? null,
    ram_variants: seed.ram_variants ?? [],
    screen_size: seed.screen_size ?? null,
    resolution: seed.resolution ?? null,
    refresh_rate: seed.refresh_rate ?? null,
    touch_sampling_rate: seed.touch_sampling_rate ?? null,
    battery_capacity: seed.battery_capacity ?? null,
    performance_category: seed.performance_category,
    source_urls: seed.source_urls ?? [],
    last_verified: '2026-12-03',
    verification_status: seed.verification_status,
    is_popular: Boolean(seed.is_popular),
    is_recent: Boolean(seed.is_recent),
  };
}
