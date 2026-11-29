import fs from 'fs';
import path from 'path';
import { z } from 'zod';
import {
  EducationalTemplateSchema,
  PromptConfigSchema,
  RESOURCE_TYPES,
} from '../types/teachlora.ts';

export const WorkspaceSnapshotSchema = z.object({
  favorites: z
    .array(
      z.object({
        id: z.string().max(100),
        title: z.string().max(300),
        config: PromptConfigSchema,
        promptText: z.string().max(50000),
        isManuallyEdited: z.boolean(),
        fingerprint: z.string().max(128),
        projectId: z.string().max(100).optional(),
        createdAt: z.string().max(64),
      })
    )
    .max(500)
    .default([]),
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
    .default([]),
  history: z
    .array(
      z.object({
        id: z.string().max(100),
        title: z.string().max(300),
        resourceType: z.enum(RESOURCE_TYPES),
        subject: z.string().max(120),
        topic: z.string().max(200),
        config: PromptConfigSchema,
        promptText: z.string().max(50000),
        fingerprint: z.string().max(128),
        action: z.enum(['copied', 'exported', 'saved', 'batch', 'ai-executed']),
        providerUsed: z.string().max(100).optional(),
        estimatedCostUsd: z.number().min(0).max(10000),
        createdAt: z.string().max(64),
      })
    )
    .max(200)
    .default([]),
  customTemplates: z.array(EducationalTemplateSchema).max(500).default([]),
  templateOverrides: z
    .record(z.string().max(100), EducationalTemplateSchema)
    .refine((rec) => Object.keys(rec).length <= 500, {
      message: 'Too many template overrides (max 500).',
    })
    .default({}),
  usageLogs: z
    .array(
      z.object({
        id: z.string().max(100),
        timestamp: z.string().max(64),
        providerId: z.string().max(64),
        mode: z.enum(['mock', 'gemini', 'hybrid']),
        resourceType: z.enum(RESOURCE_TYPES),
        inputTokens: z.number().int().min(0),
        outputTokens: z.number().int().min(0),
        estimatedCostUsd: z.number().min(0).max(10000),
        status: z.enum([
          'completed',
          'external-handoff',
          'blocked-unconfigured',
          'blocked-budget',
          'blocked-quota',
        ]),
      })
    )
    .max(300)
    .default([]),
  providerSettings: z
    .object({
      activeProvider: z.enum([
        'mock',
        'gemini',
        'openai',
        'omniroute',
        'ideogram',
        'canva',
        'midjourney',
      ]),
      executionMode: z.enum(['mock', 'gemini', 'hybrid']),
      requireExplicitCostApproval: z.boolean(),
      monthlyBudgetUsd: z.number().min(0).max(10000),
      enforceGeminiFreeTierQuota: z.boolean(),
      commercialMultiTenantEnabled: z.boolean(),
    })
    .nullable()
    .default(null),
  updatedAt: z.string().max(64).optional(),
});

export type WorkspaceSnapshot = z.infer<typeof WorkspaceSnapshotSchema>;

export const EMPTY_WORKSPACE_SNAPSHOT: WorkspaceSnapshot = {
  favorites: [],
  projects: [],
  history: [],
  customTemplates: [],
  templateOverrides: {},
  usageLogs: [],
  providerSettings: null,
};

export interface WorkspaceStore {
  load(): WorkspaceSnapshot;
  save(snapshot: WorkspaceSnapshot): WorkspaceSnapshot;
}

export function createFileWorkspaceStore(
  filePath = path.resolve(process.cwd(), '.teachlora-data', 'workspace.json')
): WorkspaceStore {
  return {
    load(): WorkspaceSnapshot {
      try {
        if (!fs.existsSync(filePath)) {
          return { ...EMPTY_WORKSPACE_SNAPSHOT };
        }
        const raw = fs.readFileSync(filePath, 'utf-8');
        const parsed = JSON.parse(raw);
        const validated = WorkspaceSnapshotSchema.safeParse(parsed);
        if (!validated.success) {
          return { ...EMPTY_WORKSPACE_SNAPSHOT };
        }
        return validated.data;
      } catch {
        return { ...EMPTY_WORKSPACE_SNAPSHOT };
      }
    },

    save(snapshot: WorkspaceSnapshot): WorkspaceSnapshot {
      const normalized: WorkspaceSnapshot = {
        ...snapshot,
        updatedAt: new Date().toISOString(),
      };
      const dir = path.dirname(filePath);
      fs.mkdirSync(dir, { recursive: true });
      const tmpPath = `${filePath}.${process.pid}.${Date.now()}.tmp`;
      fs.writeFileSync(tmpPath, JSON.stringify(normalized, null, 2), 'utf-8');
      fs.renameSync(tmpPath, filePath);
      return normalized;
    },
  };
}

export function createMemoryWorkspaceStore(
  initial: WorkspaceSnapshot = EMPTY_WORKSPACE_SNAPSHOT
): WorkspaceStore {
  let state: WorkspaceSnapshot = structuredClone(initial);
  return {
    load(): WorkspaceSnapshot {
      return structuredClone(state);
    },
    save(snapshot: WorkspaceSnapshot): WorkspaceSnapshot {
      state = {
        ...structuredClone(snapshot),
        updatedAt: new Date().toISOString(),
      };
      return structuredClone(state);
    },
  };
}
