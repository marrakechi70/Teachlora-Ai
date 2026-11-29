import React, { useState } from 'react';
import { CheckCircle2, Clock, FolderPlus, Trash2 } from 'lucide-react';
import type { ProjectWorkspace, UILocale } from '../types/teachlora';
import type { TranslationDictionary } from '../i18n/translations';
import {
  Button,
  DialogModal,
  FieldLabel,
  SurfaceCard,
  TextAreaInput,
  TextInput,
} from './ui/primitives';
import { formatDateTime } from '../lib/utils';

interface ProjectsViewProps {
  t: TranslationDictionary;
  locale: UILocale;
  projects: ProjectWorkspace[];
  onCreateProject: (project: ProjectWorkspace) => void;
  onUpdateProject: (project: ProjectWorkspace) => void;
  onDeleteProject: (id: string) => void;
}

export const ProjectsView: React.FC<ProjectsViewProps> = ({
  t,
  locale,
  projects,
  onCreateProject,
  onUpdateProject,
  onDeleteProject,
}) => {
  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [curriculum, setCurriculum] = useState('NGSS Science Standards');
  const [gradeLevel, setGradeLevel] = useState('Grade 7–8');
  const [description, setDescription] = useState('');

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const now = new Date().toISOString();
    onCreateProject({
      id: `PRJ-${Date.now().toString(36).toUpperCase()}`,
      name: name.trim(),
      curriculum: curriculum.trim() || 'Custom Curriculum',
      gradeLevel: gradeLevel.trim() || 'All Grades',
      description: description.trim(),
      scientificReviewed: false,
      pedagogicalReviewed: false,
      answerKeySeparated: true,
      promptIds: [],
      createdAt: now,
      updatedAt: now,
    });
    setName('');
    setDescription('');
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            {t.projects.heading}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">{t.projects.subheading}</p>
        </div>
        <Button variant="primary" size="md" onClick={() => setModalOpen(true)}>
          <FolderPlus className="w-4 h-4" />
          {t.projects.newProject}
        </Button>
      </div>

      {projects.length === 0 ? (
        <SurfaceCard className="p-10 text-center space-y-3">
          <p className="text-sm text-slate-600 dark:text-slate-400">
            No real projects created yet. Create a curriculum workspace to organize prompts and track scientific & pedagogical reviews.
          </p>
          <div>
            <Button variant="primary" size="md" onClick={() => setModalOpen(true)}>
              <FolderPlus className="w-4 h-4" />
              {t.projects.newProject}
            </Button>
          </div>
        </SurfaceCard>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {projects.map((project) => {
          const isReady =
            project.scientificReviewed &&
            project.pedagogicalReviewed &&
            project.answerKeySeparated;

          return (
            <SurfaceCard key={project.id} className="p-5 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <div className="flex items-center gap-2 tabular-nums">
                    <span className="font-mono text-indigo-700 dark:text-indigo-400">
                      {project.id}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{project.curriculum}</span>
                    <span aria-hidden="true">·</span>
                    <span>{project.gradeLevel}</span>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    aria-label="Delete project"
                    onClick={() => onDeleteProject(project.id)}
                  >
                    <Trash2 className="w-4 h-4 text-rose-600 dark:text-rose-400" />
                  </Button>
                </div>

                <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 mt-1">
                  {project.name}
                </h3>
                {project.description && (
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
                    {project.description}
                  </p>
                )}

                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
                  <label className="flex items-center gap-2.5 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={project.scientificReviewed}
                      onChange={(e) =>
                        onUpdateProject({
                          ...project,
                          scientificReviewed: e.target.checked,
                          updatedAt: new Date().toISOString(),
                        })
                      }
                      className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                    />
                    <span>{t.projects.scientificReview}</span>
                  </label>
                  <label className="flex items-center gap-2.5 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={project.pedagogicalReviewed}
                      onChange={(e) =>
                        onUpdateProject({
                          ...project,
                          pedagogicalReviewed: e.target.checked,
                          updatedAt: new Date().toISOString(),
                        })
                      }
                      className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                    />
                    <span>{t.projects.pedagogicalReview}</span>
                  </label>
                  <label className="flex items-center gap-2.5 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={project.answerKeySeparated}
                      onChange={(e) =>
                        onUpdateProject({
                          ...project,
                          answerKeySeparated: e.target.checked,
                          updatedAt: new Date().toISOString(),
                        })
                      }
                      className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                    />
                    <span>{t.projects.answerKeyCheck}</span>
                  </label>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2 text-xs">
                <div className="text-slate-500 dark:text-slate-400 tabular-nums">
                  {project.promptIds.length} linked prompts · Updated{' '}
                  {formatDateTime(project.updatedAt, locale)}
                </div>
                {isReady ? (
                  <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-700 dark:text-emerald-400">
                    <CheckCircle2 className="w-4 h-4" />
                    {t.projects.readyToPublish}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 font-medium text-amber-700 dark:text-amber-400">
                    <Clock className="w-4 h-4" />
                    {t.projects.reviewPending}
                  </span>
                )}
              </div>
            </SurfaceCard>
          );
        })}
        </div>
      )}

      <DialogModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={t.projects.createProject}
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <FieldLabel htmlFor="prj-name" required>
              Project Name
            </FieldLabel>
            <TextInput
              id="prj-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Grade 8 Chemistry Interactive Pack"
              required
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <FieldLabel htmlFor="prj-curriculum">Curriculum</FieldLabel>
              <TextInput
                id="prj-curriculum"
                value={curriculum}
                onChange={(e) => setCurriculum(e.target.value)}
              />
            </div>
            <div>
              <FieldLabel htmlFor="prj-grade">Grade Level</FieldLabel>
              <TextInput
                id="prj-grade"
                value={gradeLevel}
                onChange={(e) => setGradeLevel(e.target.value)}
              />
            </div>
          </div>
          <div>
            <FieldLabel htmlFor="prj-desc">Description</FieldLabel>
            <TextAreaInput
              id="prj-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Publishing goals, target teachers, and review checklist notes..."
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" size="sm" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm">
              {t.projects.createProject}
            </Button>
          </div>
        </form>
      </DialogModal>
    </div>
  );
};
