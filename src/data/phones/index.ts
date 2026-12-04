import type {
  BrandName,
  DevicePlatform,
  OperatingSystem,
  PerformanceCategory,
  PhoneDevice,
} from '../../types/sensitivity.ts';
import {ALLOWED_BRANDS} from '../brands.ts';
import {APPLE_PHONES} from './apple.ts';
import {
  IQOO_PHONES,
  ONEPLUS_PHONES,
  OPPO_PHONES,
  REALME_PHONES,
  VIVO_PHONES,
} from './bbkGroup.ts';
import {createPhoneRecord} from './factory.ts';
import {
  INFINIX_PHONES,
  MOTOROLA_PHONES,
  NOTHING_PHONES,
  PIXEL_PHONES,
  TECNO_PHONES,
} from './othersGroup.ts';
import {SAMSUNG_PHONES} from './samsung.ts';
import {POCO_PHONES, REDMI_PHONES, XIAOMI_PHONES} from './xiaomiGroup.ts';

export const BASE_PHONES: PhoneDevice[] = [
  ...APPLE_PHONES,
  ...SAMSUNG_PHONES,
  ...XIAOMI_PHONES,
  ...REDMI_PHONES,
  ...POCO_PHONES,
  ...REALME_PHONES,
  ...OPPO_PHONES,
  ...VIVO_PHONES,
  ...ONEPLUS_PHONES,
  ...IQOO_PHONES,
  ...MOTOROLA_PHONES,
  ...PIXEL_PHONES,
  ...NOTHING_PHONES,
  ...INFINIX_PHONES,
  ...TECNO_PHONES,
].filter((device) => ALLOWED_BRANDS.includes(device.brand));

let extraPhones: PhoneDevice[] = [];

export function getAllPhones(): PhoneDevice[] {
  if (extraPhones.length === 0) return BASE_PHONES;
  const seenIds = new Set(BASE_PHONES.map((p) => p.id));
  const merged = [...BASE_PHONES];
  for (const phone of extraPhones) {
    if (ALLOWED_BRANDS.includes(phone.brand) && !seenIds.has(phone.id)) {
      seenIds.add(phone.id);
      merged.push(phone);
    }
  }
  return merged;
}

export async function loadExpandablePhoneCatalog(): Promise<PhoneDevice[]> {
  try {
    const response = await fetch('/data/phones-extra.json', {cache: 'no-cache'});
    if (!response.ok) return getAllPhones();
    const raw = (await response.json()) as unknown;
    if (!Array.isArray(raw)) return getAllPhones();

    extraPhones = raw
      .filter((item): item is Record<string, unknown> => {
        if (!item || typeof item !== 'object') return false;
        const candidate = item as Record<string, unknown>;
        return (
          typeof candidate.brand === 'string' &&
          ALLOWED_BRANDS.includes(candidate.brand as BrandName) &&
          typeof candidate.model === 'string' &&
          candidate.model.trim().length > 0 &&
          (candidate.operating_system === 'Android' || candidate.operating_system === 'iOS')
        );
      })
      .map((seed) =>
        createPhoneRecord({
          brand: seed.brand as BrandName,
          model: seed.model as string,
          series: (typeof seed.series === 'string' && seed.series) || 'Verified Addition',
          release_year: typeof seed.release_year === 'number' ? seed.release_year : null,
          operating_system: seed.operating_system as OperatingSystem,
          processor: typeof seed.processor === 'string' ? seed.processor : null,
          gpu: typeof seed.gpu === 'string' ? seed.gpu : null,
          ram_variants: Array.isArray(seed.ram_variants)
            ? (seed.ram_variants.filter((r) => typeof r === 'string') as string[])
            : [],
          screen_size: typeof seed.screen_size === 'string' ? seed.screen_size : null,
          resolution: typeof seed.resolution === 'string' ? seed.resolution : null,
          refresh_rate: typeof seed.refresh_rate === 'string' ? seed.refresh_rate : null,
          touch_sampling_rate:
            typeof seed.touch_sampling_rate === 'string' ? seed.touch_sampling_rate : null,
          battery_capacity:
            typeof seed.battery_capacity === 'string' ? seed.battery_capacity : null,
          performance_category:
            (typeof seed.performance_category === 'string'
              ? (seed.performance_category as PerformanceCategory)
              : 'Mid-Range'),
        })
      );
  } catch {
    // Ignore optional runtime additions failure
  }
  return getAllPhones();
}

export function getPhonesByBrand(
  brand: BrandName,
  platform: DevicePlatform,
  catalog: PhoneDevice[] = getAllPhones()
): PhoneDevice[] {
  return catalog
    .filter((phone) => {
      if (phone.brand !== brand) return false;
      if (platform === 'iPhone' && phone.operating_system !== 'iOS') return false;
      if (platform === 'Android' && phone.operating_system !== 'Android') return false;
      return true;
    })
    .sort((a, b) => {
      const yearDiff = (b.release_year ?? 0) - (a.release_year ?? 0);
      if (yearDiff !== 0) return yearDiff;
      return a.model.localeCompare(b.model);
    });
}

export function getDeviceById(
  deviceId: string | null,
  catalog: PhoneDevice[] = getAllPhones()
): PhoneDevice | null {
  if (!deviceId) return null;
  return catalog.find((p) => p.id === deviceId) ?? null;
}

export function filterBrandModels(
  brand: BrandName,
  query: string,
  platform: DevicePlatform,
  catalog: PhoneDevice[] = getAllPhones()
): PhoneDevice[] {
  const models = getPhonesByBrand(brand, platform, catalog);
  const normalized = query.trim().toLowerCase();
  if (!normalized) return models;
  const tokens = normalized.split(/\s+/).filter(Boolean);
  return models.filter((phone) => {
    const haystack = `${phone.model} ${phone.series} ${phone.processor ?? ''} ${
      phone.release_year ?? ''
    }`.toLowerCase();
    return tokens.every((token) => haystack.includes(token));
  });
}
