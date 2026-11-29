import express from 'express';
import { z } from 'zod';
import { GoogleGenAI } from '@google/genai';
import {
  evaluateBudgetGuardrail,
  evaluateEnvironmentConfig,
  EXTERNAL_TOOL_URLS,
  GeminiFreeTierQuotaTracker,
  isSafeExternalHttpsUrl,
} from '../engine/providerPolicy.ts';
import {
  createFileWorkspaceStore,
  WorkspaceSnapshotSchema,
  type WorkspaceStore,
} from './workspaceStore.ts';

const ExecuteRequestSchema = z.object({
  providerId: z.enum(['mock', 'gemini', 'openai', 'omniroute', 'ideogram', 'canva', 'midjourney']),
  mode: z.enum(['mock', 'gemini', 'hybrid']),
  promptText: z.string().trim().min(20).max(20000),
  resourceType: z.string().trim().min(2).max(64),
  userApprovedCost: z.boolean(),
  monthlyBudgetUsd: z.number().min(0).max(10000).optional(),
  currentMonthSpendUsd: z.number().min(0).max(10000).optional(),
  enforceGeminiFreeTierQuota: z.boolean().optional(),
});

const TestProviderSchema = z.object({
  providerId: z.enum([
    'mock',
    'gemini',
    'openai',
    'omniroute',
    'ideogram',
    'canva',
    'midjourney',
    'supabase',
  ]),
});

export interface ProviderRouterOptions {
  getEnv?: () => Record<string, string | undefined>;
  quotaTracker?: GeminiFreeTierQuotaTracker;
  initialMonthSpendUsd?: number;
  workspaceStore?: WorkspaceStore;
}

export function createProviderRouter(options: ProviderRouterOptions = {}): express.Router {
  const router = express.Router();
  const getEnv = options.getEnv ?? (() => process.env);
  const geminiQuotaTracker = options.quotaTracker ?? new GeminiFreeTierQuotaTracker();
  const workspaceStore = options.workspaceStore ?? createFileWorkspaceStore();
  const persistedSpend = workspaceStore
    .load()
    .usageLogs.reduce((acc, log) => acc + (log.estimatedCostUsd || 0), 0);
  let serverTrackedSpendUsd = options.initialMonthSpendUsd ?? persistedSpend;

  router.get('/health', (_req, res) => {
    const envStatus = evaluateEnvironmentConfig(getEnv());
    res.json({
      status: 'ok',
      defaultMode: envStatus.defaultMode,
      monthlyBudgetUsd: envStatus.defaultMonthlyBudgetUsd,
      zeroCostDevMode: envStatus.defaultMode === 'mock' && envStatus.defaultMonthlyBudgetUsd === 0,
      startupBlocked: false,
    });
  });

  router.get('/workspace', (_req, res) => {
    const snapshot = workspaceStore.load();
    res.json({
      ok: true,
      workspace: snapshot,
    });
  });

  router.put('/workspace', (req, res) => {
    const parsed = WorkspaceSnapshotSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        ok: false,
        error: 'Invalid workspace payload',
        details: parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`),
      });
      return;
    }
    const saved = workspaceStore.save(parsed.data);
    res.json({
      ok: true,
      workspace: saved,
    });
  });

  router.get('/providers/status', (_req, res) => {
    const envStatus = evaluateEnvironmentConfig(getEnv());
    res.json({
      defaultMode: envStatus.defaultMode,
      defaultMonthlyBudgetUsd: envStatus.defaultMonthlyBudgetUsd,
      providers: envStatus.providers,
      supabase: envStatus.supabase,
      connectionStatuses: envStatus.connectionStatuses,
      geminiQuota: geminiQuotaTracker.getStatus(),
    });
  });

  router.post('/providers/test', async (req, res) => {
    const parsed = TestProviderSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ ok: false, error: 'Invalid providerId' });
      return;
    }

    const env = getEnv();
    const { providerId } = parsed.data;
    const checkedAt = new Date().toISOString();
    const startMs = Date.now();

    if (providerId === 'mock') {
      res.json({
        providerId: 'mock',
        ok: true,
        configured: true,
        status: 'ready',
        message:
          'Local deterministic prompt engine verified. All 500 templates operate at $0.00 without API keys.',
        checkedAt,
        latencyMs: Date.now() - startMs,
      });
      return;
    }

    if (providerId === 'ideogram' || providerId === 'canva' || providerId === 'midjourney') {
      res.json({
        providerId,
        ok: false,
        configured: false,
        status: 'external-only',
        externalUrl: EXTERNAL_TOOL_URLS[providerId],
        message: `${providerId} has no direct API integration configured. Use Copy Prompt + open ${EXTERNAL_TOOL_URLS[providerId]} directly.`,
        checkedAt,
      });
      return;
    }

    if (providerId === 'supabase') {
      const { supabase } = evaluateEnvironmentConfig(env);
      const supabaseUrl = env.SUPABASE_URL?.trim() || '';
      const serviceKey = env.SUPABASE_SERVICE_ROLE_KEY?.trim() || '';
      const anonKey = env.SUPABASE_ANON_KEY?.trim() || '';

      if (!supabase.urlConfigured || !supabase.anonKeyConfigured || !isSafeExternalHttpsUrl(supabaseUrl)) {
        res.json({
          providerId: 'supabase',
          ok: false,
          configured: false,
          status: 'unconfigured',
          message:
            'Supabase is optional in local development (running on server workspace + localStorage). Configure SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY, and apply the SQL schema before commercial multi-tenant launch.',
          checkedAt,
        });
        return;
      }

      try {
        const cleanBase = supabaseUrl.replace(/\/+$/, '');
        const authHealthRes = await fetch(`${cleanBase}/auth/v1/health`, {
          method: 'GET',
          headers: { apikey: anonKey },
          redirect: 'error',
        });

        if (!authHealthRes.ok) {
          res.json({
            providerId: 'supabase',
            ok: false,
            configured: true,
            status: 'error',
            message: `Supabase auth health check returned HTTP ${authHealthRes.status}. Verify SUPABASE_URL and project status.`,
            checkedAt,
            latencyMs: Date.now() - startMs,
          });
          return;
        }

        if (!supabase.serviceKeyConfigured) {
          res.json({
            providerId: 'supabase',
            ok: false,
            configured: true,
            status: 'error',
            message:
              'Supabase Auth is reachable, but SUPABASE_SERVICE_ROLE_KEY is missing on the server.',
            checkedAt,
            latencyMs: Date.now() - startMs,
          });
          return;
        }

        const tableCheckRes = await fetch(`${cleanBase}/rest/v1/projects?select=id&limit=1`, {
          method: 'GET',
          headers: {
            apikey: serviceKey,
            Authorization: `Bearer ${serviceKey}`,
          },
          redirect: 'error',
        });

        if (!tableCheckRes.ok) {
          res.json({
            providerId: 'supabase',
            ok: false,
            configured: true,
            status: 'error',
            message: `Supabase Auth connected, but PostgreSQL schema check returned HTTP ${tableCheckRes.status}. Run the Supabase RLS SQL Blueprint first.`,
            checkedAt,
            latencyMs: Date.now() - startMs,
          });
          return;
        }

        if (!supabase.commercialMultiTenantReady) {
          res.json({
            providerId: 'supabase',
            ok: false,
            configured: true,
            status: 'error',
            message:
              'Supabase Auth and PostgreSQL tables are reachable, but TEACHLORA_SUPABASE_RLS_VERIFIED="true" is still required before activating multi-tenant commercial mode.',
            checkedAt,
            latencyMs: Date.now() - startMs,
          });
          return;
        }

        res.json({
          providerId: 'supabase',
          ok: true,
          configured: true,
          status: 'connected',
          message:
            'Verified live Supabase Auth health, PostgreSQL projects table, and RLS verification flag.',
          checkedAt,
          latencyMs: Date.now() - startMs,
        });
      } catch (err) {
        res.json({
          providerId: 'supabase',
          ok: false,
          configured: true,
          status: 'error',
          message:
            err instanceof Error
              ? `Unable to reach Supabase endpoint: ${err.message}`
              : 'Unable to reach Supabase endpoint.',
          checkedAt,
          latencyMs: Date.now() - startMs,
        });
      }
      return;
    }

    if (providerId === 'gemini') {
      const apiKey = env.GEMINI_API_KEY?.trim();
      if (!apiKey || apiKey.length <= 8) {
        res.json({
          providerId: 'gemini',
          ok: false,
          configured: false,
          status: 'unconfigured',
          externalUrl: EXTERNAL_TOOL_URLS.gemini,
          message:
            'GEMINI_API_KEY is not set on the server. Optional in MOCK mode — no simulated connection returned.',
          checkedAt,
        });
        return;
      }

      try {
        const ai = new GoogleGenAI({
          apiKey,
          httpOptions: {
            headers: {
              'User-Agent': 'aistudio-build',
            },
          },
        });
        await ai.models.get({ model: 'gemini-4-hydrogen' });
        res.json({
          providerId: 'gemini',
          ok: true,
          configured: true,
          status: 'connected',
          message:
            'Verified live connection to Gemini API (gemini-4-hydrogen metadata check, 0 generation tokens used).',
          checkedAt,
          latencyMs: Date.now() - startMs,
        });
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Unable to reach Gemini API';
        res.json({
          providerId: 'gemini',
          ok: false,
          configured: true,
          status: 'error',
          message: `Gemini verification failed: ${msg}`,
          checkedAt,
          latencyMs: Date.now() - startMs,
        });
      }
      return;
    }

    if (providerId === 'openai') {
      const apiKey = env.OPENAI_API_KEY?.trim();
      if (!apiKey || apiKey.length <= 8) {
        res.json({
          providerId: 'openai',
          ok: false,
          configured: false,
          status: 'unconfigured',
          externalUrl: EXTERNAL_TOOL_URLS.openai,
          message:
            'OPENAI_API_KEY is not configured on the server. Copy the prompt and open ChatGPT directly.',
          checkedAt,
        });
        return;
      }

      try {
        const upstream = await fetch('https://api.openai.com/v1/models/gpt-4o-mini', {
          method: 'GET',
          headers: { Authorization: `Bearer ${apiKey}` },
          redirect: 'error',
        });
        if (!upstream.ok) {
          res.json({
            providerId: 'openai',
            ok: false,
            configured: true,
            status: 'error',
            message: `OpenAI model check failed with HTTP ${upstream.status}.`,
            checkedAt,
            latencyMs: Date.now() - startMs,
          });
          return;
        }
        res.json({
          providerId: 'openai',
          ok: true,
          configured: true,
          status: 'connected',
          message: 'Verified OpenAI server credentials (0 generation tokens consumed).',
          checkedAt,
          latencyMs: Date.now() - startMs,
        });
      } catch (err) {
        res.json({
          providerId: 'openai',
          ok: false,
          configured: true,
          status: 'error',
          message: err instanceof Error ? err.message : 'OpenAI connection test failed.',
          checkedAt,
        });
      }
      return;
    }

    if (providerId === 'omniroute') {
      const apiKey = env.OMNIROUTE_API_KEY?.trim();
      const baseUrl = env.OMNIROUTE_BASE_URL?.trim() || '';
      if (!apiKey || apiKey.length <= 8 || !isSafeExternalHttpsUrl(baseUrl)) {
        res.json({
          providerId: 'omniroute',
          ok: false,
          configured: false,
          status: 'unconfigured',
          externalUrl: EXTERNAL_TOOL_URLS.omniroute,
          message:
            'OmniRoute requires both OMNIROUTE_API_KEY and a public HTTPS OMNIROUTE_BASE_URL on the server.',
          checkedAt,
        });
        return;
      }

      try {
        const upstream = await fetch(`${baseUrl.replace(/\/+$/, '')}/models`, {
          method: 'GET',
          headers: { Authorization: `Bearer ${apiKey}` },
          redirect: 'error',
        });
        if (!upstream.ok) {
          res.json({
            providerId: 'omniroute',
            ok: false,
            configured: true,
            status: 'error',
            message: `OmniRoute check returned HTTP ${upstream.status}.`,
            checkedAt,
            latencyMs: Date.now() - startMs,
          });
          return;
        }
        res.json({
          providerId: 'omniroute',
          ok: true,
          configured: true,
          status: 'connected',
          message: 'Verified OmniRoute HTTPS router endpoint (0 generation tokens consumed).',
          checkedAt,
          latencyMs: Date.now() - startMs,
        });
      } catch (err) {
        res.json({
          providerId: 'omniroute',
          ok: false,
          configured: true,
          status: 'error',
          message: err instanceof Error ? err.message : 'OmniRoute connection test failed.',
          checkedAt,
        });
      }
    }
  });

  router.post('/providers/execute', async (req, res) => {
    const parsed = ExecuteRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        ok: false,
        error: 'Invalid request payload',
        details: parsed.error.issues.map((i) => i.message),
      });
      return;
    }

    const env = getEnv();
    const {
      providerId,
      mode,
      promptText,
      userApprovedCost,
      monthlyBudgetUsd = 0,
      currentMonthSpendUsd = 0,
      enforceGeminiFreeTierQuota = true,
    } = parsed.data;
    const inputTokens = Math.ceil(promptText.length / 4);

    if (mode === 'mock' || providerId === 'mock') {
      res.json({
        ok: true,
        mode: 'mock',
        providerId: 'mock',
        outputText: null,
        message:
          'MOCK mode active ($0.00): Deterministic prompt constructed locally with zero external API calls. No simulated AI response was fabricated.',
        inputTokens,
        outputTokens: 0,
        estimatedCostUsd: 0,
        geminiQuota: geminiQuotaTracker.getStatus(),
      });
      return;
    }

    if (providerId === 'ideogram' || providerId === 'canva' || providerId === 'midjourney') {
      res.status(422).json({
        ok: false,
        action: 'external-handoff',
        externalUrl: EXTERNAL_TOOL_URLS[providerId],
        error: `${providerId} does not have a configured direct API integration. Copy the prompt and open ${EXTERNAL_TOOL_URLS[providerId]} directly.`,
      });
      return;
    }

    if (!userApprovedCost) {
      res.status(403).json({
        ok: false,
        error: 'Explicit user confirmation is required before executing any live AI provider call.',
      });
      return;
    }

    const effectiveProvider = mode === 'gemini' ? 'gemini' : providerId;

    const estimatedCallCostUsd =
      effectiveProvider === 'openai'
        ? Number((((inputTokens + 800) / 1000) * 0.0015).toFixed(5))
        : effectiveProvider === 'omniroute'
          ? Number((((inputTokens + 800) / 1000) * 0.001).toFixed(5))
          : 0;

    const envEval = evaluateEnvironmentConfig(env);
    const serverBudgetCap = envEval.defaultMonthlyBudgetUsd;
    const effectiveMonthlyBudgetUsd = Math.min(monthlyBudgetUsd, serverBudgetCap);
    const effectiveCurrentSpendUsd = Math.max(currentMonthSpendUsd, serverTrackedSpendUsd);

    const budgetCheck = evaluateBudgetGuardrail({
      providerId: effectiveProvider,
      monthlyBudgetUsd: effectiveMonthlyBudgetUsd,
      currentMonthSpendUsd: effectiveCurrentSpendUsd,
      estimatedCallCostUsd,
    });

    if (!budgetCheck.allowed) {
      res.status(402).json({
        ok: false,
        action: 'blocked-budget',
        externalUrl: EXTERNAL_TOOL_URLS[effectiveProvider],
        error: budgetCheck.reason,
      });
      return;
    }

    if (effectiveProvider === 'gemini') {
      const apiKey = env.GEMINI_API_KEY?.trim();
      if (!apiKey || apiKey.length <= 8) {
        res.status(422).json({
          ok: false,
          action: 'external-handoff',
          externalUrl: EXTERNAL_TOOL_URLS.gemini,
          error:
            'GEMINI_API_KEY is not configured on the server. Add it in Settings > Secrets, or continue at $0.00 in MOCK mode and paste into Gemini Web.',
        });
        return;
      }

      if (enforceGeminiFreeTierQuota || effectiveMonthlyBudgetUsd === 0) {
        const quotaResult = geminiQuotaTracker.consume();
        if (!quotaResult.allowed) {
          res.status(429).json({
            ok: false,
            action: 'blocked-quota',
            geminiQuota: quotaResult.status,
            error: quotaResult.reason,
          });
          return;
        }
      }

      try {
        const ai = new GoogleGenAI({
          apiKey,
          httpOptions: {
            headers: {
              'User-Agent': 'aistudio-build',
            },
          },
        });

        const response = await ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: promptText,
          config: {
            systemInstruction:
              'You are an educational publishing assistant. Follow every formatting, curriculum, language, and strict Student-vs-Teacher Answer Key separation instruction in the user prompt. Include a reminder that human scientific and pedagogical review is required before commercial publishing.',
          },
        });

        const outputText = response.text || '';
        const realInputTokens = response.usageMetadata?.promptTokenCount ?? inputTokens;
        const outputTokens =
          response.usageMetadata?.candidatesTokenCount ?? Math.ceil(outputText.length / 4);

        res.json({
          ok: true,
          mode,
          providerId: 'gemini',
          model: 'gemini-4-hydrogen',
          outputText,
          inputTokens: realInputTokens,
          outputTokens,
          estimatedCostUsd: 0,
          geminiQuota: geminiQuotaTracker.getStatus(),
        });
        return;
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Gemini request failed';
        res.status(502).json({
          ok: false,
          geminiQuota: geminiQuotaTracker.getStatus(),
          error: `Gemini provider error: ${msg}. Verify your key in Settings > Secrets or continue in zero-cost MOCK mode.`,
        });
        return;
      }
    }

    if (effectiveProvider === 'openai') {
      const apiKey = env.OPENAI_API_KEY?.trim();
      if (!apiKey || apiKey.length <= 8) {
        res.status(422).json({
          ok: false,
          action: 'external-handoff',
          externalUrl: EXTERNAL_TOOL_URLS.openai,
          error:
            'OPENAI_API_KEY is not configured on the server. Copy the prompt and open ChatGPT directly instead.',
        });
        return;
      }

      try {
        const upstream = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${apiKey}`,
          },
          redirect: 'error',
          body: JSON.stringify({
            model: 'gpt-4o-mini',
            messages: [
              {
                role: 'system',
                content:
                  'Follow every educational requirement and keep Teacher Answer Keys strictly separated from Student Pages.',
              },
              { role: 'user', content: promptText },
            ],
          }),
        });

        if (!upstream.ok) {
          res.status(502).json({
            ok: false,
            error: `OpenAI upstream error (${upstream.status}).`,
          });
          return;
        }

        const data = (await upstream.json()) as {
          choices?: Array<{ message?: { content?: string } }>;
        };
        const outputText = data.choices?.[0]?.message?.content || '';
        const outputTokens = Math.ceil(outputText.length / 4);
        const actualEstimatedCost = Number((((inputTokens + outputTokens) / 1000) * 0.0015).toFixed(5));
        serverTrackedSpendUsd = Number((serverTrackedSpendUsd + actualEstimatedCost).toFixed(5));

        res.json({
          ok: true,
          mode,
          providerId: 'openai',
          model: 'gpt-4o-mini',
          outputText,
          inputTokens,
          outputTokens,
          estimatedCostUsd: actualEstimatedCost,
        });
        return;
      } catch (err) {
        res.status(502).json({
          ok: false,
          error: err instanceof Error ? err.message : 'OpenAI request failed',
        });
        return;
      }
    }

    if (effectiveProvider === 'omniroute') {
      const apiKey = env.OMNIROUTE_API_KEY?.trim();
      const baseUrl = env.OMNIROUTE_BASE_URL?.trim();
      if (!apiKey || apiKey.length <= 8 || !baseUrl || !isSafeExternalHttpsUrl(baseUrl)) {
        res.status(422).json({
          ok: false,
          action: 'external-handoff',
          externalUrl: EXTERNAL_TOOL_URLS.omniroute,
          error:
            'OmniRoute requires a valid public HTTPS OMNIROUTE_BASE_URL and OMNIROUTE_API_KEY on the server. Copy the prompt to use manually.',
        });
        return;
      }

      try {
        const endpoint = `${baseUrl.replace(/\/+$/, '')}/chat/completions`;
        const upstream = await fetch(endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${apiKey}`,
          },
          redirect: 'error',
          body: JSON.stringify({
            model: 'openai/gpt-4o-mini',
            messages: [{ role: 'user', content: promptText }],
          }),
        });

        if (!upstream.ok) {
          res.status(502).json({
            ok: false,
            error: `OmniRoute upstream error (${upstream.status}).`,
          });
          return;
        }

        const data = (await upstream.json()) as {
          choices?: Array<{ message?: { content?: string } }>;
        };
        const outputText = data.choices?.[0]?.message?.content || '';
        const outputTokens = Math.ceil(outputText.length / 4);
        const actualEstimatedCost = Number((((inputTokens + outputTokens) / 1000) * 0.001).toFixed(5));
        serverTrackedSpendUsd = Number((serverTrackedSpendUsd + actualEstimatedCost).toFixed(5));

        res.json({
          ok: true,
          mode,
          providerId: 'omniroute',
          model: 'omniroute-default',
          outputText,
          inputTokens,
          outputTokens,
          estimatedCostUsd: actualEstimatedCost,
        });
        return;
      } catch (err) {
        res.status(502).json({
          ok: false,
          error: err instanceof Error ? err.message : 'OmniRoute request failed',
        });
        return;
      }
    }
  });

  return router;
}
