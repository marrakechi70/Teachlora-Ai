import React, { useMemo, useState } from 'react';
import { Check, Download, Plus, Trash2 } from 'lucide-react';
import {
  CONTENT_LANGUAGES,
  EducationalTemplateSchema,
  RESOURCE_TYPES,
  VISUAL_STYLES,
  type EducationalTemplate,
  type PromptConfig,
  type ResourceType,
  type VisualStyle,
} from '../types/teachlora';
import type { TranslationDictionary } from '../i18n/translations';
import {
  buildQualityChecklist,
  DEFAULT_PROMPT_CONFIG,
  generateDeterministicPrompt,
} from '../engine/promptEngine';
import {
  Button,
  FieldLabel,
  SelectInput,
  SurfaceCard,
  TextAreaInput,
  TextInput,
  ToggleSwitch,
} from './ui/primitives';
import { downloadTextFile } from '../lib/utils';

interface CustomTemplateBuilderProps {
  t: TranslationDictionary;
  customTemplates: EducationalTemplate[];
  onSaveCustomTemplate: (tpl: EducationalTemplate) => void;
  onDeleteCustomTemplate: (id: string) => void;
  onLoadTemplate: (tpl: EducationalTemplate) => void;
}

export const CustomTemplateBuilder: React.FC<CustomTemplateBuilderProps> = ({
  t,
  customTemplates,
  onSaveCustomTemplate,
  onDeleteCustomTemplate,
  onLoadTemplate,
}) => {
  const [templateId, setTemplateId] = useState(
    () => `TL-CUSTOM-${String(customTemplates.length + 1).padStart(3, '0')}`
  );
  const [title, setTitle] = useState('Custom Photosynthesis Sketchnote Guide');
  const [config, setConfig] = useState<PromptConfig>({
    ...DEFAULT_PROMPT_CONFIG,
    resourceType: 'sketchnote',
    visualStyle: 'colorful-sketchnote',
  });
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);

  const previewPrompt = useMemo(() => generateDeterministicPrompt(config), [config]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const objectives = config.learningObjectives
      .split(/\r?\n/)
      .map((s) => s.trim())
      .filter(Boolean);

    const candidate: EducationalTemplate = {
      id: templateId.trim(),
      title: title.trim(),
      category: 'custom',
      subject: config.subject,
      gradeLevel: config.gradeLevel,
      learningObjectives: objectives.length > 0 ? objectives : ['Master core topic concepts.'],
      resourceType: config.resourceType,
      config,
      qualityChecklist: buildQualityChecklist(config),
      isCustom: true,
      createdAt: new Date().toISOString(),
    };

    const parsed = EducationalTemplateSchema.safeParse(candidate);
    if (!parsed.success) {
      setErrorMsg(
        `${parsed.error.issues[0]?.path.join('.') || 'Template'}: ${parsed.error.issues[0]?.message}`
      );
      return;
    }

    setErrorMsg(null);
    onSaveCustomTemplate(parsed.data);
    setSavedNotice(true);
    setTemplateId(`TL-CUSTOM-${String(customTemplates.length + 2).padStart(3, '0')}`);
    setTimeout(() => setSavedNotice(false), 2200);
  };

  const handleExportCustom = () => {
    downloadTextFile(
      'teachlora-custom-templates.json',
      JSON.stringify({ templates: customTemplates }, null, 2),
      'application/json;charset=utf-8'
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            {t.builder.heading}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">{t.builder.subheading}</p>
        </div>
        {customTemplates.length > 0 && (
          <Button variant="outline" size="sm" onClick={handleExportCustom}>
            <Download className="w-4 h-4" />
            {t.builder.exportCustom} ({customTemplates.length})
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <SurfaceCard className="xl:col-span-6 p-6">
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <FieldLabel htmlFor="custom-id" required>
                  {t.builder.templateId}
                </FieldLabel>
                <TextInput
                  id="custom-id"
                  value={templateId}
                  onChange={(e) => setTemplateId(e.target.value)}
                />
              </div>
              <div>
                <FieldLabel htmlFor="custom-title" required>
                  {t.builder.templateTitle}
                </FieldLabel>
                <TextInput
                  id="custom-title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <FieldLabel htmlFor="custom-subject" required>
                  {t.generator.subject}
                </FieldLabel>
                <TextInput
                  id="custom-subject"
                  value={config.subject}
                  onChange={(e) => setConfig({ ...config, subject: e.target.value })}
                />
              </div>
              <div>
                <FieldLabel htmlFor="custom-resource-type">{t.generator.resourceType}</FieldLabel>
                <SelectInput
                  id="custom-resource-type"
                  value={config.resourceType}
                  onChange={(e) =>
                    setConfig({ ...config, resourceType: e.target.value as ResourceType })
                  }
                >
                  {RESOURCE_TYPES.map((rt) => (
                    <option key={rt} value={rt}>
                      {t.modules[rt].label}
                    </option>
                  ))}
                </SelectInput>
              </div>
            </div>

            <div>
              <FieldLabel htmlFor="custom-topic" required>
                {t.generator.topic}
              </FieldLabel>
              <TextInput
                id="custom-topic"
                value={config.topic}
                onChange={(e) => setConfig({ ...config, topic: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <FieldLabel htmlFor="custom-grade">{t.generator.gradeLevel}</FieldLabel>
                <TextInput
                  id="custom-grade"
                  value={config.gradeLevel}
                  onChange={(e) => setConfig({ ...config, gradeLevel: e.target.value })}
                />
              </div>
              <div>
                <FieldLabel htmlFor="custom-lang">{t.generator.contentLanguage}</FieldLabel>
                <SelectInput
                  id="custom-lang"
                  value={config.contentLanguage}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      contentLanguage: e.target.value as PromptConfig['contentLanguage'],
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
              <div>
                <FieldLabel htmlFor="custom-style">{t.generator.visualStyle}</FieldLabel>
                <SelectInput
                  id="custom-style"
                  value={config.visualStyle}
                  onChange={(e) =>
                    setConfig({ ...config, visualStyle: e.target.value as VisualStyle })
                  }
                >
                  {VISUAL_STYLES.map((vs) => (
                    <option key={vs} value={vs}>
                      {t.visualStyles[vs]}
                    </option>
                  ))}
                </SelectInput>
              </div>
            </div>

            <div>
              <FieldLabel htmlFor="custom-objectives" required>
                {t.generator.learningObjectives}
              </FieldLabel>
              <TextAreaInput
                id="custom-objectives"
                rows={3}
                value={config.learningObjectives}
                onChange={(e) => setConfig({ ...config, learningObjectives: e.target.value })}
              />
            </div>

            <ToggleSwitch
              checked={config.includeAnswerKey}
              onChange={(val) => setConfig({ ...config, includeAnswerKey: val })}
              label={t.generator.answerKey}
              description={t.generator.answerKeyNote}
            />

            {errorMsg && (
              <p className="text-xs text-rose-600 dark:text-rose-400 font-medium">{errorMsg}</p>
            )}

            <div className="flex items-center gap-3 pt-2">
              <Button type="submit" variant="primary" size="md">
                {savedNotice ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                {savedNotice ? t.builder.customSaved : t.builder.saveTemplate}
              </Button>
            </div>
          </form>
        </SurfaceCard>

        <div className="xl:col-span-6 space-y-6">
          <SurfaceCard className="p-6">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-3">
              Live Template Prompt Preview
            </h2>
            <pre
              dir="ltr"
              className="max-h-80 overflow-y-auto whitespace-pre-wrap rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-4 font-mono text-xs text-slate-800 dark:text-slate-200"
            >
              {previewPrompt}
            </pre>
          </SurfaceCard>

          <SurfaceCard className="p-6">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-3">
              Saved Custom Templates ({customTemplates.length})
            </h2>
            {customTemplates.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                No custom templates yet. Save your first blueprint on the left to reuse it across projects and CSV batches.
              </p>
            ) : (
              <div className="divide-y divide-slate-200 dark:divide-slate-800">
                {customTemplates.map((tpl) => (
                  <div key={tpl.id} className="py-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-xs font-mono text-indigo-700 dark:text-indigo-400">
                        {tpl.id} · {tpl.subject} · {tpl.gradeLevel}
                      </div>
                      <div className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                        {tpl.title}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <Button variant="outline" size="sm" onClick={() => onLoadTemplate(tpl)}>
                        Load
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        aria-label="Delete custom template"
                        onClick={() => onDeleteCustomTemplate(tpl.id)}
                      >
                        <Trash2 className="w-4 h-4 text-rose-600 dark:text-rose-400" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </SurfaceCard>
        </div>
      </div>
    </div>
  );
};
