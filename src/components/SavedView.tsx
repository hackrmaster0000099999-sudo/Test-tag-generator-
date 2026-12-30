import { useMemo, useState } from 'react';
import { ArrowUpRight, Bookmark, Copy, Search, Trash2 } from 'lucide-react';
import type { SavedCollection, UiLang, VideoFormat } from '../types';
import { FORMAT_LABELS, LANGUAGE_LABELS, TONE_LABELS } from '../data/translations';
import { GlassIcon } from './GlassIcon';

interface SavedViewProps {
  uiLang: UiLang;
  collections: SavedCollection[];
  onLoadCollection: (item: SavedCollection) => void;
  onDeleteCollection: (id: string) => void;
  onGoToGenerator: () => void;
  onNotify: (message: string) => void;
}

type FormatFilter = 'all' | VideoFormat;

export function SavedView({
  uiLang,
  collections,
  onLoadCollection,
  onDeleteCollection,
  onGoToGenerator,
  onNotify,
}: SavedViewProps) {
  const [query, setQuery] = useState('');
  const [formatFilter, setFormatFilter] = useState<FormatFilter>('all');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return collections.filter((item) => {
      if (formatFilter !== 'all' && item.format !== formatFilter) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.prompt.toLowerCase().includes(q) ||
        item.hashtags.some((t) => t.toLowerCase().includes(q)) ||
        item.studioTags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [collections, query, formatFilter]);

  const handleCopy = async (item: SavedCollection) => {
    const content = [item.hashtags.join(' '), item.studioTags.join(', ')].filter(Boolean).join('\n\n');
    try {
      await navigator.clipboard.writeText(content);
      onNotify(uiLang === 'bn' ? 'ট্যাগ সেট কপি হয়েছে।' : 'Copied saved tag set.');
    } catch {
      onNotify(uiLang === 'bn' ? 'কপি করা যায়নি।' : 'Copy failed.');
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="space-y-1.5">
        <h1 className="headline-balance font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          {uiLang === 'bn' ? 'সেভ করা ট্যাগ কালেকশন' : 'Saved tag collections'}
        </h1>
        <p className="text-sm text-slate-600 sm:text-base">
          {uiLang === 'bn'
            ? 'সব কালেকশন কেবল আপনার এই ব্রাউজারে ব্যক্তিগতভাবে জমা থাকে।'
            : 'All collections stay stored privately inside your browser.'}
        </p>
      </div>

      {/* Search & Format Filter */}
      <div className="glass-surface flex flex-col gap-3 rounded-2xl p-3 sm:flex-row sm:items-center">
        <div className="glass-input-well flex flex-1 items-center gap-2.5 rounded-xl px-3.5 py-2.5">
          <Search className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              uiLang === 'bn'
                ? 'নাম, প্রম্পট বা ট্যাগ লিখে খুঁজুন...'
                : 'Search by name, prompt, or tag...'
            }
            className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
          />
        </div>

        <div className="glass-track inline-flex items-center gap-1 overflow-x-auto rounded-xl p-1">
          {(['all', 'video', 'shorts', 'live'] as FormatFilter[]).map((key) => {
            const active = formatFilter === key;
            const label =
              key === 'all'
                ? uiLang === 'bn'
                  ? 'সব'
                  : 'All'
                : key === 'video'
                  ? uiLang === 'bn'
                    ? 'ভিডিও'
                    : 'Video'
                  : key === 'shorts'
                    ? 'Shorts'
                    : uiLang === 'bn'
                      ? 'লাইভ'
                      : 'Live';
            return (
              <button
                key={key}
                type="button"
                onClick={() => setFormatFilter(key)}
                className={`shrink-0 cursor-pointer whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  active ? 'glass-tab-active' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Empty State or Cards */}
      {filtered.length === 0 ? (
        <div className="glass-surface flex flex-col items-center justify-center rounded-3xl px-6 py-16 text-center">
          <GlassIcon icon={Bookmark} tint="crystal" size="xl" />
          <h2 className="mt-4 text-lg font-semibold text-slate-900">
            {collections.length === 0
              ? uiLang === 'bn'
                ? 'এখনও কোনো ট্যাগ সেভ করা হয়নি'
                : 'No saved collections yet'
              : uiLang === 'bn'
                ? 'খোঁজার সাথে কোনো সেট মেলেনি'
                : 'No collections match your filter'}
          </h2>
          <p className="mt-1.5 max-w-md text-sm text-slate-600">
            {uiLang === 'bn'
              ? 'জেনারেটরে গিয়ে পছন্দের ট্যাগ তৈরি করে সেভ বাটনে ক্লিক করুন।'
              : 'Generate tags in the workbench and click Save to keep reusable sets here.'}
          </p>
          <button
            type="button"
            onClick={onGoToGenerator}
            className="glass-btn-primary mt-6 inline-flex h-11 cursor-pointer items-center rounded-xl px-5 text-sm font-semibold"
          >
            <span className="relative z-10">
              {uiLang === 'bn' ? 'জেনারেটরে যান' : 'Go to Generator'}
            </span>
          </button>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {filtered.map((item) => (
            <article key={item.id} className="glass-surface flex flex-col rounded-3xl p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="truncate text-base font-bold text-slate-900">{item.name}</h2>
                  <p className="mt-1 text-xs text-slate-500">
                    {FORMAT_LABELS[uiLang][item.format]}
                    <span className="mx-1.5" aria-hidden="true">·</span>
                    {TONE_LABELS[uiLang][item.tone]}
                    <span className="mx-1.5" aria-hidden="true">·</span>
                    {LANGUAGE_LABELS[uiLang][item.language]}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onDeleteCollection(item.id)}
                  aria-label={uiLang === 'bn' ? 'মুছে ফেলুন' : 'Delete collection'}
                  className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>

              <p className="mt-3 line-clamp-2 text-sm text-slate-600">{item.prompt}</p>

              <p className="mt-3 text-xs leading-relaxed text-blue-700/90">
                {item.hashtags.slice(0, 10).join(' ')}
              </p>

              <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/70 pt-4">
                <span className="font-mono text-xs tabular-nums text-slate-500">
                  #{item.hashtags.length} · Studio {item.studioTags.length}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void handleCopy(item)}
                    className="glass-btn-secondary inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl px-3 text-xs font-semibold text-slate-800"
                  >
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{uiLang === 'bn' ? 'কপি' : 'Copy'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onLoadCollection(item)}
                    className="glass-btn-primary inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl px-3.5 text-xs font-semibold"
                  >
                    <span className="relative z-10">
                      {uiLang === 'bn' ? 'ওয়ার্কবেঞ্চে লোড' : 'Load into workbench'}
                    </span>
                    <ArrowUpRight className="relative z-10 h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
