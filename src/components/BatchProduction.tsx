import React, { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  Download,
  Eye,
  FileJson,
  FileSpreadsheet,
  FileText,
  Play,
  Upload,
} from 'lucide-react';
import type { BatchPromptItem, PromptConfig } from '../types/teachlora';
import type { TranslationDictionary } from '../i18n/translations';
import { buildBatchFromCsv, SAMPLE_BATCH_CSV } from '../engine/csvBatch';
import { Button, DialogModal, SurfaceCard, TextAreaInput } from './ui/primitives';
import { cn, copyToClipboard, downloadTextFile } from '../lib/utils';

interface BatchProductionProps {
  t: TranslationDictionary;
  existingFingerprints: Array<{ title: string; fingerprint: string; topic?: string }>;
  onBatchGenerated: (items: BatchPromptItem[]) => void;
  onLoadConfigToWorkspace?: (config: PromptConfig) => void;
}

const BLANK_CSV_TEMPLATE = [
  'subject,topic,resourceType,curriculum,gradeLevel,studentAge,contentLanguage,visualStyle,pageCount,includeAnswerKey,learningObjectives',
  'Biology,"Example: Cellular Respiration Overview",scientific-diagram,"NGSS HS-LS1-7","Grade 9","14-15 years",English,realistic-scientific,2,true,"Identify glycolysis, Krebs cycle, and electron transport chain; Compare aerobic and anaerobic ATP yield"',
].join('\n');

export const BatchProduction: React.FC<BatchProductionProps> = ({
  t,
  existingFingerprints,
  onBatchGenerated,
  onLoadConfigToWorkspace,
}) => {
  const [csvText, setCsvText] = useState<string>('');
  const [items, setItems] = useState<BatchPromptItem[]>([]);
  const [rowFilter, setRowFilter] = useState<'all' | 'unique' | 'duplicates' | 'errors'>('all');
  const [excludeDuplicatesOnExport, setExcludeDuplicatesOnExport] = useState(true);
  const [previewItem, setPreviewItem] = useState<BatchPromptItem | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const handleGenerate = () => {
    setUploadError(null);
    const built = buildBatchFromCsv(csvText, existingFingerprints);
    setItems(built);
    onBatchGenerated(built);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setUploadError('CSV upload rejected: file exceeds the 5 MB safety limit.');
      e.target.value = '';
      return;
    }
    setUploadError(null);
    const text = await file.text();
    setCsvText(text);
    const built = buildBatchFromCsv(text, existingFingerprints);
    setItems(built);
    onBatchGenerated(built);
    e.target.value = '';
  };

  const validItems = useMemo(
    () => items.filter((i) => i.validationErrors.length === 0),
    [items]
  );
  const duplicateCount = useMemo(() => items.filter((i) => i.isDuplicate).length, [items]);
  const errorCount = useMemo(
    () => items.filter((i) => i.validationErrors.length > 0).length,
    [items]
  );

  const exportableItems = useMemo(
    () =>
      excludeDuplicatesOnExport
        ? validItems.filter((i) => !i.isDuplicate)
        : validItems,
    [validItems, excludeDuplicatesOnExport]
  );

  const visibleItems = useMemo(() => {
    if (rowFilter === 'unique') {
      return items.filter((i) => i.validationErrors.length === 0 && !i.isDuplicate);
    }
    if (rowFilter === 'duplicates') {
      return items.filter((i) => i.isDuplicate);
    }
    if (rowFilter === 'errors') {
      return items.filter((i) => i.validationErrors.length > 0);
    }
    return items;
  }, [items, rowFilter]);

  const handleExportJson = () => {
    downloadTextFile(
      `teachlora-batch-${exportableItems.length}-prompts.json`,
      JSON.stringify(
        {
          generator: 'Teachlora AI Prompt Generator Ultimate 2027',
          generatedAt: new Date().toISOString(),
          totalRows: items.length,
          exportedCount: exportableItems.length,
          duplicatesExcluded: excludeDuplicatesOnExport,
          items: exportableItems,
        },
        null,
        2
      ),
      'application/json;charset=utf-8'
    );
  };

  const handleExportTxt = () => {
    const bundle = exportableItems
      .map(
        (item) =>
          `========================================================================\n${item.id} | ${item.config.subject} | ${item.config.topic} | ${item.fingerprint}\n========================================================================\n\n${item.promptText}`
      )
      .join('\n\n\n');
    downloadTextFile(`teachlora-batch-${exportableItems.length}-prompts.txt`, bundle);
  };

  const handleCopyOne = async (item: BatchPromptItem) => {
    const ok = await copyToClipboard(item.promptText);
    if (ok) {
      setCopiedId(item.id);
      setTimeout(() => setCopiedId(null), 1500);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            {t.batch.heading}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-3xl">
            {t.batch.subheading}
          </p>
          {uploadError && (
            <p className="text-xs font-medium text-rose-700 dark:text-rose-400 mt-2">
              {uploadError}
            </p>
          )}
        </div>
        <div className="flex items-center gap-2 flex-wrap shrink-0">
          <input
            ref={fileRef}
            type="file"
            accept=".csv,text/csv"
            onChange={handleFileUpload}
            className="hidden"
          />
          <Button
            variant="outline"
            size="sm"
            onClick={() =>
              downloadTextFile('teachlora-batch-template.csv', BLANK_CSV_TEMPLATE, 'text/csv;charset=utf-8')
            }
          >
            <Download className="w-4 h-4" />
            CSV Template
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setCsvText(SAMPLE_BATCH_CSV);
              setItems(buildBatchFromCsv(SAMPLE_BATCH_CSV, existingFingerprints));
            }}
          >
            <FileSpreadsheet className="w-4 h-4" />
            {t.batch.loadSampleCsv}
          </Button>
          <Button variant="outline" size="sm" onClick={() => fileRef.current?.click()}>
            <Upload className="w-4 h-4" />
            {t.batch.uploadCsv}
          </Button>
          <Button variant="primary" size="sm" onClick={handleGenerate}>
            <Play className="w-4 h-4" />
            {t.batch.generateBatch}
          </Button>
        </div>
      </div>

      {/* KPI Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <SurfaceCard className="p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400">{t.batch.rowsParsed}</div>
          <div className="text-2xl font-bold text-slate-900 dark:text-slate-100 mt-1 tabular-nums">
            {items.length}
          </div>
        </SurfaceCard>
        <SurfaceCard className="p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400">{t.batch.validRows}</div>
          <div className="text-2xl font-bold text-emerald-700 dark:text-emerald-400 mt-1 tabular-nums">
            {validItems.length}
          </div>
        </SurfaceCard>
        <SurfaceCard className="p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400">
            {t.batch.duplicatesFlagged}
          </div>
          <div className="text-2xl font-bold text-amber-700 dark:text-amber-400 mt-1 tabular-nums">
            {duplicateCount}
          </div>
        </SurfaceCard>
      </div>

      {/* CSV Input Box */}
      <SurfaceCard className="p-5 space-y-3">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            CSV Source Table (RFC-4180 · Zero-Cost Local Batch Engine)
          </h2>
          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={excludeDuplicatesOnExport}
                onChange={(e) => setExcludeDuplicatesOnExport(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
              <span>Skip duplicates on export</span>
            </label>
            <Button
              variant="outline"
              size="sm"
              disabled={exportableItems.length === 0}
              onClick={handleExportTxt}
            >
              <FileText className="w-4 h-4" />
              {t.batch.exportTxt} ({exportableItems.length})
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={exportableItems.length === 0}
              onClick={handleExportJson}
            >
              <FileJson className="w-4 h-4" />
              {t.batch.exportJson} ({exportableItems.length})
            </Button>
          </div>
        </div>
        <TextAreaInput
          rows={7}
          dir="ltr"
          value={csvText}
          onChange={(e) => setCsvText(e.target.value)}
          placeholder="Paste CSV rows here or click Upload CSV (subject,topic,resourceType,curriculum,gradeLevel,...)"
          className="font-mono text-xs leading-relaxed"
        />
      </SurfaceCard>

      {/* Batch Filter Tabs & Table */}
      <SurfaceCard className="overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
            {(
              [
                { id: 'all', label: `All (${items.length})` },
                {
                  id: 'unique',
                  label: `Unique (${validItems.filter((i) => !i.isDuplicate).length})`,
                },
                { id: 'duplicates', label: `Duplicates (${duplicateCount})` },
                { id: 'errors', label: `Errors (${errorCount})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setRowFilter(tab.id)}
                className={cn(
                  'px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap',
                  rowFilter === tab.id
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            Showing {visibleItems.length} of {items.length} rows
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-start border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 text-xs text-slate-600 dark:text-slate-400">
                <th className="py-3 px-4 text-start font-semibold">Batch ID</th>
                <th className="py-3 px-4 text-start font-semibold">Subject & Topic</th>
                <th className="py-3 px-4 text-start font-semibold">Type & Language</th>
                <th className="py-3 px-4 text-start font-semibold">Status & Duplicate Check</th>
                <th className="py-3 px-4 text-end font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-sm">
              {visibleItems.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="py-8 px-4 text-center text-xs text-slate-500 dark:text-slate-400"
                  >
                    {items.length === 0
                      ? 'No batch rows loaded yet. Upload a real CSV file or paste rows above and click Generate Batch.'
                      : 'No rows match the selected filter.'}
                  </td>
                </tr>
              ) : (
                visibleItems.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="py-3 px-4 font-mono text-xs text-slate-600 dark:text-slate-400 whitespace-nowrap">
                      {item.id}
                      <div className="text-[11px] text-slate-400">{item.fingerprint}</div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-medium text-slate-900 dark:text-slate-100">
                        {item.config.topic || '(Missing topic)'}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        {item.config.subject} · {item.config.gradeLevel}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-700 dark:text-slate-300 whitespace-nowrap">
                      {t.modules[item.config.resourceType].label}
                      <div className="text-slate-500 dark:text-slate-400">
                        {item.config.contentLanguage} · {item.config.pageCount}p
                      </div>
                    </td>
                    <td className="py-3 px-4 text-xs">
                      {item.validationErrors.length > 0 ? (
                        <span className="text-rose-700 dark:text-rose-400 font-medium">
                          Error: {item.validationErrors[0]}
                        </span>
                      ) : item.isDuplicate ? (
                        <span className="inline-flex items-center gap-1.5 text-amber-700 dark:text-amber-400 font-medium">
                          <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                          Duplicate — {item.duplicateReason}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400 font-medium">
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                          Validated & Unique
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-end whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <Button
                          variant="ghost"
                          size="sm"
                          disabled={item.validationErrors.length > 0}
                          onClick={() => setPreviewItem(item)}
                        >
                          <Eye className="w-3.5 h-3.5" />
                          Preview
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={item.validationErrors.length > 0}
                          onClick={() => handleCopyOne(item)}
                        >
                          {copiedId === item.id ? (
                            <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                          {copiedId === item.id ? t.header.copied : 'Copy'}
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </SurfaceCard>

      {/* Batch Row Prompt Preview Modal */}
      <DialogModal
        open={previewItem !== null}
        onClose={() => setPreviewItem(null)}
        title={previewItem ? `${previewItem.id} — ${previewItem.config.topic}` : ''}
      >
        {previewItem && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
              <span>{previewItem.config.subject}</span>
              <span aria-hidden="true">·</span>
              <span>{t.modules[previewItem.config.resourceType].label}</span>
              <span aria-hidden="true">·</span>
              <span>{previewItem.config.contentLanguage}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono">{previewItem.fingerprint}</span>
            </div>
            <pre
              dir="ltr"
              className="max-h-72 overflow-y-auto whitespace-pre-wrap rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-3 font-mono text-xs text-slate-800 dark:text-slate-200"
            >
              {previewItem.promptText}
            </pre>
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
              <Button variant="outline" size="sm" onClick={() => handleCopyOne(previewItem)}>
                <Copy className="w-3.5 h-3.5" />
                {copiedId === previewItem.id ? t.header.copied : t.header.copyPrompt}
              </Button>
              {onLoadConfigToWorkspace && (
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => {
                    onLoadConfigToWorkspace(previewItem.config);
                    setPreviewItem(null);
                  }}
                >
                  {t.templates.loadIntoWorkspace}
                  <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
                </Button>
              )}
            </div>
          </div>
        )}
      </DialogModal>
    </div>
  );
};
