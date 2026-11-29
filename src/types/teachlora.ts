import { z } from 'zod';

export type UILocale = 'en' | 'fr' | 'ar';

export type NavSection =
  | 'generator'
  | 'templates'
  | 'builder'
  | 'batch'
  | 'favorites'
  | 'projects'
  | 'history'
  | 'providers'
  | 'usage';

export const RESOURCE_TYPES = [
  'scientific-diagram',
  'sketchnote',
  'mind-map',
  'doodle-notes',
  'infographic',
  'worksheet',
  'flashcard',
  'quiz',
  'science-game',
  'stem-activity',
  'assessment',
  'poster',
  'interactive-book',
] as const;

export type ResourceType = (typeof RESOURCE_TYPES)[number];

export const VISUAL_STYLES = [
  'colorful-sketchnote',
  'pastel-doodle',
  'handwritten-notes',
  'watercolor',
  'vector-infographic',
  'comic-book',
  'realistic-scientific',
  '3d-educational',
  'printable-bw-worksheet',
] as const;

export type VisualStyle = (typeof VISUAL_STYLES)[number];

export const COLOR_PALETTES = [
  'pastel-classroom',
  'sage-botanical',
  'sky-ocean-stem',
  'lavender-notebook',
  'academic-navy-ochre',
  'high-contrast-accessible',
  'ink-saver-monochrome',
] as const;

export type ColorPalette = (typeof COLOR_PALETTES)[number];

export const PAGE_DIMENSIONS = [
  'A4',
  'US-Letter',
  '16:9-Slide',
  '4:5-Poster',
  '1:1-Square',
  '3x5-Flashcard',
] as const;

export type PageDimension = (typeof PAGE_DIMENSIONS)[number];

export const ORIENTATIONS = ['portrait', 'landscape'] as const;
export type Orientation = (typeof ORIENTATIONS)[number];

export const COMPLEXITY_LEVELS = [
  'foundational',
  'standard',
  'honors-advanced',
  'ell-differentiated',
] as const;

export type ComplexityLevel = (typeof COMPLEXITY_LEVELS)[number];

export const CONTENT_LANGUAGES = [
  'English',
  'French',
  'Arabic',
  'Spanish',
  'German',
] as const;

export type ContentLanguage = (typeof CONTENT_LANGUAGES)[number];

export const EXPORT_FORMATS = [
  'pdf-print-ready',
  'vector-svg-canva',
  'slides-deck',
  'png-300dpi',
  'interactive-html',
  'markdown-docx',
] as const;

export type ExportFormat = (typeof EXPORT_FORMATS)[number];

export const PromptConfigSchema = z.object({
  subject: z.string().trim().min(2, 'Subject must be at least 2 characters').max(120),
  topic: z.string().trim().min(2, 'Topic must be at least 2 characters').max(200),
  resourceType: z.enum(RESOURCE_TYPES),
  curriculum: z.string().trim().min(2).max(120),
  gradeLevel: z.string().trim().min(1).max(80),
  studentAge: z.string().trim().min(1).max(40),
  contentLanguage: z.enum(CONTENT_LANGUAGES),
  visualStyle: z.enum(VISUAL_STYLES),
  colorPalette: z.enum(COLOR_PALETTES),
  pageDimension: z.enum(PAGE_DIMENSIONS),
  orientation: z.enum(ORIENTATIONS),
  complexity: z.enum(COMPLEXITY_LEVELS),
  learningObjectives: z.string().trim().min(5, 'Add at least one learning objective').max(1500),
  pageCount: z.number().int().min(1).max(40),
  includeTeacherGuide: z.boolean(),
  includeAnswerKey: z.boolean(),
  branding: z.string().trim().max(160),
  exportFormat: z.enum(EXPORT_FORMATS),
  additionalInstructions: z.string().trim().max(2000),
});

export type PromptConfig = z.infer<typeof PromptConfigSchema>;

export const QualityChecklistItemSchema = z.object({
  id: z.string(),
  label: z.string(),
  category: z.enum(['scientific', 'pedagogical', 'separation', 'accessibility', 'commercial']),
  required: z.boolean(),
});

export type QualityChecklistItem = z.infer<typeof QualityChecklistItemSchema>;

export const CatalogCategorySchema = z.enum([
  'scientific-diagrams',
  'science-quizzes',
  'educational-games',
  'science-activities',
  'science-assessments',
  'custom',
]);

export type CatalogCategory = z.infer<typeof CatalogCategorySchema>;

export const EducationalTemplateSchema = z.object({
  id: z.string().trim().min(3).max(64),
  title: z.string().trim().min(3).max(180),
  category: CatalogCategorySchema,
  subject: z.string().trim().min(2).max(120),
  gradeLevel: z.string().trim().min(1).max(80),
  learningObjectives: z.array(z.string().min(3)).min(1),
  resourceType: z.enum(RESOURCE_TYPES),
  config: PromptConfigSchema,
  qualityChecklist: z.array(QualityChecklistItemSchema).min(3),
  isCustom: z.boolean().optional(),
  createdAt: z.string().optional(),
});

export type EducationalTemplate = z.infer<typeof EducationalTemplateSchema>;

export interface FavoritePrompt {
  id: string;
  title: string;
  config: PromptConfig;
  promptText: string;
  isManuallyEdited: boolean;
  fingerprint: string;
  projectId?: string;
  createdAt: string;
}

export interface HistoryEntry {
  id: string;
  title: string;
  resourceType: ResourceType;
  subject: string;
  topic: string;
  config: PromptConfig;
  promptText: string;
  fingerprint: string;
  action: 'copied' | 'exported' | 'saved' | 'batch' | 'ai-executed';
  providerUsed?: string;
  estimatedCostUsd: number;
  createdAt: string;
}

export interface ProjectWorkspace {
  id: string;
  name: string;
  curriculum: string;
  gradeLevel: string;
  description: string;
  scientificReviewed: boolean;
  pedagogicalReviewed: boolean;
  answerKeySeparated: boolean;
  promptIds: string[];
  createdAt: string;
  updatedAt: string;
}

export type ExecutionMode = 'mock' | 'gemini' | 'hybrid';

export interface ProviderStatus {
  id: 'mock' | 'gemini' | 'openai' | 'omniroute' | 'ideogram' | 'canva' | 'midjourney';
  name: string;
  kind: 'deterministic' | 'llm' | 'image-external';
  configured: boolean;
  freeTierSupported: boolean;
  requiresPaidApproval: boolean;
  estimatedCostPer1kTokensUsd: number;
  externalUrl?: string;
  modelLabel: string;
  notes: string;
}

export interface GeminiFreeTierQuota {
  enforced: boolean;
  requestsLastMinute: number;
  maxPerMinute: number;
  requestsToday: number;
  maxPerDay: number;
  remainingMinute: number;
  remainingToday: number;
  withinQuota: boolean;
}

export interface SupabaseCloudStatus {
  optionalInLocalDev: boolean;
  urlConfigured: boolean;
  anonKeyConfigured: boolean;
  serviceKeyConfigured: boolean;
  rlsPoliciesVerified: boolean;
  commercialMultiTenantReady: boolean;
  storageMode: 'localStorage-mvp' | 'supabase-rls';
}

export interface ConnectionModeStatus {
  mock: { state: 'active'; label: string; detail: string };
  gemini: { state: 'configured' | 'unconfigured'; label: string; detail: string };
  hybrid: { state: 'ready' | 'local-only'; label: string; detail: string };
}

export interface ProviderTestResult {
  providerId: string;
  ok: boolean;
  configured: boolean;
  status: 'ready' | 'connected' | 'unconfigured' | 'quota-exceeded' | 'error' | 'external-only';
  message: string;
  checkedAt: string;
  latencyMs?: number;
  externalUrl?: string;
}

export interface UsageLog {
  id: string;
  timestamp: string;
  providerId: string;
  mode: ExecutionMode;
  resourceType: ResourceType;
  inputTokens: number;
  outputTokens: number;
  estimatedCostUsd: number;
  status: 'completed' | 'external-handoff' | 'blocked-unconfigured' | 'blocked-budget' | 'blocked-quota';
}

export interface BatchPromptItem {
  rowIndex: number;
  id: string;
  config: PromptConfig;
  promptText: string;
  fingerprint: string;
  isDuplicate: boolean;
  duplicateReason?: string;
  validationErrors: string[];
}

export interface ProviderSettingsState {
  activeProvider: ProviderStatus['id'];
  executionMode: ExecutionMode;
  requireExplicitCostApproval: boolean;
  monthlyBudgetUsd: number;
  enforceGeminiFreeTierQuota: boolean;
  commercialMultiTenantEnabled: boolean;
}
