import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import express from 'express';
import http from 'http';
import type { AddressInfo } from 'net';
import { createProviderRouter } from '../server/providerRoutes';
import { createMemoryWorkspaceStore } from '../server/workspaceStore';
import { GeminiFreeTierQuotaTracker } from '../engine/providerPolicy';

describe('Express Provider API — Zero-Cost Development Mode Integration Tests', () => {
  let server: http.Server;
  let baseUrl = '';

  beforeAll(async () => {
    const app = express();
    app.use(express.json());
    // Intentionally empty environment: zero API keys, zero Supabase secrets
    app.use(
      '/api',
      createProviderRouter({
        getEnv: () => ({}),
        quotaTracker: new GeminiFreeTierQuotaTracker(2, 5),
        workspaceStore: createMemoryWorkspaceStore(),
      })
    );

    server = http.createServer(app);
    await new Promise<void>((resolve) => {
      server.listen(0, '127.0.0.1', () => resolve());
    });
    const addr = server.address() as AddressInfo;
    baseUrl = `http://127.0.0.1:${addr.port}`;
  });

  afterAll(async () => {
    await new Promise<void>((resolve, reject) => {
      server.close((err) => (err ? reject(err) : resolve()));
    });
  });

  it('starts cleanly with zero API keys and defaults to MOCK mode with $0 monthly budget', async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data).toEqual({
      status: 'ok',
      defaultMode: 'mock',
      monthlyBudgetUsd: 0,
      zeroCostDevMode: true,
      startupBlocked: false,
    });
  });

  it('reports explicit MOCK, GEMINI, and HYBRID connection statuses and optional Supabase state', async () => {
    const res = await fetch(`${baseUrl}/api/providers/status`);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.defaultMode).toBe('mock');
    expect(data.defaultMonthlyBudgetUsd).toBe(0);
    expect(data.connectionStatuses.mock.state).toBe('active');
    expect(data.connectionStatuses.gemini.state).toBe('unconfigured');
    expect(data.connectionStatuses.hybrid.state).toBe('local-only');
    expect(data.supabase.optionalInLocalDev).toBe(true);
    expect(data.supabase.commercialMultiTenantReady).toBe(false);
    expect(data.geminiQuota.enforced).toBe(true);
    expect(data.geminiQuota.maxPerMinute).toBe(2);
  });

  it('never fabricates successful connection tests when API keys are absent', async () => {
    const mockRes = await fetch(`${baseUrl}/api/providers/test`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ providerId: 'mock' }),
    });
    const mockData = await mockRes.json();
    expect(mockData.ok).toBe(true);
    expect(mockData.status).toBe('ready');

    for (const unconfiguredId of ['gemini', 'openai', 'omniroute', 'supabase']) {
      const res = await fetch(`${baseUrl}/api/providers/test`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ providerId: unconfiguredId }),
      });
      const data = await res.json();
      expect(data.ok).toBe(false);
      expect(data.configured).toBe(false);
      expect(data.status).toBe('unconfigured');
    }

    const canvaRes = await fetch(`${baseUrl}/api/providers/test`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ providerId: 'canva' }),
    });
    const canvaData = await canvaRes.json();
    expect(canvaData.ok).toBe(false);
    expect(canvaData.status).toBe('external-only');
    expect(canvaData.externalUrl).toBe('https://www.canva.com');
  });

  it('executes MOCK mode at $0.00 without fabricating AI text output', async () => {
    const res = await fetch(`${baseUrl}/api/providers/execute`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        providerId: 'mock',
        mode: 'mock',
        promptText: 'Create an interactive worksheet on mitosis for Grade 8 biology students.',
        resourceType: 'worksheet',
        userApprovedCost: false,
        monthlyBudgetUsd: 0,
      }),
    });
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.ok).toBe(true);
    expect(data.mode).toBe('mock');
    expect(data.outputText).toBeNull();
    expect(data.estimatedCostUsd).toBe(0);
  });

  it('requires explicit user confirmation (403) before any live execution', async () => {
    const res = await fetch(`${baseUrl}/api/providers/execute`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        providerId: 'gemini',
        mode: 'gemini',
        promptText: 'Create an interactive worksheet on mitosis for Grade 8 biology students.',
        resourceType: 'worksheet',
        userApprovedCost: false,
        monthlyBudgetUsd: 0,
      }),
    });
    expect(res.status).toBe(403);
  });

  it('blocks paid providers (OpenAI / OmniRoute) with HTTP 402 when monthly budget is $0', async () => {
    for (const paidProvider of ['openai', 'omniroute']) {
      const res = await fetch(`${baseUrl}/api/providers/execute`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          providerId: paidProvider,
          mode: 'hybrid',
          promptText: 'Create an interactive worksheet on mitosis for Grade 8 biology students.',
          resourceType: 'worksheet',
          userApprovedCost: true,
          monthlyBudgetUsd: 0,
        }),
      });
      expect(res.status).toBe(402);
      const data = await res.json();
      expect(data.ok).toBe(false);
      expect(data.action).toBe('blocked-budget');
    }
  });

  it('returns external handoff (422) instead of simulated text when Gemini key is unconfigured', async () => {
    const res = await fetch(`${baseUrl}/api/providers/execute`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        providerId: 'gemini',
        mode: 'gemini',
        promptText: 'Create an interactive worksheet on mitosis for Grade 8 biology students.',
        resourceType: 'worksheet',
        userApprovedCost: true,
        monthlyBudgetUsd: 0,
      }),
    });
    expect(res.status).toBe(422);
    const data = await res.json();
    expect(data.ok).toBe(false);
    expect(data.action).toBe('external-handoff');
    expect(data.externalUrl).toBe('https://gemini.google.com');
  });

  it('rejects invalid request payloads with HTTP 400', async () => {
    const res = await fetch(`${baseUrl}/api/providers/execute`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        providerId: 'unknown-provider',
        mode: 'mock',
        promptText: 'short',
      }),
    });
    expect(res.status).toBe(400);
  });

  it('enforces HTTP 429 when Gemini free-tier quota is exhausted and reports HYBRID ready when a server key is present', async () => {
    const exhaustedTracker = new GeminiFreeTierQuotaTracker(1, 1);
    exhaustedTracker.consume(); // Exhaust the single free-tier slot

    const app = express();
    app.use(express.json());
    app.use(
      '/api',
      createProviderRouter({
        getEnv: () => ({ GEMINI_API_KEY: 'test-placeholder-key-12345' }),
        quotaTracker: exhaustedTracker,
        workspaceStore: createMemoryWorkspaceStore(),
      })
    );
    const localServer = http.createServer(app);
    await new Promise<void>((resolve) => localServer.listen(0, '127.0.0.1', () => resolve()));
    const addr = localServer.address() as AddressInfo;
    const localUrl = `http://127.0.0.1:${addr.port}`;

    try {
      const statusRes = await fetch(`${localUrl}/api/providers/status`);
      const statusData = await statusRes.json();
      expect(statusData.connectionStatuses.gemini.state).toBe('configured');
      expect(statusData.connectionStatuses.hybrid.state).toBe('ready');

      const execRes = await fetch(`${localUrl}/api/providers/execute`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          providerId: 'gemini',
          mode: 'gemini',
          promptText: 'Create an interactive worksheet on mitosis for Grade 8 biology students.',
          resourceType: 'worksheet',
          userApprovedCost: true,
          monthlyBudgetUsd: 0,
          enforceGeminiFreeTierQuota: true,
        }),
      });
      expect(execRes.status).toBe(429);
      const execData = await execRes.json();
      expect(execData.action).toBe('blocked-quota');
    } finally {
      await new Promise<void>((resolve, reject) =>
        localServer.close((err) => (err ? reject(err) : resolve()))
      );
    }
  });

  it('prevents client-supplied monthlyBudgetUsd or currentMonthSpendUsd from bypassing server budget limits', async () => {
    // 1. Default server budget cap ($0) rejects client claiming $500 monthly budget
    const forgedBudgetRes = await fetch(`${baseUrl}/api/providers/execute`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        providerId: 'openai',
        mode: 'hybrid',
        promptText: 'Create an interactive worksheet on mitosis for Grade 8 biology students.',
        resourceType: 'worksheet',
        userApprovedCost: true,
        monthlyBudgetUsd: 500,
        currentMonthSpendUsd: 0,
      }),
    });
    expect(forgedBudgetRes.status).toBe(402);
    const forgedBudgetData = await forgedBudgetRes.json();
    expect(forgedBudgetData.action).toBe('blocked-budget');

    // 2. Server-tracked cumulative spend blocks forged currentMonthSpendUsd: 0 claims
    const cappedApp = express();
    cappedApp.use(express.json());
    cappedApp.use(
      '/api',
      createProviderRouter({
        getEnv: () => ({
          OPENAI_API_KEY: 'sk-test-placeholder-12345',
          TEACHLORA_MONTHLY_BUDGET_USD: '0.01',
        }),
        initialMonthSpendUsd: 0.01,
        workspaceStore: createMemoryWorkspaceStore(),
      })
    );
    const cappedServer = http.createServer(cappedApp);
    await new Promise<void>((resolve) => cappedServer.listen(0, '127.0.0.1', () => resolve()));
    const addr = cappedServer.address() as AddressInfo;
    const cappedUrl = `http://127.0.0.1:${addr.port}`;

    try {
      const forgedSpendRes = await fetch(`${cappedUrl}/api/providers/execute`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          providerId: 'openai',
          mode: 'hybrid',
          promptText: 'Create an interactive worksheet on mitosis for Grade 8 biology students.',
          resourceType: 'worksheet',
          userApprovedCost: true,
          monthlyBudgetUsd: 0.01,
          currentMonthSpendUsd: 0,
        }),
      });
      expect(forgedSpendRes.status).toBe(402);
      const forgedSpendData = await forgedSpendRes.json();
      expect(forgedSpendData.action).toBe('blocked-budget');
    } finally {
      await new Promise<void>((resolve, reject) =>
        cappedServer.close((err) => (err ? reject(err) : resolve()))
      );
    }
  });

  it('persists and retrieves real workspace data via GET and PUT /api/workspace', async () => {
    const initialRes = await fetch(`${baseUrl}/api/workspace`);
    expect(initialRes.status).toBe(200);
    const initialData = await initialRes.json();
    expect(initialData.ok).toBe(true);
    expect(initialData.workspace.projects).toEqual([]);

    const now = new Date().toISOString();
    const putRes = await fetch(`${baseUrl}/api/workspace`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        favorites: [],
        projects: [
          {
            id: 'PRJ-REAL-1',
            name: 'Live Biology Unit',
            curriculum: 'NGSS HS-LS1',
            gradeLevel: 'Grade 10',
            description: 'Real teacher-created curriculum pack',
            scientificReviewed: true,
            pedagogicalReviewed: true,
            answerKeySeparated: true,
            promptIds: [],
            createdAt: now,
            updatedAt: now,
          },
        ],
        history: [],
        customTemplates: [],
        templateOverrides: {},
        usageLogs: [],
        providerSettings: null,
      }),
    });
    expect(putRes.status).toBe(200);
    const putData = await putRes.json();
    expect(putData.ok).toBe(true);
    expect(putData.workspace.projects).toHaveLength(1);
    expect(putData.workspace.projects[0].id).toBe('PRJ-REAL-1');

    const reloadedRes = await fetch(`${baseUrl}/api/workspace`);
    const reloadedData = await reloadedRes.json();
    expect(reloadedData.workspace.projects).toHaveLength(1);
    expect(reloadedData.workspace.projects[0].name).toBe('Live Biology Unit');
  });
});
