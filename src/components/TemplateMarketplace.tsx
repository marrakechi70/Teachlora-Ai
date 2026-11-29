import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  Check,
  CheckCircle2,
  Copy,
  Download,
  Eye,
  FileJson,
  FileSpreadsheet,
  FileText,
  Pencil,
  RotateCcw,
  Search,
  Upload,
} from 'lucide-react';
import {
  CONTENT_LANGUAGES,
  EducationalTemplateSchema,
  RESOURCE_TYPES,
  VISUAL_STYLES,
  type CatalogCategory,
  type EducationalTemplate,
  type ResourceType,
  type VisualStyle,
} from '../types/teachlora';
import type { TranslationDictionary } from '../i18n/translations';
import { parseImportedTemplatesJson } from '../data/templateCatalog';
import {
  buildQualityChecklist,
  estimatePromptMetrics,
  generateDeterministicPrompt,
} from '../engine/promptEngine';
import {
  Button,
  DialogModal,
  FieldLabel,
  SelectInput,
  SurfaceCard,
  TextAreaInput,
  TextInput,
  ToggleSwitch,
} from './ui/primitives';
import { cn, copyToClipboard, downloadTextFile } from '../lib/utils';

interface TemplateMarketplaceProps {
  t: TranslationDictionary;
  templates: EducationalTemplate[];
  editedTemplateIds: Set<string>;
  onLoadTemplate: (template: EducationalTemplate) => void;
  onImportTemplates: (templates: EducationalTemplate[]) => void;
  onFavoriteTemplate: (template: EducationalTemplate) => void;
  onSaveEditedTemplate: (template: EducationalTemplate) => void;
  onResetEditedTemplate: (templateId: string) => void;
  onCopyTemplatePrompt: (template: EducationalTemplate, promptText: string) => void;
}

const PAGE_SIZE = 24;

export const TemplateMarketplace: React.FC<TemplateMarketplaceProps> = ({
  t,
  templates,
  editedTemplateIds,
  onLoadTemplate,
  onImportTemplates,
  onFavoriteTemplate,
  onSaveEditedTemplate,
  onResetEditedTemplate,
  onCopyTemplatePrompt,
}) => {
  const [category, setCategory] = useState<'all' | CatalogCategory>('all');
  const [subjectFilter, setSubjectFilter] = useState<string>('all');
  const [gradeFilter, setGradeFilter] = useState<string>('all');
  const [resourceFilter, setResourceFilter] = useState<'all' | ResourceType>('all');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);

  const [inspected, setInspected] = useState<EducationalTemplate | null>(null);
  const [modalTab, setModalTab] = useState<'overview' | 'preview' | 'edit'>('overview');
  const [editDraft, setEditDraft] = useState<EducationalTemplate | null>(null);
  const [editError, setEditError] = useState<string | null>(null);
  const [editSavedNotice, setEditSavedNotice] = useState(false);

  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [importFeedback, setImportFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const subjects = useMemo(() => {
    const set = new Set<string>();
    templates.forEach((tpl) => set.add(tpl.subject));
    return Array.from(set).sort();
  }, [templates]);

  const grades = useMemo(() => {
    const set = new Set<string>();
    templates.forEach((tpl) => set.add(tpl.gradeLevel));
    return Array.from(set).sort();
  }, [templates]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return templates.filter((tpl) => {
      if (category !== 'all' && tpl.category !== category) return false;
      if (subjectFilter !== 'all' && tpl.subject !== subjectFilter) return false;
      if (gradeFilter !== 'all' && tpl.gradeLevel !== gradeFilter) return false;
      if (resourceFilter !== 'all' && tpl.resourceType !== resourceFilter) return false;
      if (!q) return true;
      return (
        tpl.id.toLowerCase().includes(q) ||
        tpl.title.toLowerCase().includes(q) ||
        tpl.subject.toLowerCase().includes(q) ||
        tpl.gradeLevel.toLowerCase().includes(q) ||
        tpl.resourceType.toLowerCase().includes(q) ||
        tpl.learningObjectives.some((obj) => obj.toLowerCase().includes(q))
      );
    });
  }, [templates, category, subjectFilter, gradeFilter, resourceFilter, query]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const activeTemplateForModal = editDraft ?? inspected;
  const modalPromptText = useMemo(
    () => (activeTemplateForModal ? generateDeterministicPrompt(activeTemplateForModal.config) : ''),
    [activeTemplateForModal]
  );
  const modalMetrics = useMemo(() => estimatePromptMetrics(modalPromptText), [modalPromptText]);

  const openInspector = (tpl: EducationalTemplate, initialTab: 'overview' | 'preview' | 'edit') => {
    setInspected(tpl);
    setEditDraft(structuredClone(tpl));
    setModalTab(initialTab);
    setEditError(null);
    setEditSavedNotice(false);
  };

  const handleCardCopy = async (tpl: EducationalTemplate) => {
    const text = generateDeterministicPrompt(tpl.config);
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopiedId(tpl.id);
      onCopyTemplatePrompt(tpl, text);
      setTimeout(() => setCopiedId(null), 1600);
    }
  };

  const handleSaveEdits = () => {
    if (!editDraft) return;
    const objectives = editDraft.config.learningObjectives
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);

    const candidate: EducationalTemplate = {
      ...editDraft,
      subject: editDraft.config.subject,
      gradeLevel: editDraft.config.gradeLevel,
      resourceType: editDraft.config.resourceType,
      learningObjectives: objectives.length > 0 ? objectives : editDraft.learningObjectives,
      qualityChecklist: buildQualityChecklist(editDraft.config),
    };

    const parsed = EducationalTemplateSchema.safeParse(candidate);
    if (!parsed.success) {
      setEditError(
        `${parsed.error.issues[0]?.path.join('.') || 'Template'}: ${parsed.error.issues[0]?.message}`
      );
      return;
    }

    setEditError(null);
    onSaveEditedTemplate(parsed.data);
    setInspected(parsed.data);
    setEditDraft(structuredClone(parsed.data));
    setEditSavedNotice(true);
    setTimeout(() => setEditSavedNotice(false), 2000);
  };

  const handleExportSingleTxt = (tpl: EducationalTemplate) => {
    const promptText = generateDeterministicPrompt(tpl.config);
    downloadTextFile(`teachlora-${tpl.id.toLowerCase()}.txt`, promptText);
  };

  const handleExportSingleJson = (tpl: EducationalTemplate) => {
    const promptText = generateDeterministicPrompt(tpl.config);
    downloadTextFile(
      `teachlora-${tpl.id.toLowerCase()}.json`,
      JSON.stringify({ template: tpl, deterministicPrompt: promptText }, null, 2),
      'application/json;charset=utf-8'
    );
  };

  const handleFileImport = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setImportFeedback({
        type: 'error',
        message: 'Import rejected: JSON file exceeds the 5 MB safety limit.',
      });
      event.target.value = '';
      return;
    }
    const text = await file.text();
    const existingIds = new Set(templates.map((tpl) => tpl.id));
    const result = parseImportedTemplatesJson(text, existingIds);

    if (result.error) {
      setImportFeedback({ type: 'error', message: result.error });
    } else {
      if (result.imported.length > 0) {
        onImportTemplates(result.imported);
      }
      setImportFeedback({
        type: 'success',
        message: `Imported ${result.imported.length} new templates (${result.skippedDuplicates.length} duplicate IDs skipped).`,
      });
    }
    event.target.value = '';
  };

  const handleExportFiltered = () => {
    downloadTextFile(
      `teachlora-catalog-${category}-${filtered.length}.json`,
      JSON.stringify(
        {
          catalog: 'Teachlora AI Prompt Generator Ultimate 2027',
          count: filtered.length,
          exportedAt: new Date().toISOString(),
          templates: filtered,
        },
        null,
        2
      ),
      'application/json;charset=utf-8'
    );
  };

  const handleExportFilteredCsv = () => {
    const csvEscape = (v: string | number | boolean) => `"${String(v).replace(/"/g, '""')}"`;
    const header =
      'subject,topic,resourceType,curriculum,gradeLevel,studentAge,contentLanguage,visualStyle,pageCount,includeAnswerKey,learningObjectives';
    const rows = filtered.map((tpl) =>
      [
        tpl.config.subject,
        tpl.config.topic,
        tpl.config.resourceType,
        tpl.config.curriculum,
        tpl.config.gradeLevel,
        tpl.config.studentAge,
        tpl.config.contentLanguage,
        tpl.config.visualStyle,
        tpl.config.pageCount,
        tpl.config.includeAnswerKey,
        tpl.learningObjectives.join('; '),
      ]
        .map(csvEscape)
        .join(',')
    );
    downloadTextFile(
      `teachlora-catalog-${category}-${filtered.length}.csv`,
      [header, ...rows].join('\n'),
      'text/csv;charset=utf-8'
    );
  };

  const categoryTabs: Array<{ id: 'all' | CatalogCategory; label: string }> = [
    { id: 'all', label: t.templates.categories.all },
    { id: 'scientific-diagrams', label: t.templates.categories['scientific-diagrams'] },
    { id: 'science-activities', label: t.templates.categories['science-activities'] },
    { id: 'science-quizzes', label: t.templates.categories['science-quizzes'] },
    { id: 'educational-games', label: t.templates.categories['educational-games'] },
    { id: 'science-assessments', label: t.templates.categories['science-assessments'] },
    { id: 'custom', label: t.templates.categories.custom },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            {t.templates.heading}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-3xl">
            {t.templates.subheading}
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleFileImport}
            className="hidden"
          />
          <Button variant="outline" size="sm" onClick={() => fileInputRef.current?.click()}>
            <Upload className="w-4 h-4" />
            {t.templates.importJson}
          </Button>
          <Button variant="outline" size="sm" onClick={handleExportFilteredCsv}>
            <FileSpreadsheet className="w-4 h-4" />
            Export CSV ({filtered.length})
          </Button>
          <Button variant="secondary" size="sm" onClick={handleExportFiltered}>
            <Download className="w-4 h-4" />
            {t.templates.exportCatalog} ({filtered.length})
          </Button>
        </div>
      </div>

      {importFeedback && (
        <SurfaceCard className="p-4 flex items-center justify-between gap-4">
          <p
            className={cn(
              'text-sm font-medium',
              importFeedback.type === 'error'
                ? 'text-rose-700 dark:text-rose-400'
                : 'text-emerald-700 dark:text-emerald-400'
            )}
          >
            {importFeedback.message}
          </p>
          <Button variant="ghost" size="sm" onClick={() => setImportFeedback(null)}>
            Dismiss
          </Button>
        </SurfaceCard>
      )}

      {/* Multi-Facet Filter Bar */}
      <SurfaceCard className="p-4 space-y-4">
        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-lg overflow-x-auto">
          {categoryTabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setCategory(tab.id);
                setPage(1);
              }}
              className={cn(
                'px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer',
                category === tab.id
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3">
          <div className="sm:col-span-2 lg:col-span-5 relative">
            <Search className="w-4 h-4 text-slate-400 absolute start-3 top-3 pointer-events-none" />
            <TextInput
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder={t.templates.searchPlaceholder}
              className="ps-9"
            />
          </div>
          <div className="lg:col-span-3">
            <SelectInput
              aria-label="Filter by subject"
              value={subjectFilter}
              onChange={(e) => {
                setSubjectFilter(e.target.value);
                setPage(1);
              }}
            >
              <option value="all">All Subjects ({subjects.length})</option>
              {subjects.map((subj) => (
                <option key={subj} value={subj}>
                  {subj}
                </option>
              ))}
            </SelectInput>
          </div>
          <div className="lg:col-span-2">
            <SelectInput
              aria-label="Filter by grade level"
              value={gradeFilter}
              onChange={(e) => {
                setGradeFilter(e.target.value);
                setPage(1);
              }}
            >
              <option value="all">{t.templates.allGrades}</option>
              {grades.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </SelectInput>
          </div>
          <div className="lg:col-span-2">
            <SelectInput
              aria-label="Filter by resource type"
              value={resourceFilter}
              onChange={(e) => {
                setResourceFilter(e.target.value as 'all' | ResourceType);
                setPage(1);
              }}
            >
              <option value="all">{t.templates.allResourceTypes}</option>
              {RESOURCE_TYPES.map((rt) => (
                <option key={rt} value={rt}>
                  {t.modules[rt].label}
                </option>
              ))}
            </SelectInput>
          </div>
        </div>

        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 tabular-nums">
          <span>
            {filtered.length} {t.templates.allCount} · Zero-cost deterministic preview & export enabled
          </span>
          {(query || subjectFilter !== 'all' || gradeFilter !== 'all' || resourceFilter !== 'all' || category !== 'all') && (
            <button
              type="button"
              onClick={() => {
                setCategory('all');
                setSubjectFilter('all');
                setGradeFilter('all');
                setResourceFilter('all');
                setQuery('');
                setPage(1);
              }}
              className="text-indigo-700 dark:text-indigo-400 hover:underline cursor-pointer"
            >
              Clear filters
            </button>
          )}
        </div>
      </SurfaceCard>

      {/* Template Grid */}
      {pageItems.length === 0 ? (
        <SurfaceCard className="p-10 text-center">
          <p className="text-sm text-slate-600 dark:text-slate-400">{t.templates.noResults}</p>
        </SurfaceCard>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {pageItems.map((tpl) => (
            <SurfaceCard key={tpl.id} className="p-5 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  <span className="font-mono font-semibold text-indigo-700 dark:text-indigo-400">
                    {tpl.id}
                  </span>
                  {editedTemplateIds.has(tpl.id) && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-amber-700 dark:text-amber-400 font-medium">Edited</span>
                    </>
                  )}
                  <span aria-hidden="true">·</span>
                  <span className="truncate">{tpl.subject}</span>
                  <span aria-hidden="true">·</span>
                  <span className="whitespace-nowrap">{tpl.gradeLevel}</span>
                </div>
                <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 mt-1.5 leading-snug">
                  {tpl.title}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 line-clamp-2 leading-relaxed">
                  {tpl.learningObjectives[0]}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1">
                  <Button variant="ghost" size="sm" onClick={() => openInspector(tpl, 'preview')}>
                    <Eye className="w-3.5 h-3.5" />
                    {t.templates.previewEdit}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    aria-label="Copy deterministic prompt"
                    onClick={() => handleCardCopy(tpl)}
                  >
                    {copiedId === tpl.id ? (
                      <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    aria-label="Favorite template"
                    onClick={() => onFavoriteTemplate(tpl)}
                  >
                    <Bookmark className="w-3.5 h-3.5" />
                  </Button>
                </div>
                <Button variant="primary" size="sm" onClick={() => onLoadTemplate(tpl)}>
                  {t.templates.loadIntoWorkspace}
                  <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
                </Button>
              </div>
            </SurfaceCard>
          ))}
        </div>
      )}

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between gap-4 pt-2">
          <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            Page {safePage} of {totalPages} · Showing {(safePage - 1) * PAGE_SIZE + 1}–
            {Math.min(safePage * PAGE_SIZE, filtered.length)} of {filtered.length}
          </span>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            >
              Next
            </Button>
          </div>
        </div>
      )}

      {/* Template Preview, Prompt Copy, Inline Edit & Export Studio Modal */}
      <DialogModal
        open={activeTemplateForModal !== null}
        onClose={() => {
          setInspected(null);
          setEditDraft(null);
        }}
        title={
          activeTemplateForModal
            ? `${activeTemplateForModal.id} — ${activeTemplateForModal.title}`
            : ''
        }
      >
        {activeTemplateForModal && editDraft && (
          <div className="space-y-4 max-h-[75vh] overflow-y-auto pe-1">
            {/* Segmented Studio Tabs */}
            <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
              {(
                [
                  { id: 'overview', label: t.templates.tabOverview },
                  { id: 'preview', label: t.templates.tabPromptPreview },
                  { id: 'edit', label: t.templates.tabQuickEdit },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setModalTab(tab.id)}
                  className={cn(
                    'flex-1 px-2.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap',
                    modalTab === tab.id
                      ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-white'
                      : 'text-slate-600 dark:text-slate-400'
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {modalTab === 'overview' && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
                  <span>{activeTemplateForModal.subject}</span>
                  <span aria-hidden="true">·</span>
                  <span>{activeTemplateForModal.gradeLevel}</span>
                  <span aria-hidden="true">·</span>
                  <span>{t.modules[activeTemplateForModal.resourceType].label}</span>
                  <span aria-hidden="true">·</span>
                  <span>{t.visualStyles[activeTemplateForModal.config.visualStyle]}</span>
                </div>

                <div>
                  <h4 className="text-xs font-semibold text-slate-900 dark:text-slate-100 mb-1.5">
                    Learning Objectives
                  </h4>
                  <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-300 list-disc ps-4">
                    {activeTemplateForModal.learningObjectives.map((obj, idx) => (
                      <li key={idx}>{obj}</li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h4 className="text-xs font-semibold text-slate-900 dark:text-slate-100 mb-1.5">
                    Quality-Control Checklist
                  </h4>
                  <ul className="space-y-2">
                    {activeTemplateForModal.qualityChecklist.map((item) => (
                      <li
                        key={item.id}
                        className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-300"
                      >
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                        <span>{item.label}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {modalTab === 'preview' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  <span>
                    {modalMetrics.words} {t.generator.words} · ~{modalMetrics.estimatedTokens}{' '}
                    {t.generator.tokensEst} · $0.00 MOCK Engine
                  </span>
                  <button
                    type="button"
                    onClick={() => setModalTab('edit')}
                    className="inline-flex items-center gap-1 text-indigo-700 dark:text-indigo-400 hover:underline cursor-pointer"
                  >
                    <Pencil className="w-3 h-3" />
                    {t.templates.tabQuickEdit}
                  </button>
                </div>

                <pre
                  dir="ltr"
                  className="max-h-64 overflow-y-auto whitespace-pre-wrap rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-3 font-mono text-xs text-slate-800 dark:text-slate-200"
                >
                  {modalPromptText}
                </pre>

                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => handleCardCopy(activeTemplateForModal)}
                  >
                    {copiedId === activeTemplateForModal.id ? (
                      <Check className="w-3.5 h-3.5" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    {copiedId === activeTemplateForModal.id
                      ? t.header.copied
                      : t.header.copyPrompt}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleExportSingleTxt(activeTemplateForModal)}
                  >
                    <FileText className="w-3.5 h-3.5" />
                    {t.templates.exportSingleTxt}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleExportSingleJson(activeTemplateForModal)}
                  >
                    <FileJson className="w-3.5 h-3.5" />
                    {t.templates.exportSingleJson}
                  </Button>
                </div>
              </div>
            )}

            {modalTab === 'edit' && (
              <div className="space-y-3">
                <div>
                  <FieldLabel htmlFor="tpl-edit-title">Template Title</FieldLabel>
                  <TextInput
                    id="tpl-edit-title"
                    value={editDraft.title}
                    onChange={(e) =>
                      setEditDraft({
                        ...editDraft,
                        title: e.target.value,
                        config: { ...editDraft.config, topic: e.target.value },
                      })
                    }
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <FieldLabel htmlFor="tpl-edit-grade">{t.generator.gradeLevel}</FieldLabel>
                    <TextInput
                      id="tpl-edit-grade"
                      value={editDraft.config.gradeLevel}
                      onChange={(e) =>
                        setEditDraft({
                          ...editDraft,
                          gradeLevel: e.target.value,
                          config: { ...editDraft.config, gradeLevel: e.target.value },
                        })
                      }
                    />
                  </div>
                  <div>
                    <FieldLabel htmlFor="tpl-edit-lang">{t.generator.contentLanguage}</FieldLabel>
                    <SelectInput
                      id="tpl-edit-lang"
                      value={editDraft.config.contentLanguage}
                      onChange={(e) =>
                        setEditDraft({
                          ...editDraft,
                          config: {
                            ...editDraft.config,
                            contentLanguage: e.target
                              .value as EducationalTemplate['config']['contentLanguage'],
                          },
                        })
                      }
                    >
                      {CONTENT_LANGUAGES.map((l) => (
                        <option key={l} value={l}>
                          {l}
                        </option>
                      ))}
                    </SelectInput>
                  </div>
                </div>
                <div>
                  <FieldLabel htmlFor="tpl-edit-style">{t.generator.visualStyle}</FieldLabel>
                  <SelectInput
                    id="tpl-edit-style"
                    value={editDraft.config.visualStyle}
                    onChange={(e) =>
                      setEditDraft({
                        ...editDraft,
                        config: {
                          ...editDraft.config,
                          visualStyle: e.target.value as VisualStyle,
                        },
                      })
                    }
                  >
                    {VISUAL_STYLES.map((vs) => (
                      <option key={vs} value={vs}>
                        {t.visualStyles[vs]}
                      </option>
                    ))}
                  </SelectInput>
                </div>
                <div>
                  <FieldLabel htmlFor="tpl-edit-obj">{t.generator.learningObjectives}</FieldLabel>
                  <TextAreaInput
                    id="tpl-edit-obj"
                    rows={3}
                    value={editDraft.config.learningObjectives}
                    onChange={(e) =>
                      setEditDraft({
                        ...editDraft,
                        config: { ...editDraft.config, learningObjectives: e.target.value },
                      })
                    }
                  />
                </div>
                <ToggleSwitch
                  checked={editDraft.config.includeAnswerKey}
                  onChange={(val) =>
                    setEditDraft({
                      ...editDraft,
                      config: { ...editDraft.config, includeAnswerKey: val },
                    })
                  }
                  label={t.generator.answerKey}
                />
                {editError && (
                  <p className="text-xs text-rose-600 dark:text-rose-400 font-medium">{editError}</p>
                )}
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <Button variant="primary" size="sm" onClick={handleSaveEdits}>
                    {editSavedNotice ? <Check className="w-3.5 h-3.5" /> : null}
                    {editSavedNotice ? t.templates.editsSaved : t.templates.saveTemplateEdits}
                  </Button>
                  {editedTemplateIds.has(editDraft.id) && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        onResetEditedTemplate(editDraft.id);
                        setInspected(null);
                        setEditDraft(null);
                      }}
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Reset to Original
                    </Button>
                  )}
                </div>
              </div>
            )}

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setInspected(null);
                  setEditDraft(null);
                }}
              >
                Close
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={() => {
                  onLoadTemplate(activeTemplateForModal);
                  setInspected(null);
                  setEditDraft(null);
                }}
              >
                {t.templates.loadIntoWorkspace}
              </Button>
            </div>
          </div>
        )}
      </DialogModal>
    </div>
  );
};
