import React, { useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Copy,
  Database,
  Download,
  ExternalLink,
  Lock,
  RefreshCw,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Upload,
} from 'lucide-react';
import type {
  ConnectionModeStatus,
  ExecutionMode,
  GeminiFreeTierQuota,
  ProviderSettingsState,
  ProviderStatus,
  ProviderTestResult,
  SupabaseCloudStatus,
  UILocale,
  UsageLog,
} from '../types/teachlora';
import type { TranslationDictionary } from '../i18n/translations';
import { SUPABASE_RLS_SCHEMA_SQL } from '../data/cloudSchemaBlueprint';
import { Button, FieldLabel, SurfaceCard, TextInput, ToggleSwitch } from './ui/primitives';
import { cn, copyToClipboard, downloadTextFile, formatCurrency, formatDateTime } from '../lib/utils';

interface ProviderSettingsViewProps {
  t: TranslationDictionary;
  settings: ProviderSettingsState;
  onChangeSettings: (next: ProviderSettingsState) => void;
  providers: ProviderStatus[];
  connectionStatuses: ConnectionModeStatus;
  geminiQuota: GeminiFreeTierQuota;
  supabaseStatus: SupabaseCloudStatus;
  testResults: Record<string, ProviderTestResult>;
  testingProviderId: string | null;
  onTestProvider: (providerId: string) => void;
  onRefreshServerStatus: () => void;
  refreshingStatus: boolean;
  currentPrompt: string;
}

export const ProviderSettingsView: React.FC<ProviderSettingsViewProps> = ({
  t,
  settings,
  onChangeSettings,
  providers,
  connectionStatuses,
  geminiQuota,
  supabaseStatus,
  testResults,
  testingProviderId,
  onTestProvider,
  onRefreshServerStatus,
  refreshingStatus,
  currentPrompt,
}) => {
  const [copiedSql, setCopiedSql] = useState(false);

  const handleCopySql = async () => {
    const ok = await copyToClipboard(SUPABASE_RLS_SCHEMA_SQL);
    if (ok) {
      setCopiedSql(true);
      setTimeout(() => setCopiedSql(false), 1800);
    }
  };

  const handleSelectMode = (mode: ExecutionMode) => {
    if (mode === 'mock') {
      onChangeSettings({
        ...settings,
        executionMode: 'mock',
        activeProvider: 'mock',
      });
      return;
    }
    if (mode === 'gemini') {
      onChangeSettings({
        ...settings,
        executionMode: 'gemini',
        activeProvider: 'gemini',
      });
      return;
    }
    onChangeSettings({
      ...settings,
      executionMode: 'hybrid',
      activeProvider: settings.activeProvider === 'mock' ? 'gemini' : settings.activeProvider,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            {t.providers.heading}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-3xl">
            {t.providers.subheading}
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          <Button
            variant="outline"
            size="sm"
            disabled={refreshingStatus}
            onClick={onRefreshServerStatus}
          >
            <RefreshCw className={cn('w-4 h-4', refreshingStatus && 'animate-spin')} />
            {refreshingStatus ? 'Refreshing...' : 'Refresh Server Status'}
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() =>
              onChangeSettings({
                activeProvider: 'mock',
                executionMode: 'mock',
                requireExplicitCostApproval: true,
                monthlyBudgetUsd: 0,
                enforceGeminiFreeTierQuota: true,
                commercialMultiTenantEnabled: false,
              })
            }
          >
            <RotateCcw className="w-4 h-4" />
            Reset to $0 MOCK Defaults
          </Button>
        </div>
      </div>

      {/* Explicit MOCK · GEMINI · HYBRID Connection Status Matrix */}
      <div className="space-y-3">
        <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
          {t.providers.connectionMatrixTitle}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <SurfaceCard className="p-5 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-mono font-bold text-slate-900 dark:text-slate-100">MOCK</span>
              <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-400">
                <CheckCircle2 className="w-3.5 h-3.5" />
                {connectionStatuses.mock.label}
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              {connectionStatuses.mock.detail}
            </p>
          </SurfaceCard>

          <SurfaceCard className="p-5 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-mono font-bold text-slate-900 dark:text-slate-100">GEMINI</span>
              <span
                className={cn(
                  'inline-flex items-center gap-1 font-semibold',
                  connectionStatuses.gemini.state === 'configured'
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : 'text-amber-700 dark:text-amber-400'
                )}
              >
                {connectionStatuses.gemini.state === 'configured' ? (
                  <ShieldCheck className="w-3.5 h-3.5" />
                ) : (
                  <ShieldAlert className="w-3.5 h-3.5" />
                )}
                {connectionStatuses.gemini.label}
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              {connectionStatuses.gemini.detail}
            </p>
          </SurfaceCard>

          <SurfaceCard className="p-5 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-mono font-bold text-slate-900 dark:text-slate-100">HYBRID</span>
              <span
                className={cn(
                  'inline-flex items-center gap-1 font-semibold',
                  connectionStatuses.hybrid.state === 'ready'
                    ? 'text-indigo-700 dark:text-indigo-400'
                    : 'text-slate-600 dark:text-slate-400'
                )}
              >
                <Activity className="w-3.5 h-3.5" />
                {connectionStatuses.hybrid.label}
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              {connectionStatuses.hybrid.detail}
            </p>
          </SurfaceCard>
        </div>
      </div>

      {/* Mode, Zero-Cost $0 Budget & Gemini Free-Tier Quota Enforcement */}
      <SurfaceCard className="p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              {t.providers.mockModeTitle}
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
              {t.providers.mockModeDesc}
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg shrink-0">
            {(
              [
                { id: 'mock', label: t.header.modeMock },
                { id: 'gemini', label: t.header.modeGemini },
                { id: 'hybrid', label: t.header.modeHybrid },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleSelectMode(opt.id)}
                className={cn(
                  'px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap',
                  settings.executionMode === opt.id
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-white'
                    : 'text-slate-600 dark:text-slate-400'
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
          <div className="space-y-2 divide-y divide-slate-100 dark:divide-slate-800">
            <ToggleSwitch
              checked={settings.requireExplicitCostApproval}
              onChange={(val) =>
                onChangeSettings({ ...settings, requireExplicitCostApproval: val })
              }
              label={t.providers.costApprovalLabel}
              description="Requires explicit approval before sending any prompt to external API adapters."
            />
            <ToggleSwitch
              checked={settings.enforceGeminiFreeTierQuota}
              onChange={(val) =>
                onChangeSettings({ ...settings, enforceGeminiFreeTierQuota: val })
              }
              label={t.providers.geminiQuotaToggle}
              description={`Current server window: ${geminiQuota.requestsLastMinute}/${geminiQuota.maxPerMinute} RPM · ${geminiQuota.requestsToday}/${geminiQuota.maxPerDay} RPD remaining today (${geminiQuota.remainingToday}).`}
            />
          </div>
          <div>
            <FieldLabel htmlFor="monthly-budget">{t.providers.monthlyBudgetLabel}</FieldLabel>
            <TextInput
              id="monthly-budget"
              type="number"
              min={0}
              max={500}
              step={1}
              value={settings.monthlyBudgetUsd}
              onChange={(e) => {
                const n = Number(e.target.value);
                onChangeSettings({
                  ...settings,
                  monthlyBudgetUsd: Number.isNaN(n) ? 0 : Math.max(0, Math.min(500, n)),
                });
              }}
              className="max-w-xs tabular-nums"
            />
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
              Initial default: <strong>$0.00 USD</strong> (Zero-Cost Development Mode). Paid adapters
              (OpenAI, OmniRoute) remain automatically blocked while budget is $0.00.
            </p>
          </div>
        </div>
      </SurfaceCard>

      {/* Server Provider Adapter Matrix with Honest Connection Verification */}
      <SurfaceCard className="overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {t.providers.serverStatus}
          </h2>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            All API keys stay strictly in server process.env · Missing keys never block startup
          </span>
        </div>
        <div className="divide-y divide-slate-200 dark:divide-slate-800">
          {providers.map((provider) => {
            const isSelected = settings.activeProvider === provider.id;
            const testResult = testResults[provider.id];
            const isTesting = testingProviderId === provider.id;
            const blockedByZeroBudget =
              !provider.freeTierSupported &&
              provider.kind === 'llm' &&
              settings.monthlyBudgetUsd <= 0;

            return (
              <div key={provider.id} className="p-5 space-y-3">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1 max-w-2xl">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {provider.name}
                      </span>
                      <span className="text-xs text-slate-400" aria-hidden="true">
                        ·
                      </span>
                      <span className="text-xs font-mono text-slate-600 dark:text-slate-400">
                        {provider.modelLabel}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      {provider.notes}
                    </p>
                    <div className="flex flex-wrap items-center gap-3 text-xs pt-0.5">
                      {provider.configured ? (
                        <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-medium">
                          <ShieldCheck className="w-3.5 h-3.5" />
                          {t.providers.configured}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-400">
                          <ShieldAlert className="w-3.5 h-3.5" />
                          {t.providers.notConfigured}
                        </span>
                      )}
                      {blockedByZeroBudget && (
                        <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-400 font-medium">
                          <Lock className="w-3.5 h-3.5" />
                          Blocked by $0.00 budget cap
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 flex-wrap">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={isTesting}
                      onClick={() => onTestProvider(provider.id)}
                    >
                      {isTesting ? t.providers.testingConnection : t.providers.testConnection}
                    </Button>

                    {provider.kind !== 'image-external' && (
                      <Button
                        variant={isSelected ? 'primary' : 'secondary'}
                        size="sm"
                        onClick={() =>
                          onChangeSettings({
                            ...settings,
                            activeProvider: provider.id,
                            executionMode:
                              provider.id === 'mock'
                                ? 'mock'
                                : provider.id === 'gemini'
                                  ? 'gemini'
                                  : 'hybrid',
                          })
                        }
                      >
                        {isSelected ? 'Selected' : 'Select Adapter'}
                      </Button>
                    )}

                    {provider.externalUrl && (
                      <a
                        href={provider.externalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => {
                          void copyToClipboard(currentPrompt);
                        }}
                        className="inline-flex items-center gap-1.5 h-9 px-3 text-xs font-medium rounded-lg border border-slate-200 bg-white text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap"
                      >
                        {t.providers.copyAndOpen}
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                </div>

                {testResult && (
                  <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-3.5 py-2.5 text-xs flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={cn(
                        'font-medium',
                        testResult.ok
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : testResult.status === 'unconfigured' ||
                              testResult.status === 'external-only'
                            ? 'text-amber-700 dark:text-amber-400'
                            : 'text-rose-700 dark:text-rose-400'
                      )}
                    >
                      [{testResult.status.toUpperCase()}] {testResult.message}
                    </span>
                    <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                      {typeof testResult.latencyMs === 'number' ? `${testResult.latencyMs}ms · ` : ''}
                      {new Date(testResult.checkedAt).toLocaleTimeString()}
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </SurfaceCard>

      {/* Commercial Multi-Tenant Production Gate & Optional Supabase RLS */}
      <SurfaceCard className="p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
          <div className="space-y-1">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <Database className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              {t.providers.commercialGateTitle}
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 max-w-2xl leading-relaxed">
              {supabaseStatus.commercialMultiTenantReady
                ? t.providers.commercialGateReady
                : t.providers.commercialGateBlocked}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0 flex-wrap">
            <Button
              variant={settings.commercialMultiTenantEnabled ? 'primary' : 'outline'}
              size="sm"
              disabled={!supabaseStatus.commercialMultiTenantReady}
              onClick={() =>
                onChangeSettings({
                  ...settings,
                  commercialMultiTenantEnabled: !settings.commercialMultiTenantEnabled,
                })
              }
            >
              <Lock className="w-3.5 h-3.5" />
              {!supabaseStatus.commercialMultiTenantReady
                ? 'Commercial Multi-Tenant Locked'
                : settings.commercialMultiTenantEnabled
                  ? 'Commercial Multi-Tenant Active'
                  : 'Enable Commercial Multi-Tenant'}
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={testingProviderId === 'supabase'}
              onClick={() => onTestProvider('supabase')}
            >
              {testingProviderId === 'supabase'
                ? t.providers.testingConnection
                : 'Check Supabase Readiness'}
            </Button>
          </div>
        </div>

        {/* Supabase Requirement Checklist */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          {[
            { label: 'Local Dev Storage', ok: true, value: 'localStorage Active ($0)' },
            {
              label: 'Supabase Auth URL/Anon',
              ok: supabaseStatus.urlConfigured && supabaseStatus.anonKeyConfigured,
              value:
                supabaseStatus.urlConfigured && supabaseStatus.anonKeyConfigured
                  ? 'Configured'
                  : 'Optional Locally',
            },
            {
              label: 'Server Service Role',
              ok: supabaseStatus.serviceKeyConfigured,
              value: supabaseStatus.serviceKeyConfigured ? 'Configured' : 'Not Set',
            },
            {
              label: 'PostgreSQL RLS Verified',
              ok: supabaseStatus.rlsPoliciesVerified,
              value: supabaseStatus.rlsPoliciesVerified ? 'Verified' : 'Required for Commercial',
            },
          ].map((row) => (
            <div
              key={row.label}
              className="rounded-lg border border-slate-200 dark:border-slate-800 p-3 space-y-1"
            >
              <div className="text-slate-500 dark:text-slate-400">{row.label}</div>
              <div
                className={cn(
                  'font-semibold inline-flex items-center gap-1.5',
                  row.ok
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : 'text-amber-700 dark:text-amber-400'
                )}
              >
                {row.ok ? (
                  <CheckCircle2 className="w-3.5 h-3.5" />
                ) : (
                  <AlertTriangle className="w-3.5 h-3.5" />
                )}
                {row.value}
              </div>
            </div>
          ))}
        </div>

        {testResults.supabase && (
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-3.5 py-2.5 text-xs text-slate-700 dark:text-slate-300">
            [{testResults.supabase.status.toUpperCase()}] {testResults.supabase.message}
          </div>
        )}

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              {t.providers.cloudRoadmapTitle}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
              {t.providers.cloudRoadmapDesc}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Button variant="outline" size="sm" onClick={handleCopySql}>
              <Copy className="w-3.5 h-3.5" />
              {copiedSql ? t.header.copied : 'Copy SQL'}
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() =>
                downloadTextFile('teachlora-supabase-rls-schema.sql', SUPABASE_RLS_SCHEMA_SQL)
              }
            >
              <Download className="w-3.5 h-3.5" />
              Download SQL
            </Button>
          </div>
        </div>
        <pre
          dir="ltr"
          className="max-h-56 overflow-y-auto rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-4 font-mono text-xs text-slate-800 dark:text-slate-200"
        >
          {SUPABASE_RLS_SCHEMA_SQL}
        </pre>
      </SurfaceCard>
    </div>
  );
};

interface UsageDashboardViewProps {
  t: TranslationDictionary;
  locale: UILocale;
  logs: UsageLog[];
  totalLocalActions: number;
  monthlyBudgetUsd: number;
  geminiQuota: GeminiFreeTierQuota;
  onExportWorkspaceBackup: () => void;
  onImportWorkspaceBackup: (rawJson: string) => { ok: boolean; message: string };
}

export const UsageDashboardView: React.FC<UsageDashboardViewProps> = ({
  t,
  locale,
  logs,
  totalLocalActions,
  monthlyBudgetUsd,
  geminiQuota,
  onExportWorkspaceBackup,
  onImportWorkspaceBackup,
}) => {
  const [backupNotice, setBackupNotice] = useState<{ ok: boolean; message: string } | null>(null);
  const backupInputRef = React.useRef<HTMLInputElement | null>(null);
  const liveLogs = logs.filter((l) => l.mode !== 'mock' && l.status === 'completed');
  const totalSpend = logs.reduce((acc, item) => acc + item.estimatedCostUsd, 0);
  const remaining = Math.max(0, monthlyBudgetUsd - totalSpend);
  const pct =
    monthlyBudgetUsd > 0 ? Math.min(100, (totalSpend / monthlyBudgetUsd) * 100) : totalSpend > 0 ? 100 : 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          {t.usage.heading}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-3xl">
          {t.usage.subheading}
        </p>
      </div>

      {/* 4-Column KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <SurfaceCard className="p-5">
          <div className="text-xs text-slate-500 dark:text-slate-400">{t.usage.freePrompts}</div>
          <div className="text-2xl font-bold text-slate-900 dark:text-slate-100 mt-1 tabular-nums">
            {totalLocalActions}
          </div>
          <div className="text-xs text-emerald-700 dark:text-emerald-400 mt-1">$0.00 local cost</div>
        </SurfaceCard>

        <SurfaceCard className="p-5">
          <div className="text-xs text-slate-500 dark:text-slate-400">{t.usage.liveApiCalls}</div>
          <div className="text-2xl font-bold text-slate-900 dark:text-slate-100 mt-1 tabular-nums">
            {liveLogs.length}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
            Gemini Free Quota: {geminiQuota.remainingToday}/{geminiQuota.maxPerDay} left today
          </div>
        </SurfaceCard>

        <SurfaceCard className="p-5">
          <div className="text-xs text-slate-500 dark:text-slate-400">{t.usage.estimatedSpend}</div>
          <div className="text-2xl font-bold text-slate-900 dark:text-slate-100 mt-1 font-mono tabular-nums">
            {formatCurrency(totalSpend)}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Of {formatCurrency(monthlyBudgetUsd)} cap
          </div>
        </SurfaceCard>

        <SurfaceCard className="p-5">
          <div className="text-xs text-slate-500 dark:text-slate-400">
            {t.usage.budgetRemaining}
          </div>
          <div className="text-2xl font-bold text-emerald-700 dark:text-emerald-400 mt-1 font-mono tabular-nums">
            {formatCurrency(remaining)}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
            {monthlyBudgetUsd === 0 ? 'Zero-cost mode locked' : `${pct.toFixed(1)}% utilized`}
          </div>
        </SurfaceCard>
      </div>

      {/* Budget Ceiling Bar */}
      <SurfaceCard className="p-5 space-y-2.5">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-slate-900 dark:text-slate-100">
            Monthly AI Budget Guardrail ({formatCurrency(monthlyBudgetUsd)} Ceiling)
          </span>
          <span className="font-mono text-slate-600 dark:text-slate-400 tabular-nums">
            {formatCurrency(totalSpend)} / {formatCurrency(monthlyBudgetUsd)}
          </span>
        </div>
        <div className="h-2.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
          <div
            className="h-full bg-indigo-600 dark:bg-indigo-400 transition-all duration-200"
            style={{ width: `${Math.max(pct, 0)}%` }}
          />
        </div>
        <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span>
            Zero-Cost Development Mode defaults to $0.00 monthly budget and MOCK mode. Paid external
            APIs stay blocked until you raise the ceiling and approve execution.
          </span>
        </div>
      </SurfaceCard>

      {/* Local Workspace Portability (Backup / Restore JSON) */}
      <SurfaceCard className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Local Workspace Backup & Restore (JSON)
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Export or restore your favorites, projects, custom templates, and edits across browsers at $0.00 without requiring Supabase.
          </p>
          {backupNotice && (
            <p
              className={cn(
                'text-xs font-medium pt-1',
                backupNotice.ok
                  ? 'text-emerald-700 dark:text-emerald-400'
                  : 'text-rose-700 dark:text-rose-400'
              )}
            >
              {backupNotice.message}
            </p>
          )}
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <input
            ref={backupInputRef}
            type="file"
            accept=".json,application/json"
            className="hidden"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              if (file.size > 5 * 1024 * 1024) {
                setBackupNotice({
                  ok: false,
                  message: 'Restore rejected: backup JSON file exceeds the 5 MB safety limit.',
                });
                e.target.value = '';
                return;
              }
              const text = await file.text();
              const result = onImportWorkspaceBackup(text);
              setBackupNotice(result);
              e.target.value = '';
            }}
          />
          <Button variant="outline" size="sm" onClick={() => backupInputRef.current?.click()}>
            <Upload className="w-4 h-4" />
            Restore Backup
          </Button>
          <Button variant="secondary" size="sm" onClick={onExportWorkspaceBackup}>
            <Download className="w-4 h-4" />
            Export Backup
          </Button>
        </div>
      </SurfaceCard>

      {/* Activity Ledger Table */}
      <SurfaceCard className="overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {t.usage.recentLedger}
          </h2>
        </div>
        {logs.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
            {t.usage.noLogs}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-start border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 text-xs text-slate-600 dark:text-slate-400">
                  <th className="py-3 px-4 text-start font-semibold">Timestamp</th>
                  <th className="py-3 px-4 text-start font-semibold">Provider & Mode</th>
                  <th className="py-3 px-4 text-start font-semibold">Resource & Status</th>
                  <th className="py-3 px-4 text-end font-semibold">Tokens (In / Out)</th>
                  <th className="py-3 px-4 text-end font-semibold">Est. Cost</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-sm">
                {logs.map((log) => (
                  <tr key={log.id}>
                    <td className="py-3 px-4 text-xs text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap">
                      {formatDateTime(log.timestamp, locale)}
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-800 dark:text-slate-200 whitespace-nowrap">
                      {log.providerId} · <span className="uppercase">{log.mode}</span>
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-600 dark:text-slate-400">
                      {t.modules[log.resourceType].label} · {log.status}
                    </td>
                    <td className="py-3 px-4 text-end font-mono text-xs text-slate-600 dark:text-slate-300 tabular-nums">
                      {log.inputTokens} / {log.outputTokens}
                    </td>
                    <td className="py-3 px-4 text-end font-mono text-xs text-slate-800 dark:text-slate-200 tabular-nums">
                      {formatCurrency(log.estimatedCostUsd)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </SurfaceCard>
    </div>
  );
};
