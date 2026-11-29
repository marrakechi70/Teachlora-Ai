import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BarChart3,
  Bookmark,
  BookOpen,
  Clock,
  FolderKanban,
  Layers,
  Menu,
  Moon,
  SlidersHorizontal,
  Sparkles,
  Sun,
  Wrench,
  X,
} from 'lucide-react';
import type {
  BatchPromptItem,
  ConnectionModeStatus,
  EducationalTemplate,
  FavoritePrompt,
  GeminiFreeTierQuota,
  HistoryEntry,
  NavSection,
  ProjectWorkspace,
  PromptConfig,
  ProviderSettingsState,
  ProviderStatus,
  ProviderTestResult,
  SupabaseCloudStatus,
  UILocale,
  UsageLog,
} from './types/teachlora';
import { TRANSLATIONS } from './i18n/translations';
import {
  DEFAULT_PROMPT_CONFIG,
  estimatePromptMetrics,
  generateDeterministicPrompt,
} from './engine/promptEngine';
import { computePromptFingerprint, detectPromptDuplicate } from './engine/duplicateDetector';
import { evaluateEnvironmentConfig, GEMINI_FREE_TIER_MAX_RPD, GEMINI_FREE_TIER_MAX_RPM } from './engine/providerPolicy';
import { getBuiltInTemplateCatalog } from './data/templateCatalog';
import { DEFAULT_PROVIDER_SETTINGS, storage } from './lib/storage';
import { z } from 'zod';
import { EducationalTemplateSchema, PromptConfigSchema } from './types/teachlora';
import { downloadTextFile } from './lib/utils';
import { PromptWorkspace } from './components/PromptWorkspace';
import { TemplateMarketplace } from './components/TemplateMarketplace';
import { CustomTemplateBuilder } from './components/CustomTemplateBuilder';
import { BatchProduction } from './components/BatchProduction';
import { FavoritesView, HistoryView } from './components/FavoritesAndHistory';
import { ProjectsView } from './components/ProjectsView';
import { ProviderSettingsView, UsageDashboardView } from './components/ProvidersAndUsage';
import { Button, DialogModal } from './components/ui/primitives';
import { cn } from './lib/utils';

const INITIAL_ENV_EVAL = evaluateEnvironmentConfig({});

const INITIAL_GEMINI_QUOTA: GeminiFreeTierQuota = {
  enforced: true,
  requestsLastMinute: 0,
  maxPerMinute: GEMINI_FREE_TIER_MAX_RPM,
  requestsToday: 0,
  maxPerDay: GEMINI_FREE_TIER_MAX_RPD,
  remainingMinute: GEMINI_FREE_TIER_MAX_RPM,
  remainingToday: GEMINI_FREE_TIER_MAX_RPD,
  withinQuota: true,
};

export default function App() {
  const [section, setSection] = useState<NavSection>('generator');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [locale, setLocale] = useState<UILocale>(() => storage.loadLocale());
  const [theme, setTheme] = useState<'light' | 'dark'>(() => storage.loadTheme());

  const [config, setConfig] = useState<PromptConfig>(DEFAULT_PROMPT_CONFIG);
  const [manualPrompt, setManualPrompt] = useState<string | null>(null);

  const [favorites, setFavorites] = useState<FavoritePrompt[]>(() => storage.loadFavorites());
  const [history, setHistory] = useState<HistoryEntry[]>(() => storage.loadHistory());
  const [projects, setProjects] = useState<ProjectWorkspace[]>(() => storage.loadProjects());
  const [customTemplates, setCustomTemplates] = useState<EducationalTemplate[]>(() =>
    storage.loadCustomTemplates()
  );
  const [templateOverrides, setTemplateOverrides] = useState<Record<string, EducationalTemplate>>(
    () => storage.loadTemplateOverrides()
  );
  const [providerSettings, setProviderSettings] = useState<ProviderSettingsState>(() =>
    storage.loadProviderSettings()
  );
  const [usageLogs, setUsageLogs] = useState<UsageLog[]>(() => storage.loadUsageLogs());

  const [providers, setProviders] = useState<ProviderStatus[]>(INITIAL_ENV_EVAL.providers);
  const [connectionStatuses, setConnectionStatuses] = useState<ConnectionModeStatus>(
    INITIAL_ENV_EVAL.connectionStatuses
  );
  const [supabaseStatus, setSupabaseStatus] = useState<SupabaseCloudStatus>(
    INITIAL_ENV_EVAL.supabase
  );
  const [geminiQuota, setGeminiQuota] = useState<GeminiFreeTierQuota>(INITIAL_GEMINI_QUOTA);

  const [testResults, setTestResults] = useState<Record<string, ProviderTestResult>>({});
  const [testingProviderId, setTestingProviderId] = useState<string | null>(null);
  const [refreshingStatus, setRefreshingStatus] = useState(false);

  const [pendingExecutionPrompt, setPendingExecutionPrompt] = useState<string | null>(null);
  const [liveExecutionOutput, setLiveExecutionOutput] = useState<{
    status: 'idle' | 'loading' | 'success' | 'error' | 'mock-info';
    text?: string;
    message?: string;
    externalUrl?: string;
    providerName?: string;
  }>({ status: 'idle' });

  const t = TRANSLATIONS[locale];
  const builtInCatalog = useMemo(() => getBuiltInTemplateCatalog(), []);
  const allTemplates = useMemo(() => {
    const mergedBuiltIn = builtInCatalog.map((tpl) => templateOverrides[tpl.id] ?? tpl);
    const mergedCustom = customTemplates.map((tpl) => templateOverrides[tpl.id] ?? tpl);
    return [...mergedCustom, ...mergedBuiltIn];
  }, [customTemplates, builtInCatalog, templateOverrides]);

  // Apply RTL/LTR & Language on <html>
  useEffect(() => {
    const dir = locale === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.setAttribute('dir', dir);
    document.documentElement.setAttribute('lang', locale);
    storage.saveLocale(locale);
  }, [locale]);

  // Apply Light/Dark class on <html>
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    storage.saveTheme(theme);
  }, [theme]);

  const workspaceHydratedRef = useRef(false);

  const refreshServerStatus = async () => {
    setRefreshingStatus(true);
    try {
      const res = await fetch('/api/providers/status');
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data.providers)) setProviders(data.providers);
      if (data.connectionStatuses) setConnectionStatuses(data.connectionStatuses);
      if (data.supabase) setSupabaseStatus(data.supabase);
      if (data.geminiQuota) setGeminiQuota(data.geminiQuota);

      if (
        !storage.hasSavedProviderSettings() &&
        data.connectionStatuses?.gemini?.state === 'configured'
      ) {
        const liveGeminiSettings: ProviderSettingsState = {
          ...DEFAULT_PROVIDER_SETTINGS,
          executionMode: 'gemini',
          activeProvider: 'gemini',
        };
        setProviderSettings(liveGeminiSettings);
        storage.saveProviderSettings(liveGeminiSettings);
      }
    } catch {
      // Zero-cost local fallback remains operational even without API keys
    } finally {
      setRefreshingStatus(false);
    }
  };

  // Fetch server-side provider statuses and hydrate real persisted workspace from /api/workspace
  useEffect(() => {
    let active = true;
    const init = async () => {
      try {
        const wsRes = await fetch('/api/workspace');
        if (wsRes.ok && active) {
          const wsData = await wsRes.json();
          const ws = wsData?.workspace;
          if (ws) {
            const hasServerData =
              (ws.favorites?.length ?? 0) > 0 ||
              (ws.projects?.length ?? 0) > 0 ||
              (ws.history?.length ?? 0) > 0 ||
              (ws.customTemplates?.length ?? 0) > 0 ||
              Object.keys(ws.templateOverrides ?? {}).length > 0 ||
              (ws.usageLogs?.length ?? 0) > 0 ||
              ws.providerSettings !== null;

            if (hasServerData) {
              if (Array.isArray(ws.favorites)) {
                setFavorites(ws.favorites);
                storage.saveFavorites(ws.favorites);
              }
              if (Array.isArray(ws.projects)) {
                setProjects(ws.projects);
                storage.saveProjects(ws.projects);
              }
              if (Array.isArray(ws.history)) {
                setHistory(ws.history);
                storage.saveHistory(ws.history);
              }
              if (Array.isArray(ws.customTemplates)) {
                setCustomTemplates(ws.customTemplates);
                storage.saveCustomTemplates(ws.customTemplates);
              }
              if (ws.templateOverrides && typeof ws.templateOverrides === 'object') {
                setTemplateOverrides(ws.templateOverrides);
                storage.saveTemplateOverrides(ws.templateOverrides);
              }
              if (Array.isArray(ws.usageLogs)) {
                setUsageLogs(ws.usageLogs);
                storage.saveUsageLogs(ws.usageLogs);
              }
              if (ws.providerSettings) {
                setProviderSettings(ws.providerSettings);
                storage.saveProviderSettings(ws.providerSettings);
              }
            }
          }
        }
      } catch {
        // Retain localStorage state if backend workspace store is unreachable
      } finally {
        if (active) {
          workspaceHydratedRef.current = true;
        }
      }
      if (active) {
        await refreshServerStatus();
      }
    };
    void init();
    return () => {
      active = false;
    };
  }, []);

  // Persist real workspace changes back to the Express backend (/api/workspace)
  useEffect(() => {
    if (!workspaceHydratedRef.current) return;
    const timer = window.setTimeout(() => {
      void fetch('/api/workspace', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          favorites,
          projects,
          history,
          customTemplates,
          templateOverrides,
          usageLogs,
          providerSettings,
        }),
      }).catch(() => {
        // localStorage remains up to date on transient network failure
      });
    }, 400);
    return () => window.clearTimeout(timer);
  }, [
    favorites,
    projects,
    history,
    customTemplates,
    templateOverrides,
    usageLogs,
    providerSettings,
  ]);

  const currentPromptText = useMemo(
    () => (manualPrompt !== null ? manualPrompt : generateDeterministicPrompt(config)),
    [config, manualPrompt]
  );

  const currentFingerprint = useMemo(() => computePromptFingerprint(config), [config]);

  const existingFingerprints = useMemo(() => {
    const map: Array<{ title: string; fingerprint: string; topic?: string }> = [];
    favorites.forEach((f) =>
      map.push({ title: f.title, fingerprint: f.fingerprint, topic: f.config.topic })
    );
    history.forEach((h) =>
      map.push({ title: h.title, fingerprint: h.fingerprint, topic: h.topic })
    );
    return map;
  }, [favorites, history]);

  const duplicateCheck = useMemo(
    () => detectPromptDuplicate(currentFingerprint, config.topic, existingFingerprints),
    [currentFingerprint, config.topic, existingFingerprints]
  );

  const isCurrentFavorite = useMemo(
    () => favorites.some((f) => f.fingerprint === currentFingerprint),
    [favorites, currentFingerprint]
  );

  const currentMonthSpendUsd = useMemo(
    () => usageLogs.reduce((acc, item) => acc + item.estimatedCostUsd, 0),
    [usageLogs]
  );

  const recordHistory = (
    action: HistoryEntry['action'],
    promptText: string,
    providerUsed = 'deterministic-local',
    estimatedCostUsd = 0,
    sourceConfig: PromptConfig = config
  ) => {
    const fp = computePromptFingerprint(sourceConfig);
    const entry: HistoryEntry = {
      id: `HIS-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      title: `${sourceConfig.subject}: ${sourceConfig.topic}`,
      resourceType: sourceConfig.resourceType,
      subject: sourceConfig.subject,
      topic: sourceConfig.topic,
      config: { ...sourceConfig },
      promptText,
      fingerprint: fp,
      action,
      providerUsed,
      estimatedCostUsd,
      createdAt: new Date().toISOString(),
    };
    setHistory((prev) => {
      const next = [entry, ...prev].slice(0, 200);
      storage.saveHistory(next);
      return next;
    });
  };

  const handleSaveFavorite = (promptText: string) => {
    setFavorites((prev) => {
      const exists = prev.find((f) => f.fingerprint === currentFingerprint);
      let next: FavoritePrompt[];
      if (exists) {
        next = prev.filter((f) => f.fingerprint !== currentFingerprint);
      } else {
        const fav: FavoritePrompt = {
          id: `FAV-${Date.now().toString(36)}`,
          title: `${config.topic} (${t.modules[config.resourceType].label})`,
          config: { ...config },
          promptText,
          isManuallyEdited: manualPrompt !== null,
          fingerprint: currentFingerprint,
          createdAt: new Date().toISOString(),
        };
        next = [fav, ...prev];
        recordHistory('saved', promptText, 'deterministic-local', 0);
      }
      storage.saveFavorites(next);
      return next;
    });
  };

  const handleFavoriteTemplate = (tpl: EducationalTemplate) => {
    const fp = computePromptFingerprint(tpl.config);
    const promptText = generateDeterministicPrompt(tpl.config);
    setFavorites((prev) => {
      if (prev.some((f) => f.fingerprint === fp)) return prev;
      const fav: FavoritePrompt = {
        id: `FAV-${Date.now().toString(36)}`,
        title: `${tpl.id}: ${tpl.title}`,
        config: { ...tpl.config },
        promptText,
        isManuallyEdited: false,
        fingerprint: fp,
        createdAt: new Date().toISOString(),
      };
      const next = [fav, ...prev];
      storage.saveFavorites(next);
      return next;
    });
  };

  const handleSaveEditedTemplate = (edited: EducationalTemplate) => {
    setTemplateOverrides((prev) => {
      const next = { ...prev, [edited.id]: edited };
      storage.saveTemplateOverrides(next);
      return next;
    });
  };

  const handleResetEditedTemplate = (templateId: string) => {
    setTemplateOverrides((prev) => {
      const next = { ...prev };
      delete next[templateId];
      storage.saveTemplateOverrides(next);
      return next;
    });
  };

  const editedTemplateIds = useMemo(
    () => new Set(Object.keys(templateOverrides)),
    [templateOverrides]
  );

  const handleLoadTemplate = (tpl: EducationalTemplate) => {
    setConfig({ ...tpl.config });
    setManualPrompt(null);
    setLiveExecutionOutput({ status: 'idle' });
    setSection('generator');
  };

  const handleAssignToProject = (projectId: string, promptText: string) => {
    const promptId = `PR-${Date.now().toString(36)}`;
    setProjects((prev) => {
      const next = prev.map((p) =>
        p.id === projectId
          ? {
              ...p,
              promptIds: Array.from(new Set([...p.promptIds, promptId])),
              updatedAt: new Date().toISOString(),
            }
          : p
      );
      storage.saveProjects(next);
      return next;
    });
    recordHistory('saved', promptText, 'project-assignment', 0);
  };

  const handleTestProvider = async (providerId: string) => {
    setTestingProviderId(providerId);
    try {
      const res = await fetch('/api/providers/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ providerId }),
      });
      const result = (await res.json()) as ProviderTestResult;
      setTestResults((prev) => ({ ...prev, [providerId]: result }));
    } catch (err) {
      setTestResults((prev) => ({
        ...prev,
        [providerId]: {
          providerId,
          ok: false,
          configured: false,
          status: 'error',
          message: err instanceof Error ? err.message : 'Unable to reach verification route.',
          checkedAt: new Date().toISOString(),
        },
      }));
    } finally {
      setTestingProviderId(null);
    }
  };

  const executeProviderRequest = async (promptText: string, approved: boolean) => {
    setPendingExecutionPrompt(null);
    setLiveExecutionOutput({ status: 'loading' });

    try {
      const res = await fetch('/api/providers/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          providerId: providerSettings.activeProvider,
          mode: providerSettings.executionMode,
          promptText,
          resourceType: config.resourceType,
          userApprovedCost: approved,
          monthlyBudgetUsd: providerSettings.monthlyBudgetUsd,
          currentMonthSpendUsd,
          enforceGeminiFreeTierQuota: providerSettings.enforceGeminiFreeTierQuota,
        }),
      });
      const data = await res.json();

      if (data.geminiQuota) {
        setGeminiQuota(data.geminiQuota);
      }

      const metrics = estimatePromptMetrics(promptText);
      const status: UsageLog['status'] = res.ok
        ? 'completed'
        : data.action === 'blocked-budget'
          ? 'blocked-budget'
          : data.action === 'blocked-quota'
            ? 'blocked-quota'
            : data.action === 'external-handoff'
              ? 'external-handoff'
              : 'blocked-unconfigured';

      const newLog: UsageLog = {
        id: `LOG-${Date.now().toString(36)}`,
        timestamp: new Date().toISOString(),
        providerId: providerSettings.activeProvider,
        mode: providerSettings.executionMode,
        resourceType: config.resourceType,
        inputTokens: data.inputTokens ?? metrics.estimatedTokens,
        outputTokens: data.outputTokens ?? 0,
        estimatedCostUsd: data.estimatedCostUsd ?? 0,
        status,
      };

      setUsageLogs((prev) => {
        const next = [newLog, ...prev].slice(0, 300);
        storage.saveUsageLogs(next);
        return next;
      });

      if (!res.ok) {
        setLiveExecutionOutput({
          status: 'error',
          message: data.error || 'Provider execution could not be completed.',
          externalUrl: data.externalUrl,
        });
        return;
      }

      if (data.mode === 'mock') {
        setLiveExecutionOutput({
          status: 'mock-info',
          message: data.message,
        });
        return;
      }

      recordHistory('ai-executed', promptText, data.providerId, data.estimatedCostUsd ?? 0);
      setLiveExecutionOutput({
        status: 'success',
        text: data.outputText,
        providerName: `${data.providerId} (${data.model || 'live'})`,
        message: `Completed via ${data.providerId}. Remember: human scientific and pedagogical review is required before commercial publishing.`,
      });
    } catch (err) {
      setLiveExecutionOutput({
        status: 'error',
        message:
          err instanceof Error
            ? `Network error contacting server adapter: ${err.message}`
            : 'Network error contacting server adapter.',
      });
    }
  };

  const handleRequestExecute = (promptText: string) => {
    if (providerSettings.executionMode === 'mock' || providerSettings.activeProvider === 'mock') {
      void executeProviderRequest(promptText, false);
      return;
    }
    if (providerSettings.requireExplicitCostApproval) {
      setPendingExecutionPrompt(promptText);
    } else {
      void executeProviderRequest(promptText, true);
    }
  };

  const handleBatchGenerated = (items: BatchPromptItem[]) => {
    const valid = items.filter((i) => i.validationErrors.length === 0);
    if (valid.length === 0) return;
    const batchEntry: HistoryEntry = {
      id: `HIS-BATCH-${Date.now().toString(36)}`,
      title: `Batch CSV Run (${valid.length} prompts)`,
      resourceType: valid[0].config.resourceType,
      subject: `${valid.length} Subjects`,
      topic: `Batch Generation: ${valid[0].config.topic}${valid.length > 1 ? ` +${valid.length - 1} more` : ''}`,
      config: valid[0].config,
      promptText: valid[0].promptText,
      fingerprint: valid[0].fingerprint,
      action: 'batch',
      providerUsed: 'deterministic-batch',
      estimatedCostUsd: 0,
      createdAt: new Date().toISOString(),
    };
    setHistory((prev) => {
      const next = [batchEntry, ...prev].slice(0, 200);
      storage.saveHistory(next);
      return next;
    });
  };

  const handleExportWorkspaceBackup = () => {
    const payload = {
      app: 'Teachlora AI Prompt Generator Ultimate 2027',
      version: 1,
      exportedAt: new Date().toISOString(),
      favorites,
      projects,
      customTemplates,
      templateOverrides,
    };
    downloadTextFile(
      `teachlora-workspace-backup-${new Date().toISOString().slice(0, 10)}.json`,
      JSON.stringify(payload, null, 2),
      'application/json;charset=utf-8'
    );
  };

  const handleImportWorkspaceBackup = (rawJson: string): { ok: boolean; message: string } => {
    try {
      if (rawJson.length > 5 * 1024 * 1024) {
        return {
          ok: false,
          message: 'Backup file exceeds the 5 MB safety limit.',
        };
      }
      const parsed = JSON.parse(rawJson);
      const BackupSchema = z.object({
        favorites: z
          .array(
            z.object({
              id: z.string().max(100),
              title: z.string().max(300),
              config: PromptConfigSchema,
              promptText: z.string().max(50000),
              isManuallyEdited: z.boolean(),
              fingerprint: z.string().max(128),
              createdAt: z.string().max(64),
            })
          )
          .max(500)
          .optional(),
        customTemplates: z.array(EducationalTemplateSchema).max(500).optional(),
        templateOverrides: z
          .record(z.string().max(100), EducationalTemplateSchema)
          .refine((rec) => Object.keys(rec).length <= 500, {
            message: 'Too many template overrides in backup (max 500).',
          })
          .optional(),
        projects: z
          .array(
            z.object({
              id: z.string().max(100),
              name: z.string().max(200),
              curriculum: z.string().max(200),
              gradeLevel: z.string().max(100),
              description: z.string().max(2000),
              scientificReviewed: z.boolean(),
              pedagogicalReviewed: z.boolean(),
              answerKeySeparated: z.boolean(),
              promptIds: z.array(z.string().max(100)).max(500),
              createdAt: z.string().max(64),
              updatedAt: z.string().max(64),
            })
          )
          .max(200)
          .optional(),
      });
      const check = BackupSchema.safeParse(parsed);
      if (!check.success) {
        return {
          ok: false,
          message: `Invalid backup format: ${check.error.issues[0]?.message || 'Schema mismatch'}`,
        };
      }
      if (check.data.favorites) {
        setFavorites(check.data.favorites);
        storage.saveFavorites(check.data.favorites);
      }
      if (check.data.projects) {
        setProjects(check.data.projects);
        storage.saveProjects(check.data.projects);
      }
      if (check.data.customTemplates) {
        setCustomTemplates(check.data.customTemplates);
        storage.saveCustomTemplates(check.data.customTemplates);
      }
      if (check.data.templateOverrides) {
        setTemplateOverrides(check.data.templateOverrides);
        storage.saveTemplateOverrides(check.data.templateOverrides);
      }
      return {
        ok: true,
        message: `Restored ${check.data.favorites?.length ?? 0} favorites, ${check.data.projects?.length ?? 0} projects, and ${check.data.customTemplates?.length ?? 0} custom templates.`,
      };
    } catch (err) {
      return {
        ok: false,
        message: err instanceof Error ? err.message : 'Unable to parse backup JSON.',
      };
    }
  };

  const activeModeLabel =
    providerSettings.executionMode === 'mock'
      ? t.header.modeMock
      : providerSettings.executionMode === 'gemini'
        ? t.header.modeGemini
        : t.header.modeHybrid;

  const navItems: Array<{ id: NavSection; label: string; icon: React.ReactNode; count?: number }> = [
    { id: 'generator', label: t.nav.generator, icon: <Sparkles className="w-4 h-4 shrink-0" /> },
    {
      id: 'templates',
      label: t.nav.templates,
      icon: <BookOpen className="w-4 h-4 shrink-0" />,
      count: allTemplates.length,
    },
    { id: 'builder', label: t.nav.builder, icon: <Wrench className="w-4 h-4 shrink-0" /> },
    { id: 'batch', label: t.nav.batch, icon: <Layers className="w-4 h-4 shrink-0" /> },
    {
      id: 'favorites',
      label: t.nav.favorites,
      icon: <Bookmark className="w-4 h-4 shrink-0" />,
      count: favorites.length,
    },
    {
      id: 'projects',
      label: t.nav.projects,
      icon: <FolderKanban className="w-4 h-4 shrink-0" />,
      count: projects.length,
    },
    {
      id: 'history',
      label: t.nav.history,
      icon: <Clock className="w-4 h-4 shrink-0" />,
      count: history.length,
    },
    {
      id: 'providers',
      label: t.nav.providers,
      icon: <SlidersHorizontal className="w-4 h-4 shrink-0" />,
    },
    { id: 'usage', label: t.nav.usage, icon: <BarChart3 className="w-4 h-4 shrink-0" /> },
  ];

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="h-16 px-5 flex items-center justify-between border-b border-slate-200 dark:border-slate-800 shrink-0">
        <div className="min-w-0">
          <div className="font-display text-base font-bold tracking-tight text-slate-900 dark:text-white truncate">
            {t.brandShort}
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
            {t.brandSubtitle}
          </div>
        </div>
        <button
          type="button"
          className="lg:hidden p-2 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
          onClick={() => setMobileMenuOpen(false)}
          aria-label="Close navigation"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto p-3 space-y-1" aria-label="Primary Navigation">
        {navItems.map((item) => {
          const active = section === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setSection(item.id);
                setMobileMenuOpen(false);
              }}
              className={cn(
                'w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg text-sm transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-indigo-600',
                active
                  ? 'bg-indigo-50 text-indigo-900 font-semibold dark:bg-indigo-950/60 dark:text-indigo-100'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/70 dark:hover:text-white'
              )}
            >
              <span className="flex items-center gap-2.5 min-w-0">
                {item.icon}
                <span className="truncate">{item.label}</span>
              </span>
              {typeof item.count === 'number' && (
                <span className="text-xs text-slate-400 dark:text-slate-500 tabular-nums shrink-0">
                  {item.count}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Explicit MOCK / GEMINI / HYBRID Status Footer inside Sidebar */}
      <div className="p-4 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400 space-y-1.5">
        <div className="font-semibold text-slate-800 dark:text-slate-200 flex items-center justify-between">
          <span>{activeModeLabel}</span>
          <span className="font-mono tabular-nums">${providerSettings.monthlyBudgetUsd}/mo</span>
        </div>
        <div className="text-[11px] leading-relaxed">
          MOCK: Ready · GEMINI:{' '}
          {connectionStatuses.gemini.state === 'configured' ? 'Configured' : 'Optional'} · HYBRID:{' '}
          {connectionStatuses.hybrid.state === 'ready' ? 'Ready' : 'Local-Only'}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 bg-white dark:bg-slate-900 border-e border-slate-200 dark:border-slate-800 sticky top-0 h-screen">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex bg-slate-950/50"
          onClick={() => setMobileMenuOpen(false)}
        >
          <aside
            className="w-72 max-w-[85vw] bg-white dark:bg-slate-900 h-full border-e border-slate-200 dark:border-slate-800"
            onClick={(e) => e.stopPropagation()}
          >
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Header */}
        <header className="sticky top-0 z-30 h-16 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xs border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ms-2 rounded-lg text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="font-semibold text-slate-900 dark:text-white whitespace-nowrap shrink-0">
                {t.brandShort}
              </span>
              <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">
                /
              </span>
              <span className="text-slate-600 dark:text-slate-300 truncate">
                {t.nav[section]}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setSection('providers')}
              className="hidden md:inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>{activeModeLabel}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">${providerSettings.monthlyBudgetUsd}</span>
            </button>

            {/* Language Segmented Selector: EN / FR / AR (RTL) */}
            <div
              className="flex items-center p-0.5 bg-slate-100 dark:bg-slate-800 rounded-lg"
              role="group"
              aria-label={t.header.language}
            >
              {(['en', 'fr', 'ar'] as const).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setLocale(code)}
                  className={cn(
                    'px-2.5 py-1.5 text-xs font-semibold rounded-md transition-colors uppercase cursor-pointer whitespace-nowrap',
                    locale === code
                      ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-white'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                  )}
                >
                  {code}
                </button>
              ))}
            </div>

            {/* Dark / Light Theme Toggle */}
            <Button
              variant="outline"
              size="sm"
              aria-label={theme === 'dark' ? t.header.lightMode : t.header.darkMode}
              onClick={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </Button>
          </div>
        </header>

        {/* Main Viewport */}
        <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {section === 'generator' && (
            <PromptWorkspace
              t={t}
              config={config}
              onChangeConfig={(next) => {
                setConfig(next);
                if (manualPrompt !== null) setManualPrompt(null);
              }}
              onResetConfig={() => {
                setConfig(DEFAULT_PROMPT_CONFIG);
                setManualPrompt(null);
                setLiveExecutionOutput({ status: 'idle' });
              }}
              manualPrompt={manualPrompt}
              onChangeManualPrompt={setManualPrompt}
              fingerprint={currentFingerprint}
              duplicateCheck={duplicateCheck}
              isFavorite={isCurrentFavorite}
              onSaveFavorite={handleSaveFavorite}
              onRecordHistory={recordHistory}
              projects={projects}
              onAssignToProject={handleAssignToProject}
              providerSettings={providerSettings}
              providers={providers}
              onRequestExecute={handleRequestExecute}
              liveExecutionOutput={liveExecutionOutput}
              onNavigateTo={(target) => setSection(target)}
            />
          )}

          {section === 'templates' && (
            <TemplateMarketplace
              t={t}
              templates={allTemplates}
              editedTemplateIds={editedTemplateIds}
              onLoadTemplate={handleLoadTemplate}
              onImportTemplates={(imported) => {
                setCustomTemplates((prev) => {
                  const next = [...imported, ...prev];
                  storage.saveCustomTemplates(next);
                  return next;
                });
              }}
              onFavoriteTemplate={handleFavoriteTemplate}
              onSaveEditedTemplate={handleSaveEditedTemplate}
              onResetEditedTemplate={handleResetEditedTemplate}
              onCopyTemplatePrompt={(tpl, promptText) =>
                recordHistory('copied', promptText, 'template-catalog-local', 0, tpl.config)
              }
            />
          )}

          {section === 'builder' && (
            <CustomTemplateBuilder
              t={t}
              customTemplates={customTemplates}
              onSaveCustomTemplate={(tpl) => {
                setCustomTemplates((prev) => {
                  const next = [tpl, ...prev.filter((item) => item.id !== tpl.id)];
                  storage.saveCustomTemplates(next);
                  return next;
                });
              }}
              onDeleteCustomTemplate={(id) => {
                setCustomTemplates((prev) => {
                  const next = prev.filter((item) => item.id !== id);
                  storage.saveCustomTemplates(next);
                  return next;
                });
              }}
              onLoadTemplate={handleLoadTemplate}
            />
          )}

          {section === 'batch' && (
            <BatchProduction
              t={t}
              existingFingerprints={existingFingerprints}
              onBatchGenerated={handleBatchGenerated}
              onLoadConfigToWorkspace={(cfg) => {
                setConfig({ ...cfg });
                setManualPrompt(null);
                setSection('generator');
              }}
            />
          )}

          {section === 'favorites' && (
            <FavoritesView
              t={t}
              locale={locale}
              favorites={favorites}
              onLoadFavorite={(fav) => {
                setConfig({ ...fav.config });
                setManualPrompt(fav.isManuallyEdited ? fav.promptText : null);
                setSection('generator');
              }}
              onDeleteFavorite={(id) => {
                setFavorites((prev) => {
                  const next = prev.filter((f) => f.id !== id);
                  storage.saveFavorites(next);
                  return next;
                });
              }}
              onOpenWorkspace={() => setSection('generator')}
            />
          )}

          {section === 'projects' && (
            <ProjectsView
              t={t}
              locale={locale}
              projects={projects}
              onCreateProject={(prj) => {
                setProjects((prev) => {
                  const next = [prj, ...prev];
                  storage.saveProjects(next);
                  return next;
                });
              }}
              onUpdateProject={(updated) => {
                setProjects((prev) => {
                  const next = prev.map((p) => (p.id === updated.id ? updated : p));
                  storage.saveProjects(next);
                  return next;
                });
              }}
              onDeleteProject={(id) => {
                setProjects((prev) => {
                  const next = prev.filter((p) => p.id !== id);
                  storage.saveProjects(next);
                  return next;
                });
              }}
            />
          )}

          {section === 'history' && (
            <HistoryView
              t={t}
              locale={locale}
              history={history}
              onRestoreHistory={(entry) => {
                setConfig({ ...entry.config });
                setManualPrompt(null);
                setSection('generator');
              }}
              onClearHistory={() => {
                setHistory([]);
                storage.saveHistory([]);
              }}
            />
          )}

          {section === 'providers' && (
            <ProviderSettingsView
              t={t}
              settings={providerSettings}
              onChangeSettings={(next) => {
                setProviderSettings(next);
                storage.saveProviderSettings(next);
              }}
              providers={providers}
              connectionStatuses={connectionStatuses}
              geminiQuota={geminiQuota}
              supabaseStatus={supabaseStatus}
              testResults={testResults}
              testingProviderId={testingProviderId}
              onTestProvider={handleTestProvider}
              onRefreshServerStatus={() => void refreshServerStatus()}
              refreshingStatus={refreshingStatus}
              currentPrompt={currentPromptText}
            />
          )}

          {section === 'usage' && (
            <UsageDashboardView
              t={t}
              locale={locale}
              logs={usageLogs}
              totalLocalActions={history.length + favorites.length}
              monthlyBudgetUsd={providerSettings.monthlyBudgetUsd}
              geminiQuota={geminiQuota}
              onExportWorkspaceBackup={handleExportWorkspaceBackup}
              onImportWorkspaceBackup={handleImportWorkspaceBackup}
            />
          )}
        </main>
      </div>

      {/* Explicit Paid API Cost Approval Modal */}
      <DialogModal
        open={pendingExecutionPrompt !== null}
        onClose={() => setPendingExecutionPrompt(null)}
        title={t.approvalModal.title}
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {t.approvalModal.body}
          </p>
          <div className="rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-3 text-xs text-slate-700 dark:text-slate-300 space-y-1 tabular-nums">
            <div>
              Mode & Adapter:{' '}
              <strong className="uppercase">
                {providerSettings.executionMode} / {providerSettings.activeProvider}
              </strong>
            </div>
            <div>
              Estimated input size:{' '}
              <strong>
                ~{estimatePromptMetrics(pendingExecutionPrompt || '').estimatedTokens} tokens
              </strong>
            </div>
            <div>
              Monthly ceiling: <strong>${providerSettings.monthlyBudgetUsd}.00</strong>
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" size="sm" onClick={() => setPendingExecutionPrompt(null)}>
              {t.approvalModal.cancel}
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                if (pendingExecutionPrompt) {
                  void executeProviderRequest(pendingExecutionPrompt, true);
                }
              }}
            >
              {t.approvalModal.approve}
            </Button>
          </div>
        </div>
      </DialogModal>
    </div>
  );
}
