import type {
  ConnectionModeStatus,
  ExecutionMode,
  GeminiFreeTierQuota,
  ProviderStatus,
  SupabaseCloudStatus,
} from '../types/teachlora';

export const GEMINI_FREE_TIER_MAX_RPM = 10;
export const GEMINI_FREE_TIER_MAX_RPD = 50;

export const EXTERNAL_TOOL_URLS: Record<string, string> = {
  gemini: 'https://gemini.google.com',
  openai: 'https://chatgpt.com',
  omniroute: 'https://openrouter.ai',
  ideogram: 'https://ideogram.ai',
  canva: 'https://www.canva.com',
  midjourney: 'https://www.midjourney.com',
};

function isPrivateOrReservedIpv4(host: string): boolean {
  const parts = host.split('.');
  if (parts.length !== 4 || parts.some((p) => !/^\d{1,3}$/.test(p))) return false;
  const octets = parts.map(Number);
  if (octets.some((o) => o < 0 || o > 255)) return false;
  const [a, b] = octets;
  if (a === 0 || a === 10 || a === 127) return true;
  if (a === 169 && b === 254) return true;
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 192 && b === 168) return true;
  if (a === 100 && b >= 64 && b <= 127) return true; // CGNAT 100.64.0.0/10
  return false;
}

export function isSafeExternalHttpsUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:') return false;
    if (parsed.username || parsed.password) return false;

    const rawHost = parsed.hostname.toLowerCase();
    const host = rawHost.startsWith('[') && rawHost.endsWith(']') ? rawHost.slice(1, -1) : rawHost;
    if (!host) return false;

    if (
      host === 'localhost' ||
      host.endsWith('.localhost') ||
      host.endsWith('.local') ||
      host.endsWith('.internal')
    ) {
      return false;
    }

    if (isPrivateOrReservedIpv4(host)) return false;

    // Block IPv6 loopback, unspecified, link-local, unique local, and IPv4-mapped addresses
    if (host.includes(':')) {
      if (host === '::1' || host === '::' || host === '0:0:0:0:0:0:0:1') return false;
      if (/^(fe[89ab]|fc|fd)/i.test(host)) return false;
      if (host.startsWith('::ffff:')) {
        const mapped = host.slice('::ffff:'.length);
        if (isPrivateOrReservedIpv4(mapped)) return false;
        // Hex form e.g. ::ffff:7f00:1 or ::ffff:a9fe:a9fe
        const hexParts = mapped.split(':');
        if (hexParts.length === 2 && hexParts.every((p) => /^[0-9a-f]{1,4}$/i.test(p))) {
          const hi = Number.parseInt(hexParts[0], 16);
          const lo = Number.parseInt(hexParts[1], 16);
          const ipv4 = `${(hi >> 8) & 0xff}.${hi & 0xff}.${(lo >> 8) & 0xff}.${lo & 0xff}`;
          if (isPrivateOrReservedIpv4(ipv4)) return false;
        }
      }
    }

    return true;
  } catch {
    return false;
  }
}

export class GeminiFreeTierQuotaTracker {
  private timestamps: number[] = [];
  private readonly maxPerMinute: number;
  private readonly maxPerDay: number;

  constructor(
    maxPerMinute = GEMINI_FREE_TIER_MAX_RPM,
    maxPerDay = GEMINI_FREE_TIER_MAX_RPD
  ) {
    this.maxPerMinute = maxPerMinute;
    this.maxPerDay = maxPerDay;
  }

  private prune(nowMs: number): void {
    const dayAgo = nowMs - 24 * 60 * 60 * 1000;
    this.timestamps = this.timestamps.filter((ts) => ts > dayAgo);
  }

  public getStatus(nowMs = Date.now()): GeminiFreeTierQuota {
    this.prune(nowMs);
    const minuteAgo = nowMs - 60 * 1000;
    const requestsLastMinute = this.timestamps.filter((ts) => ts > minuteAgo).length;
    const requestsToday = this.timestamps.length;
    const remainingMinute = Math.max(0, this.maxPerMinute - requestsLastMinute);
    const remainingToday = Math.max(0, this.maxPerDay - requestsToday);

    return {
      enforced: true,
      requestsLastMinute,
      maxPerMinute: this.maxPerMinute,
      requestsToday,
      maxPerDay: this.maxPerDay,
      remainingMinute,
      remainingToday,
      withinQuota: remainingMinute > 0 && remainingToday > 0,
    };
  }

  public consume(nowMs = Date.now()): { allowed: boolean; reason?: string; status: GeminiFreeTierQuota } {
    const status = this.getStatus(nowMs);
    if (status.remainingMinute <= 0) {
      return {
        allowed: false,
        reason: `Gemini free-tier rate limit reached (${this.maxPerMinute} requests/minute). Wait 60 seconds or use zero-cost MOCK mode.`,
        status,
      };
    }
    if (status.remainingToday <= 0) {
      return {
        allowed: false,
        reason: `Gemini free-tier daily quota reached (${this.maxPerDay} requests/day). Continue using all 500 templates in MOCK mode at $0.00 cost.`,
        status,
      };
    }
    this.timestamps.push(nowMs);
    return {
      allowed: true,
      status: this.getStatus(nowMs),
    };
  }
}

export function evaluateEnvironmentConfig(env: Record<string, string | undefined>): {
  defaultMode: ExecutionMode;
  defaultMonthlyBudgetUsd: number;
  providers: ProviderStatus[];
  supabase: SupabaseCloudStatus;
  connectionStatuses: ConnectionModeStatus;
} {
  const hasGemini = Boolean(env.GEMINI_API_KEY && env.GEMINI_API_KEY.trim().length > 8);
  const hasOpenAI = Boolean(env.OPENAI_API_KEY && env.OPENAI_API_KEY.trim().length > 8);
  const omniBase = env.OMNIROUTE_BASE_URL?.trim() || '';
  const hasOmniRoute = Boolean(
    env.OMNIROUTE_API_KEY &&
      env.OMNIROUTE_API_KEY.trim().length > 8 &&
      isSafeExternalHttpsUrl(omniBase)
  );

  const hasSupabaseUrl = Boolean(env.SUPABASE_URL && isSafeExternalHttpsUrl(env.SUPABASE_URL.trim()));
  const hasSupabaseAnon = Boolean(env.SUPABASE_ANON_KEY && env.SUPABASE_ANON_KEY.trim().length > 10);
  const hasSupabaseService = Boolean(
    env.SUPABASE_SERVICE_ROLE_KEY && env.SUPABASE_SERVICE_ROLE_KEY.trim().length > 10
  );
  const rlsVerified = env.TEACHLORA_SUPABASE_RLS_VERIFIED === 'true';

  const rawMode = (env.TEACHLORA_PROVIDER_MODE || '').trim().toLowerCase();
  const defaultMode: ExecutionMode =
    rawMode === 'mock' || rawMode === 'gemini' || rawMode === 'hybrid'
      ? rawMode
      : hasGemini
        ? 'gemini'
        : 'mock';

  const parsedBudget = Number(env.TEACHLORA_MONTHLY_BUDGET_USD ?? '0');
  const defaultMonthlyBudgetUsd =
    Number.isFinite(parsedBudget) && parsedBudget >= 0 ? parsedBudget : 0;

  const providers: ProviderStatus[] = [
    {
      id: 'mock',
      name: 'Teachlora Deterministic Engine (MOCK)',
      kind: 'deterministic',
      configured: true,
      freeTierSupported: true,
      requiresPaidApproval: false,
      estimatedCostPer1kTokensUsd: 0,
      modelLabel: 'Local TypeScript Engine v2027',
      notes:
        'Default zero-cost development mode. Generates all 500 templates deterministically without any external API keys.',
    },
    {
      id: 'gemini',
      name: 'Google Gemini (Free-Tier Quota Enforced)',
      kind: 'llm',
      configured: hasGemini,
      freeTierSupported: true,
      requiresPaidApproval: true,
      estimatedCostPer1kTokensUsd: 0,
      externalUrl: EXTERNAL_TOOL_URLS.gemini,
      modelLabel: 'gemini-4-hydrogen',
      notes:
        'Optional server-side @google/genai adapter with strict free-tier RPM/RPD quota enforcement (10/min, 50/day).',
    },
    {
      id: 'openai',
      name: 'OpenAI (Optional Paid Server Adapter)',
      kind: 'llm',
      configured: hasOpenAI,
      freeTierSupported: false,
      requiresPaidApproval: true,
      estimatedCostPer1kTokensUsd: 0.0015,
      externalUrl: EXTERNAL_TOOL_URLS.openai,
      modelLabel: 'gpt-4o-mini',
      notes:
        'Optional paid adapter via server OPENAI_API_KEY. Blocked automatically while monthly budget is $0.00.',
    },
    {
      id: 'omniroute',
      name: 'OmniRoute (Optional HTTPS Router)',
      kind: 'llm',
      configured: hasOmniRoute,
      freeTierSupported: false,
      requiresPaidApproval: true,
      estimatedCostPer1kTokensUsd: 0.001,
      externalUrl: EXTERNAL_TOOL_URLS.omniroute,
      modelLabel: 'OpenAI-Compatible HTTPS Router',
      notes:
        'Optional server-side router via OMNIROUTE_API_KEY + public HTTPS OMNIROUTE_BASE_URL. Blocked at $0.00 budget.',
    },
    {
      id: 'ideogram',
      name: 'Ideogram (Educational Diagrams & Posters)',
      kind: 'image-external',
      configured: false,
      freeTierSupported: true,
      requiresPaidApproval: false,
      estimatedCostPer1kTokensUsd: 0,
      externalUrl: EXTERNAL_TOOL_URLS.ideogram,
      modelLabel: 'External Copy & Paste Workflow',
      notes: 'Copy deterministic prompt and open Ideogram directly. No simulated image generation.',
    },
    {
      id: 'canva',
      name: 'Canva (Worksheets, Flashcards & Decks)',
      kind: 'image-external',
      configured: false,
      freeTierSupported: true,
      requiresPaidApproval: false,
      estimatedCostPer1kTokensUsd: 0,
      externalUrl: EXTERNAL_TOOL_URLS.canva,
      modelLabel: 'External Copy & Paste Workflow',
      notes: 'Copy deterministic prompt and open Canva directly for print-ready classroom layouts.',
    },
    {
      id: 'midjourney',
      name: 'Midjourney (Watercolor & 3D Illustrations)',
      kind: 'image-external',
      configured: false,
      freeTierSupported: false,
      requiresPaidApproval: false,
      estimatedCostPer1kTokensUsd: 0,
      externalUrl: EXTERNAL_TOOL_URLS.midjourney,
      modelLabel: 'External Copy & Paste Workflow',
      notes: 'Copy deterministic prompt and open Midjourney directly for editorial artwork.',
    },
  ];

  const supabaseConfigured = hasSupabaseUrl && hasSupabaseAnon;
  const commercialMultiTenantReady = supabaseConfigured && hasSupabaseService && rlsVerified;

  const supabase: SupabaseCloudStatus = {
    optionalInLocalDev: true,
    urlConfigured: hasSupabaseUrl,
    anonKeyConfigured: hasSupabaseAnon,
    serviceKeyConfigured: hasSupabaseService,
    rlsPoliciesVerified: rlsVerified,
    commercialMultiTenantReady,
    storageMode: commercialMultiTenantReady ? 'supabase-rls' : 'localStorage-mvp',
  };

  const configuredExternalCount = [hasGemini, hasOpenAI, hasOmniRoute].filter(Boolean).length;

  const connectionStatuses: ConnectionModeStatus = {
    mock: {
      state: 'active',
      label: 'MOCK READY ($0.00)',
      detail: 'All 500 templates and deterministic prompt generation work offline with zero API keys.',
    },
    gemini: hasGemini
      ? {
          state: 'configured',
          label: 'GEMINI CONFIGURED (FREE QUOTA)',
          detail: 'Server GEMINI_API_KEY detected; free-tier quota guardrails active (10 RPM / 50 RPD).',
        }
      : {
          state: 'unconfigured',
          label: 'GEMINI NOT CONFIGURED',
          detail: 'Optional in MOCK mode. Add GEMINI_API_KEY on server or use Copy Prompt + Gemini Web.',
        },
    hybrid:
      configuredExternalCount > 0
        ? {
            state: 'ready',
            label: `HYBRID READY (${configuredExternalCount} SERVER ADAPTER${configuredExternalCount > 1 ? 'S' : ''})`,
            detail:
              'Local deterministic engine paired with configured server adapters under budget and approval guardrails.',
          }
        : {
            state: 'local-only',
            label: 'HYBRID LOCAL-ONLY (NO KEYS)',
            detail:
              'Running in zero-cost local development mode with external copy-and-open tool workflows.',
          },
  };

  return {
    defaultMode,
    defaultMonthlyBudgetUsd,
    providers,
    supabase,
    connectionStatuses,
  };
}

export function evaluateBudgetGuardrail(params: {
  providerId: ProviderStatus['id'];
  monthlyBudgetUsd: number;
  currentMonthSpendUsd: number;
  estimatedCallCostUsd: number;
}): { allowed: boolean; reason?: string } {
  if (params.providerId === 'mock' || params.providerId === 'gemini') {
    // MOCK is always $0.00; Gemini uses free-tier quota enforcement in zero-cost dev mode.
    return { allowed: true };
  }

  if (params.monthlyBudgetUsd <= 0) {
    return {
      allowed: false,
      reason: `Paid provider "${params.providerId}" is blocked because Monthly AI Budget is set to $0.00 (Zero-Cost Development Mode). Keep MOCK/Gemini Free Tier or explicitly raise your budget cap.`,
    };
  }

  if (params.currentMonthSpendUsd + params.estimatedCallCostUsd > params.monthlyBudgetUsd) {
    return {
      allowed: false,
      reason: `Estimated call cost ($${params.estimatedCallCostUsd.toFixed(4)}) would exceed your $${params.monthlyBudgetUsd.toFixed(2)} monthly budget ceiling.`,
    };
  }

  return { allowed: true };
}
