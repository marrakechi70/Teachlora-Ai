import {
  COLOR_PALETTES,
  COMPLEXITY_LEVELS,
  CONTENT_LANGUAGES,
  EXPORT_FORMATS,
  ORIENTATIONS,
  PAGE_DIMENSIONS,
  PromptConfigSchema,
  RESOURCE_TYPES,
  VISUAL_STYLES,
  type BatchPromptItem,
  type PromptConfig,
} from '../types/teachlora';
import { computePromptFingerprint, detectPromptDuplicate } from './duplicateDetector';
import { DEFAULT_PROMPT_CONFIG, generateDeterministicPrompt } from './promptEngine';

export const SAMPLE_BATCH_CSV = [
  'subject,topic,resourceType,curriculum,gradeLevel,studentAge,contentLanguage,visualStyle,pageCount,includeAnswerKey,learningObjectives',
  'Biology,"Structure of an Animal Cell vs Plant Cell",scientific-diagram,"NGSS MS-LS1-2","Grade 7","12-13 years",English,realistic-scientific,1,true,"Compare plant and animal cell organelles; Label nucleus, mitochondria, cell wall, and chloroplast"',
  'Physics,"Newton Three Laws of Motion Visual Guide",sketchnote,"NGSS MS-PS2-2","Grade 8","13-14 years",English,colorful-sketchnote,2,true,"State Newton three laws; Illustrate everyday balanced and unbalanced force examples"',
  'Chemistry,"Periodic Table Trends & Valence Electrons",worksheet,"NGSS HS-PS1-1","Grade 10","15-16 years",English,printable-bw-worksheet,3,true,"Predict valence electrons from group numbers; Compare atomic radius across periods"',
  'Earth Science,"Rock Cycle and Plate Tectonics Challenge",science-game,"NGSS MS-ESS2-1","Grade 6","11-12 years",French,pastel-doodle,4,true,"Differentiate igneous, sedimentary, and metamorphic rocks; Trace tectonic energy flow"',
  'Biology,"Structure of an Animal Cell vs Plant Cell",scientific-diagram,"NGSS MS-LS1-2","Grade 7","12-13 years",English,realistic-scientific,1,true,"Compare plant and animal cell organelles; Label nucleus, mitochondria, cell wall, and chloroplast"',
  'Astronomy,"Phases of the Moon & Solar Eclipses",quiz,"NGSS MS-ESS1-1","Grade 6","11-12 years",Arabic,vector-infographic,2,true,"Identify the eight lunar phases; Explain Sun-Earth-Moon alignment during eclipses"',
].join('\n');

/**
 * RFC-4180 compliant CSV parser supporting quoted commas, escaped quotes, and multiline records.
 */
export function parseCsvRows(csvText: string): string[][] {
  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentCell = '';
  let insideQuotes = false;

  const text = csvText.replace(/^\uFEFF/, '');

  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    const next = text[i + 1];

    if (insideQuotes) {
      if (ch === '"' && next === '"') {
        currentCell += '"';
        i += 1;
      } else if (ch === '"') {
        insideQuotes = false;
      } else {
        currentCell += ch;
      }
    } else if (ch === '"') {
      insideQuotes = true;
    } else if (ch === ',') {
      currentRow.push(currentCell.trim());
      currentCell = '';
    } else if (ch === '\r' && next === '\n') {
      currentRow.push(currentCell.trim());
      if (currentRow.some((cell) => cell.length > 0)) rows.push(currentRow);
      currentRow = [];
      currentCell = '';
      i += 1;
    } else if (ch === '\n' || ch === '\r') {
      currentRow.push(currentCell.trim());
      if (currentRow.some((cell) => cell.length > 0)) rows.push(currentRow);
      currentRow = [];
      currentCell = '';
    } else {
      currentCell += ch;
    }
  }

  currentRow.push(currentCell.trim());
  if (currentRow.some((cell) => cell.length > 0)) {
    rows.push(currentRow);
  }

  return rows;
}

function pickEnum<T extends readonly string[]>(value: string | undefined, allowed: T, fallback: T[number]): T[number] {
  if (!value) return fallback;
  const normalized = value.trim().toLowerCase();
  const matched = allowed.find((item) => item.toLowerCase() === normalized);
  return matched ?? fallback;
}

export function buildBatchFromCsv(
  csvText: string,
  existingLibraryFingerprints: Array<{ title: string; fingerprint: string; topic?: string }> = []
): BatchPromptItem[] {
  const rows = parseCsvRows(csvText);
  if (rows.length < 2) return [];

  const headers = rows[0].map((h) => h.trim().toLowerCase());
  const seenInBatch: Array<{ title: string; fingerprint: string; topic?: string }> = [...existingLibraryFingerprints];
  const results: BatchPromptItem[] = [];

  for (let r = 1; r < rows.length; r += 1) {
    const row = rows[r];
    const record: Record<string, string> = {};
    headers.forEach((header, idx) => {
      record[header] = row[idx] ?? '';
    });

    const parsedPageCount = Number.parseInt(record.pagecount || record.pages || '2', 10);
    const rawObjectives = (record.learningobjectives || record.objectives || `Understand core principles of ${record.topic || 'this topic'}`)
      .split(';')
      .map((s) => s.trim())
      .filter(Boolean)
      .join('\n');

    const candidateConfig: PromptConfig = {
      ...DEFAULT_PROMPT_CONFIG,
      subject: record.subject || DEFAULT_PROMPT_CONFIG.subject,
      topic: record.topic || '',
      resourceType: pickEnum(record.resourcetype || record.type, RESOURCE_TYPES, 'worksheet'),
      curriculum: record.curriculum || DEFAULT_PROMPT_CONFIG.curriculum,
      gradeLevel: record.gradelevel || record.grade || DEFAULT_PROMPT_CONFIG.gradeLevel,
      studentAge: record.studentage || record.age || DEFAULT_PROMPT_CONFIG.studentAge,
      contentLanguage: pickEnum(record.contentlanguage || record.language, CONTENT_LANGUAGES, 'English'),
      visualStyle: pickEnum(record.visualstyle || record.style, VISUAL_STYLES, 'colorful-sketchnote'),
      colorPalette: pickEnum(record.colorpalette || record.palette, COLOR_PALETTES, 'pastel-classroom'),
      pageDimension: pickEnum(record.pagedimension || record.dimension, PAGE_DIMENSIONS, 'A4'),
      orientation: pickEnum(record.orientation, ORIENTATIONS, 'portrait'),
      complexity: pickEnum(record.complexity, COMPLEXITY_LEVELS, 'standard'),
      learningObjectives: rawObjectives,
      pageCount: Number.isNaN(parsedPageCount) ? 2 : Math.min(40, Math.max(1, parsedPageCount)),
      includeTeacherGuide: (record.includeteacherguide || 'true').toLowerCase() !== 'false',
      includeAnswerKey: (record.includeanswerkey || 'true').toLowerCase() !== 'false',
      branding: record.branding ?? DEFAULT_PROMPT_CONFIG.branding,
      exportFormat: pickEnum(record.exportformat || record.format, EXPORT_FORMATS, 'pdf-print-ready'),
      additionalInstructions: record.additionalinstructions || '',
    };

    const validation = PromptConfigSchema.safeParse(candidateConfig);
    const validationErrors = validation.success
      ? []
      : validation.error.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`);

    const fingerprint = computePromptFingerprint(candidateConfig);
    const dupCheck = detectPromptDuplicate(fingerprint, candidateConfig.topic, seenInBatch);

    const promptText = validation.success ? generateDeterministicPrompt(validation.data) : '';

    results.push({
      rowIndex: r,
      id: `BATCH-${String(r).padStart(3, '0')}`,
      config: candidateConfig,
      promptText,
      fingerprint,
      isDuplicate: dupCheck.isDuplicate,
      duplicateReason: dupCheck.isDuplicate
        ? dupCheck.matchType === 'exact-fingerprint'
          ? `Exact match with "${dupCheck.matchedTitle}"`
          : `High similarity (${Math.round(dupCheck.similarityScore * 100)}%) with "${dupCheck.matchedTitle}"`
        : undefined,
      validationErrors,
    });

    if (validation.success) {
      seenInBatch.push({
        title: `Row ${r}: ${candidateConfig.topic}`,
        fingerprint,
        topic: candidateConfig.topic,
      });
    }
  }

  return results;
}
