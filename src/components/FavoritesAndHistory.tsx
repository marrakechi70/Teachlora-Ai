import React, { useMemo, useState } from 'react';
import { ArrowRight, Check, Copy, Search, Trash2 } from 'lucide-react';
import type { FavoritePrompt, HistoryEntry, UILocale } from '../types/teachlora';
import type { TranslationDictionary } from '../i18n/translations';
import { Button, SurfaceCard, TextInput } from './ui/primitives';
import { copyToClipboard, formatCurrency, formatDateTime } from '../lib/utils';

interface FavoritesViewProps {
  t: TranslationDictionary;
  locale: UILocale;
  favorites: FavoritePrompt[];
  onLoadFavorite: (fav: FavoritePrompt) => void;
  onDeleteFavorite: (id: string) => void;
  onOpenWorkspace: () => void;
}

export const FavoritesView: React.FC<FavoritesViewProps> = ({
  t,
  locale,
  favorites,
  onLoadFavorite,
  onDeleteFavorite,
  onOpenWorkspace,
}) => {
  const [query, setQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return favorites;
    return favorites.filter(
      (f) =>
        f.title.toLowerCase().includes(q) ||
        f.config.subject.toLowerCase().includes(q) ||
        f.config.gradeLevel.toLowerCase().includes(q) ||
        f.fingerprint.toLowerCase().includes(q)
    );
  }, [favorites, query]);

  const handleCopy = async (fav: FavoritePrompt) => {
    const ok = await copyToClipboard(fav.promptText);
    if (ok) {
      setCopiedId(fav.id);
      setTimeout(() => setCopiedId(null), 1500);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            {t.favorites.heading}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            {t.favorites.subheading}
          </p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute start-3 top-3 pointer-events-none" />
          <TextInput
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter favorites..."
            className="ps-9"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <SurfaceCard className="p-10 text-center space-y-3">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            {t.favorites.emptyTitle}
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto">
            {t.favorites.emptyDesc}
          </p>
          <div className="pt-2">
            <Button variant="primary" size="md" onClick={onOpenWorkspace}>
              {t.favorites.openGenerator}
            </Button>
          </div>
        </SurfaceCard>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filtered.map((fav) => (
            <SurfaceCard key={fav.id} className="p-5 flex flex-col justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  <span className="font-mono text-indigo-700 dark:text-indigo-400">
                    {fav.fingerprint}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{fav.config.subject}</span>
                  <span aria-hidden="true">·</span>
                  <span>{t.modules[fav.config.resourceType].label}</span>
                  <span aria-hidden="true">·</span>
                  <span>{formatDateTime(fav.createdAt, locale)}</span>
                </div>
                <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 mt-1.5">
                  {fav.title}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 line-clamp-3 font-mono">
                  {fav.promptText}
                </p>
              </div>
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <Button variant="outline" size="sm" onClick={() => handleCopy(fav)}>
                    {copiedId === fav.id ? (
                      <Check className="w-3.5 h-3.5" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    {copiedId === fav.id ? t.header.copied : 'Copy'}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    aria-label="Remove favorite"
                    onClick={() => onDeleteFavorite(fav.id)}
                  >
                    <Trash2 className="w-4 h-4 text-rose-600 dark:text-rose-400" />
                  </Button>
                </div>
                <Button variant="primary" size="sm" onClick={() => onLoadFavorite(fav)}>
                  {t.templates.loadIntoWorkspace}
                  <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
                </Button>
              </div>
            </SurfaceCard>
          ))}
        </div>
      )}
    </div>
  );
};

interface HistoryViewProps {
  t: TranslationDictionary;
  locale: UILocale;
  history: HistoryEntry[];
  onRestoreHistory: (entry: HistoryEntry) => void;
  onClearHistory: () => void;
}

export const HistoryView: React.FC<HistoryViewProps> = ({
  t,
  locale,
  history,
  onRestoreHistory,
  onClearHistory,
}) => {
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return history;
    return history.filter(
      (h) =>
        h.title.toLowerCase().includes(q) ||
        h.subject.toLowerCase().includes(q) ||
        h.fingerprint.toLowerCase().includes(q) ||
        h.action.toLowerCase().includes(q)
    );
  }, [history, query]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            {t.history.heading}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">{t.history.subheading}</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative w-56">
            <Search className="w-4 h-4 text-slate-400 absolute start-3 top-3 pointer-events-none" />
            <TextInput
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search history..."
              className="ps-9"
            />
          </div>
          {history.length > 0 && (
            <Button variant="outline" size="sm" onClick={onClearHistory}>
              <Trash2 className="w-4 h-4" />
              {t.history.clearHistory}
            </Button>
          )}
        </div>
      </div>

      {filtered.length === 0 ? (
        <SurfaceCard className="p-10 text-center space-y-2">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            {t.history.emptyTitle}
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto">
            {t.history.emptyDesc}
          </p>
        </SurfaceCard>
      ) : (
        <SurfaceCard className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-start border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 text-xs text-slate-600 dark:text-slate-400">
                  <th className="py-3 px-4 text-start font-semibold">Timestamp</th>
                  <th className="py-3 px-4 text-start font-semibold">Topic & Subject</th>
                  <th className="py-3 px-4 text-start font-semibold">Action & Fingerprint</th>
                  <th className="py-3 px-4 text-end font-semibold">Cost</th>
                  <th className="py-3 px-4 text-end font-semibold">Restore</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-sm">
                {filtered.map((entry) => (
                  <tr
                    key={entry.id}
                    className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="py-3 px-4 text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap tabular-nums">
                      {formatDateTime(entry.createdAt, locale)}
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-medium text-slate-900 dark:text-slate-100">
                        {entry.topic}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        {entry.subject} · {t.modules[entry.resourceType].label}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap">
                      <span className="capitalize font-medium">{entry.action}</span>
                      <span className="mx-1.5" aria-hidden="true">
                        ·
                      </span>
                      <span className="font-mono text-slate-500">{entry.fingerprint}</span>
                    </td>
                    <td className="py-3 px-4 text-end font-mono text-xs text-slate-700 dark:text-slate-300 tabular-nums whitespace-nowrap">
                      {formatCurrency(entry.estimatedCostUsd)}
                    </td>
                    <td className="py-3 px-4 text-end whitespace-nowrap">
                      <Button variant="outline" size="sm" onClick={() => onRestoreHistory(entry)}>
                        Load
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SurfaceCard>
      )}
    </div>
  );
};
