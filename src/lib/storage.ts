import type {
  EducationalTemplate,
  FavoritePrompt,
  HistoryEntry,
  ProjectWorkspace,
  ProviderSettingsState,
  UILocale,
  UsageLog,
} from '../types/teachlora';

const KEYS = {
  favorites: 'teachlora_2027_favorites_v1',
  history: 'teachlora_2027_history_v1',
  projects: 'teachlora_2027_projects_v1',
  customTemplates: 'teachlora_2027_custom_templates_v1',
  templateOverrides: 'teachlora_2027_template_overrides_v1',
  providerSettings: 'teachlora_2027_provider_settings_v2',
  usageLogs: 'teachlora_2027_usage_logs_v1',
  locale: 'teachlora_2027_locale_v1',
  theme: 'teachlora_2027_theme_v1',
} as const;

export const DEFAULT_PROVIDER_SETTINGS: ProviderSettingsState = {
  activeProvider: 'mock',
  executionMode: 'mock',
  requireExplicitCostApproval: true,
  monthlyBudgetUsd: 0,
  enforceGeminiFreeTierQuota: true,
  commercialMultiTenantEnabled: false,
};

export const INITIAL_PROJECTS: ProjectWorkspace[] = [];

function safeGet<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined' || !window.localStorage) return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeSet<T>(key: string, value: T): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export const storage = {
  loadFavorites: (): FavoritePrompt[] => safeGet(KEYS.favorites, []),
  saveFavorites: (items: FavoritePrompt[]): void => safeSet(KEYS.favorites, items),

  loadHistory: (): HistoryEntry[] => safeGet(KEYS.history, []),
  saveHistory: (items: HistoryEntry[]): void => safeSet(KEYS.history, items.slice(0, 200)),

  loadProjects: (): ProjectWorkspace[] => safeGet(KEYS.projects, INITIAL_PROJECTS),
  saveProjects: (items: ProjectWorkspace[]): void => safeSet(KEYS.projects, items),

  loadCustomTemplates: (): EducationalTemplate[] => safeGet(KEYS.customTemplates, []),
  saveCustomTemplates: (items: EducationalTemplate[]): void => safeSet(KEYS.customTemplates, items),

  loadTemplateOverrides: (): Record<string, EducationalTemplate> =>
    safeGet(KEYS.templateOverrides, {}),
  saveTemplateOverrides: (overrides: Record<string, EducationalTemplate>): void =>
    safeSet(KEYS.templateOverrides, overrides),

  hasSavedProviderSettings: (): boolean => {
    if (typeof window === 'undefined' || !window.localStorage) return false;
    try {
      return window.localStorage.getItem(KEYS.providerSettings) !== null;
    } catch {
      return false;
    }
  },

  loadProviderSettings: (): ProviderSettingsState => {
    const saved = safeGet<Partial<ProviderSettingsState>>(KEYS.providerSettings, {});
    return {
      ...DEFAULT_PROVIDER_SETTINGS,
      ...saved,
      executionMode:
        saved.executionMode === 'gemini' || saved.executionMode === 'hybrid'
          ? saved.executionMode
          : 'mock',
    };
  },
  saveProviderSettings: (settings: ProviderSettingsState): void =>
    safeSet(KEYS.providerSettings, settings),

  loadUsageLogs: (): UsageLog[] => safeGet(KEYS.usageLogs, []),
  saveUsageLogs: (logs: UsageLog[]): void => safeSet(KEYS.usageLogs, logs.slice(0, 300)),

  loadLocale: (): UILocale => {
    const val = safeGet<string>(KEYS.locale, 'en');
    return val === 'fr' || val === 'ar' ? val : 'en';
  },
  saveLocale: (locale: UILocale): void => safeSet(KEYS.locale, locale),

  loadTheme: (): 'light' | 'dark' => {
    const val = safeGet<string>(KEYS.theme, 'light');
    return val === 'dark' ? 'dark' : 'light';
  },
  saveTheme: (theme: 'light' | 'dark'): void => safeSet(KEYS.theme, theme),
};
