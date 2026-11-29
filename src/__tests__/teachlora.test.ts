import { describe, expect, it } from 'vitest';
import {
  buildQualityChecklist,
  DEFAULT_PROMPT_CONFIG,
  estimatePromptMetrics,
  generateDeterministicPrompt,
} from '../engine/promptEngine';
import {
  computePromptFingerprint,
  detectPromptDuplicate,
} from '../engine/duplicateDetector';
import { buildBatchFromCsv, parseCsvRows, SAMPLE_BATCH_CSV } from '../engine/csvBatch';
import {
  getBuiltInTemplateCatalog,
  parseImportedTemplatesJson,
} from '../data/templateCatalog';
import { TRANSLATIONS } from '../i18n/translations';
import {
  EducationalTemplateSchema,
  PromptConfigSchema,
  RESOURCE_TYPES,
  VISUAL_STYLES,
} from '../types/teachlora';
import {
  evaluateBudgetGuardrail,
  evaluateEnvironmentConfig,
  GeminiFreeTierQuotaTracker,
  isSafeExternalHttpsUrl,
} from '../engine/providerPolicy';
import { DEFAULT_PROVIDER_SETTINGS, INITIAL_PROJECTS } from '../lib/storage';

describe('Teachlora Deterministic Prompt Engine', () => {
  it('generates consistent, deterministic output for identical configs', () => {
    const first = generateDeterministicPrompt(DEFAULT_PROMPT_CONFIG);
    const second = generateDeterministicPrompt(DEFAULT_PROMPT_CONFIG);
    expect(first).toBe(second);
    expect(first).toContain('TEACHLORA EDUCATIONAL RESOURCE PRODUCTION PROMPT');
    expect(first).toContain(DEFAULT_PROMPT_CONFIG.topic);
  });

  it('produces conditional resource-specific sections for every resource type', () => {
    for (const resourceType of RESOURCE_TYPES) {
      const prompt = generateDeterministicPrompt({
        ...DEFAULT_PROMPT_CONFIG,
        resourceType,
      });
      expect(prompt).toContain('### CONDITIONAL MODULE SPECIFICATION:');
    }
  });

  it('supports all 9 required visual styles cleanly', () => {
    expect(VISUAL_STYLES).toHaveLength(9);
    for (const style of VISUAL_STYLES) {
      const prompt = generateDeterministicPrompt({
        ...DEFAULT_PROMPT_CONFIG,
        visualStyle: style,
      });
      expect(prompt.length).toBeGreaterThan(400);
    }
  });

  it('strictly separates Teacher Answer Key from Student Pages when enabled', () => {
    const withKey = generateDeterministicPrompt({
      ...DEFAULT_PROMPT_CONFIG,
      includeAnswerKey: true,
    });
    expect(withKey).toContain('TEACHER ONLY — DO NOT DISTRIBUTE WITH STUDENT PAGES');
    expect(withKey).toContain('strictly free of teacher answers');

    const checklist = buildQualityChecklist({
      ...DEFAULT_PROMPT_CONFIG,
      includeAnswerKey: true,
    });
    expect(checklist.some((c) => c.category === 'separation')).toBe(true);
  });

  it('validates user inputs with Zod schema and rejects invalid fields', () => {
    expect(PromptConfigSchema.safeParse(DEFAULT_PROMPT_CONFIG).success).toBe(true);
    const invalid = PromptConfigSchema.safeParse({
      ...DEFAULT_PROMPT_CONFIG,
      subject: 'A',
      pageCount: 99,
    });
    expect(invalid.success).toBe(false);
  });

  it('estimates word and token metrics accurately', () => {
    const text = generateDeterministicPrompt(DEFAULT_PROMPT_CONFIG);
    const metrics = estimatePromptMetrics(text);
    expect(metrics.words).toBeGreaterThan(150);
    expect(metrics.estimatedTokens).toBeGreaterThan(200);
  });
});

describe('Duplicate Detection & CSV Batch Engine', () => {
  it('flags exact fingerprint matches and high-similarity topics', () => {
    const fp = computePromptFingerprint(DEFAULT_PROMPT_CONFIG);
    const exact = detectPromptDuplicate(fp, DEFAULT_PROMPT_CONFIG.topic, [
      { title: 'Existing Photosynthesis', fingerprint: fp },
    ]);
    expect(exact.isDuplicate).toBe(true);
    expect(exact.matchType).toBe('exact-fingerprint');

    const fuzzy = detectPromptDuplicate(
      'FP-DIFFERENT',
      'Photosynthesis and Chloroplast Light Dependent Reactions',
      [{ title: 'Photosynthesis Chloroplast Light Dependent Reactions', fingerprint: 'FP-OTHER' }]
    );
    expect(fuzzy.isDuplicate).toBe(true);
    expect(fuzzy.matchType).toBe('high-similarity');
  });

  it('parses RFC-4180 CSV with quoted commas and flags duplicate batch rows', () => {
    const parsedRows = parseCsvRows(SAMPLE_BATCH_CSV);
    expect(parsedRows.length).toBe(7); // header + 6 rows

    const batch = buildBatchFromCsv(SAMPLE_BATCH_CSV);
    expect(batch).toHaveLength(6);
    expect(batch.every((item) => item.validationErrors.length === 0)).toBe(true);

    // Row 5 duplicates Row 1 in SAMPLE_BATCH_CSV
    const duplicates = batch.filter((item) => item.isDuplicate);
    expect(duplicates.length).toBeGreaterThanOrEqual(1);
  });
});

describe('500-Template Educational Catalog & JSON Import', () => {
  it('provides exactly 500 unique, Zod-validated educational templates in exact category counts', () => {
    const catalog = getBuiltInTemplateCatalog();
    expect(catalog).toHaveLength(500);

    const uniqueIds = new Set(catalog.map((t) => t.id));
    expect(uniqueIds.size).toBe(500);

    const counts = catalog.reduce<Record<string, number>>((acc, item) => {
      acc[item.category] = (acc[item.category] || 0) + 1;
      return acc;
    }, {});

    expect(counts['scientific-diagrams']).toBe(200);
    expect(counts['science-quizzes']).toBe(50);
    expect(counts['educational-games']).toBe(50);
    expect(counts['science-activities']).toBe(150);
    expect(counts['science-assessments']).toBe(50);

    // Validate sample from every category against Zod schema
    const samples = [
      catalog[0],
      catalog[200],
      catalog[250],
      catalog[300],
      catalog[450],
      catalog[499],
    ];
    for (const sample of samples) {
      expect(EducationalTemplateSchema.safeParse(sample).success).toBe(true);
      expect(sample.qualityChecklist.length).toBeGreaterThanOrEqual(4);
    }
  });

  it('imports valid template JSON while skipping duplicate IDs', () => {
    const catalog = getBuiltInTemplateCatalog();
    const existingIds = new Set(catalog.map((t) => t.id));
    const newCustom = {
      ...catalog[0],
      id: 'TL-IMPORT-999',
      title: 'Imported Ecology Sketch Guide',
    };
    const payload = JSON.stringify([catalog[0], newCustom]);
    const result = parseImportedTemplatesJson(payload, existingIds);

    expect(result.error).toBeUndefined();
    expect(result.imported).toHaveLength(1);
    expect(result.imported[0].id).toBe('TL-IMPORT-999');
    expect(result.skippedDuplicates).toEqual([catalog[0].id]);
  });
});

describe('Multilingual EN / FR / AR Localization', () => {
  it('defines complete navigation and module labels across English, French, and Arabic', () => {
    const locales = ['en', 'fr', 'ar'] as const;
    for (const loc of locales) {
      const dict = TRANSLATIONS[loc];
      expect(dict.brandShort.length).toBeGreaterThan(2);
      expect(dict.header.modeMock.length).toBeGreaterThan(2);
      expect(dict.header.modeGemini.length).toBeGreaterThan(2);
      expect(dict.header.modeHybrid.length).toBeGreaterThan(2);
      for (const rt of RESOURCE_TYPES) {
        expect(dict.modules[rt].label.length).toBeGreaterThan(2);
      }
      for (const vs of VISUAL_STYLES) {
        expect(dict.visualStyles[vs].length).toBeGreaterThan(3);
      }
    }
  });
});

describe('Zero-Cost Development Mode, Quotas & Commercial Multi-Tenant Gate', () => {
  it('defaults to MOCK mode and $0 monthly budget without requiring any API keys, and promotes to gemini when a key is present', () => {
    expect(INITIAL_PROJECTS).toEqual([]);
    expect(DEFAULT_PROVIDER_SETTINGS.executionMode).toBe('mock');
    expect(DEFAULT_PROVIDER_SETTINGS.activeProvider).toBe('mock');
    expect(DEFAULT_PROVIDER_SETTINGS.monthlyBudgetUsd).toBe(0);

    const envEval = evaluateEnvironmentConfig({});
    expect(envEval.defaultMode).toBe('mock');
    expect(envEval.defaultMonthlyBudgetUsd).toBe(0);
    expect(envEval.connectionStatuses.mock.state).toBe('active');
    expect(envEval.connectionStatuses.gemini.state).toBe('unconfigured');
    expect(envEval.connectionStatuses.hybrid.state).toBe('local-only');
    expect(envEval.supabase.optionalInLocalDev).toBe(true);
    expect(envEval.supabase.commercialMultiTenantReady).toBe(false);
    expect(envEval.supabase.storageMode).toBe('localStorage-mvp');

    const liveGeminiEnv = evaluateEnvironmentConfig({
      GEMINI_API_KEY: 'live-test-key-placeholder-1234',
    });
    expect(liveGeminiEnv.defaultMode).toBe('gemini');
    expect(liveGeminiEnv.connectionStatuses.gemini.state).toBe('configured');
  });

  it('blocks paid providers automatically when monthly AI budget is $0 USD', () => {
    const openaiCheck = evaluateBudgetGuardrail({
      providerId: 'openai',
      monthlyBudgetUsd: 0,
      currentMonthSpendUsd: 0,
      estimatedCallCostUsd: 0.002,
    });
    expect(openaiCheck.allowed).toBe(false);
    expect(openaiCheck.reason).toContain('$0.00');

    const omniCheck = evaluateBudgetGuardrail({
      providerId: 'omniroute',
      monthlyBudgetUsd: 0,
      currentMonthSpendUsd: 0,
      estimatedCallCostUsd: 0.001,
    });
    expect(omniCheck.allowed).toBe(false);

    const mockCheck = evaluateBudgetGuardrail({
      providerId: 'mock',
      monthlyBudgetUsd: 0,
      currentMonthSpendUsd: 0,
      estimatedCallCostUsd: 0,
    });
    expect(mockCheck.allowed).toBe(true);
  });

  it('enforces Gemini free-tier RPM and RPD quotas strictly', () => {
    const tracker = new GeminiFreeTierQuotaTracker(2, 3);
    const t0 = 1_700_000_000_000;

    expect(tracker.consume(t0).allowed).toBe(true);
    expect(tracker.consume(t0 + 1000).allowed).toBe(true);
    const rpmBlocked = tracker.consume(t0 + 2000);
    expect(rpmBlocked.allowed).toBe(false);
    expect(rpmBlocked.reason).toContain('requests/minute');

    // Advance past 1 minute window — 3rd daily request succeeds, 4th hits RPD limit
    expect(tracker.consume(t0 + 65_000).allowed).toBe(true);
    const rpdBlocked = tracker.consume(t0 + 66_000);
    expect(rpdBlocked.allowed).toBe(false);
    expect(rpdBlocked.reason).toContain('daily quota');
  });

  it('requires Supabase URL, keys, and verified RLS policies before commercial multi-tenant activation', () => {
    const partial = evaluateEnvironmentConfig({
      SUPABASE_URL: 'https://demo-project.supabase.co',
      SUPABASE_ANON_KEY: 'anon-key-placeholder-12345',
    });
    expect(partial.supabase.commercialMultiTenantReady).toBe(false);

    const ready = evaluateEnvironmentConfig({
      SUPABASE_URL: 'https://demo-project.supabase.co',
      SUPABASE_ANON_KEY: 'anon-key-placeholder-12345',
      SUPABASE_SERVICE_ROLE_KEY: 'service-role-placeholder-12345',
      TEACHLORA_SUPABASE_RLS_VERIFIED: 'true',
    });
    expect(ready.supabase.commercialMultiTenantReady).toBe(true);
    expect(ready.supabase.storageMode).toBe('supabase-rls');
  });

  it('blocks private, loopback, IPv6, CGNAT, internal domain, and credentialed URLs for SSRF safety', () => {
    expect(isSafeExternalHttpsUrl('https://openrouter.ai/api/v1')).toBe(true);
    expect(isSafeExternalHttpsUrl('http://openrouter.ai/api/v1')).toBe(false);
    expect(isSafeExternalHttpsUrl('https://127.0.0.1/api')).toBe(false);
    expect(isSafeExternalHttpsUrl('https://169.254.169.254/latest')).toBe(false);
    expect(isSafeExternalHttpsUrl('https://localhost:8080')).toBe(false);
    expect(isSafeExternalHttpsUrl('https://[::1]/api')).toBe(false);
    expect(isSafeExternalHttpsUrl('https://[::ffff:127.0.0.1]/')).toBe(false);
    expect(isSafeExternalHttpsUrl('https://[::ffff:7f00:1]/')).toBe(false);
    expect(isSafeExternalHttpsUrl('https://[fe80::1]/')).toBe(false);
    expect(isSafeExternalHttpsUrl('https://[fd00::1]/')).toBe(false);
    expect(isSafeExternalHttpsUrl('https://100.64.0.1/')).toBe(false);
    expect(isSafeExternalHttpsUrl('https://api.localhost/')).toBe(false);
    expect(isSafeExternalHttpsUrl('https://service.internal/')).toBe(false);
    expect(isSafeExternalHttpsUrl('https://user:pass@openrouter.ai/api')).toBe(false);
  });

  it('renders deterministic prompts for all 500 educational templates without any external AI calls', () => {
    const catalog = getBuiltInTemplateCatalog();
    expect(catalog).toHaveLength(500);
    for (const tpl of catalog) {
      const prompt = generateDeterministicPrompt(tpl.config);
      expect(prompt.length).toBeGreaterThan(300);
      expect(prompt).toContain(tpl.config.topic);
    }
  });
});
