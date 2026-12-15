export interface FeatureFlags {
  customThemeBuilder: boolean;
  profileThemes: boolean;
  messaging: boolean;
  savedSearches: boolean;
  teamsStudio: boolean;
  creatorHireMe: boolean;
  verifiedCreatorFlow: boolean;
  shareCards: boolean;
  commandPalette: boolean;
  multiLanguage: boolean;
  helpCentre: boolean;
  offlineQueue: boolean;
  personalizedHome: boolean;
}

export const DEFAULT_FEATURE_FLAGS: FeatureFlags = {
  customThemeBuilder: true,
  profileThemes: true,
  messaging: true,
  savedSearches: true,
  teamsStudio: true,
  creatorHireMe: true,
  verifiedCreatorFlow: true,
  shareCards: true,
  commandPalette: true,
  multiLanguage: true,
  helpCentre: true,
  offlineQueue: true,
  personalizedHome: true
};

const STORAGE_KEY = 'arsa_feature_flags_v1';

export function getFeatureFlags(): FeatureFlags {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return { ...DEFAULT_FEATURE_FLAGS, ...JSON.parse(raw) };
    }
  } catch {
    // ignore
  }
  return DEFAULT_FEATURE_FLAGS;
}
