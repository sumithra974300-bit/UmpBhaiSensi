import {
  SavedProfile,
  SavedUserSelection,
  SensitivityResult,
} from '../types/sensitivity';

const KEYS = {
  LAST_SELECTION: 'ump_bhai_last_selection_v1',
  LAST_RESULT: 'ump_bhai_last_result_v1',
  SAVED_PROFILES: 'ump_bhai_saved_profiles_v1',
} as const;

const DEFAULT_SELECTION: SavedUserSelection = {
  platform: 'Android',
  brand: null,
  deviceId: null,
  gameEdition: null,
};

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function loadLastSelection(): SavedUserSelection {
  try {
    const parsed = safeParse<Partial<SavedUserSelection>>(
      localStorage.getItem(KEYS.LAST_SELECTION),
      {}
    );
    return {
      platform: parsed.platform === 'iPhone' ? 'iPhone' : 'Android',
      brand: parsed.brand ?? DEFAULT_SELECTION.brand,
      deviceId: parsed.deviceId ?? DEFAULT_SELECTION.deviceId,
      gameEdition:
        parsed.gameEdition === 'Free Fire India' || parsed.gameEdition === 'Free Fire MAX'
          ? parsed.gameEdition
          : null,
    };
  } catch {
    return DEFAULT_SELECTION;
  }
}

export function saveLastSelection(selection: SavedUserSelection): void {
  try {
    localStorage.setItem(KEYS.LAST_SELECTION, JSON.stringify(selection));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadLastResult(): SensitivityResult | null {
  try {
    return safeParse<SensitivityResult | null>(
      localStorage.getItem(KEYS.LAST_RESULT),
      null
    );
  } catch {
    return null;
  }
}

export function saveLastResult(result: SensitivityResult): void {
  try {
    localStorage.setItem(KEYS.LAST_RESULT, JSON.stringify(result));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadSavedProfiles(): SavedProfile[] {
  try {
    return safeParse<SavedProfile[]>(localStorage.getItem(KEYS.SAVED_PROFILES), []);
  } catch {
    return [];
  }
}

export function saveProfile(result: SensitivityResult): SavedProfile[] {
  const existing = loadSavedProfiles();
  const profileId = `${result.device.id}__${result.gameEdition}`;
  const nextProfile: SavedProfile = {
    id: profileId,
    deviceId: result.device.id,
    brand: result.device.brand,
    model: result.device.model,
    gameEdition: result.gameEdition,
    result,
    savedAt: new Date().toISOString(),
  };

  const updated = [nextProfile, ...existing.filter((p) => p.id !== profileId)].slice(0, 15);
  try {
    localStorage.setItem(KEYS.SAVED_PROFILES, JSON.stringify(updated));
  } catch {
    // Ignore storage quota errors
  }
  return updated;
}

export function deleteSavedProfile(profileId: string): SavedProfile[] {
  const updated = loadSavedProfiles().filter((p) => p.id !== profileId);
  try {
    localStorage.setItem(KEYS.SAVED_PROFILES, JSON.stringify(updated));
  } catch {
    // Ignore
  }
  return updated;
}

export function clearAllStoredData(): void {
  try {
    localStorage.removeItem(KEYS.LAST_SELECTION);
    localStorage.removeItem(KEYS.LAST_RESULT);
    localStorage.removeItem(KEYS.SAVED_PROFILES);
  } catch {
    // Ignore
  }
}
