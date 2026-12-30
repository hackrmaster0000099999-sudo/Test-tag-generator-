import { useMemo, useState } from 'react';
import { ArrowLeft, BookOpen, Copy, Search } from 'lucide-react';
import type { BlogCategory, UiLang } from '../types';
import { BLOG_ARTICLES, BLOG_CATEGORIES } from '../data/blogData';
import { GlassIcon } from './GlassIcon';

interface BlogViewProps {
  uiLang: UiLang;
  selectedSlug: string | null;
  onSelectSlug: (slug: string | null) => void;
  onNotify: (message: string) => void;
}

export function BlogView({ uiLang, selectedSlug, onSelectSlug, onNotify }: BlogViewProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<BlogCategory>('all');

  const activeArticle = useMemo(
    () => (selectedSlug ? BLOG_ARTICLES.find((a) => a.slug === selectedSlug) ?? null : null),
    [selectedSlug],
  );

  const filteredArticles = useMemo(() => {
    const q = query.trim().toLowerCase();
    return BLOG_ARTICLES.filter((article) => {
      if (category !== 'all' && article.category !== category) return false;
      if (!q) return true;
      return (
        article.title.bn.toLowerCase().includes(q) ||
        article.title.en.toLowerCase().includes(q) ||
        article.excerpt.bn.toLowerCase().includes(q) ||
        article.excerpt.en.toLowerCase().includes(q)
      );
    });
  }, [query, category]);

  if (activeArticle) {
    const catLabel =
      BLOG_CATEGORIES.find((c) => c.id === activeArticle.category)?.label[uiLang] ??
      activeArticle.category;
    const related = BLOG_ARTICLES.filter((a) => a.slug !== activeArticle.slug).slice(0, 2);

    const copyShareLink = async () => {
      const url = `${window.location.origin}${window.location.pathname}#blog/${activeArticle.slug}`;
      try {
        await navigator.clipboard.writeText(url);
        onNotify(uiLang === 'bn' ? 'আর্টিকেল লিংক কপি হয়েছে।' : 'Copied article link.');
      } catch {
        onNotify(uiLang === 'bn' ? 'লিংক কপি করা যায়নি।' : 'Copy failed.');
      }
    };

    return (
      <div className="mx-auto max-w-3xl space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onSelectSlug(null)}
            className="glass-btn-secondary inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl px-4 text-sm font-semibold text-slate-800"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>{uiLang === 'bn' ? 'সব আর্টিকেলে ফিরুন' : 'Back to all articles'}</span>
          </button>

          <button
            type="button"
            onClick={() => void copyShareLink()}
            className="glass-btn-secondary inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl px-4 text-sm font-semibold text-slate-800"
          >
            <Copy className="h-3.5 w-3.5 text-blue-600" aria-hidden="true" />
            <span>{uiLang === 'bn' ? 'লিংক কপি' : 'Copy link'}</span>
          </button>
        </div>

        <article className="glass-surface-strong overflow-hidden rounded-3xl">
          {activeArticle.image ? (
            <div className="aspect-[4/3] w-full max-h-[380px] overflow-hidden bg-gradient-to-br from-sky-50 via-white to-indigo-50">
              <img
                src={activeArticle.image}
                alt={activeArticle.title[uiLang]}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </div>
          ) : (
            <div className="flex h-48 w-full items-center justify-center bg-gradient-to-br from-sky-50 via-white to-indigo-50">
              <GlassIcon icon={BookOpen} tint="sapphire" size="xl" />
            </div>
          )}

          <div className="space-y-6 p-6 sm:p-8">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span>{catLabel}</span>
              <span aria-hidden="true">·</span>
              <span>{activeArticle.publishedDate[uiLang]}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                {uiLang === 'bn'
                  ? `${activeArticle.readTimeMinutes} মিনিট পড়া`
                  : `${activeArticle.readTimeMinutes} min read`}
              </span>
            </div>

            <h1 className="headline-balance font-display text-2xl font-bold leading-tight tracking-tight text-slate-900 sm:text-3xl">
              {activeArticle.title[uiLang]}
            </h1>

            <p className="text-base leading-relaxed text-slate-600">
              {activeArticle.excerpt[uiLang]}
            </p>

            <div className="space-y-6 border-t border-slate-200/70 pt-6">
              {activeArticle.sections.map((section, idx) => (
                <section key={idx} className="space-y-3">
                  <h2 className="text-xl font-semibold text-slate-900">
                    {section.heading[uiLang]}
                  </h2>
                  {section.paragraphs.map((p, pIdx) => (
                    <p key={pIdx} className="text-sm leading-relaxed text-slate-700 sm:text-base">
                      {p[uiLang]}
                    </p>
                  ))}
                  {section.bullets && (
                    <ul className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-slate-700 sm:text-base">
                      {section.bullets.map((b, bIdx) => (
                        <li key={bIdx}>{b[uiLang]}</li>
                      ))}
                    </ul>
                  )}
                </section>
              ))}
            </div>
          </div>
        </article>

        {/* Related Articles */}
        <section className="space-y-4">
          <h2 className="text-lg font-bold text-slate-900">
            {uiLang === 'bn' ? 'আরও পড়ুন' : 'Related guides'}
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {related.map((item) => (
              <button
                key={item.slug}
                type="button"
                onClick={() => onSelectSlug(item.slug)}
                className="glass-surface glass-surface-interactive cursor-pointer rounded-2xl p-5 text-left"
              >
                <p className="text-xs text-slate-500">{item.publishedDate[uiLang]}</p>
                <h3 className="mt-1.5 text-base font-semibold text-slate-900">
                  {item.title[uiLang]}
                </h3>
                <p className="mt-1.5 line-clamp-2 text-sm text-slate-600">{item.excerpt[uiLang]}</p>
              </button>
            ))}
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div className="space-y-1.5">
        <h1 className="headline-balance font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          {uiLang === 'bn' ? 'ব্লগ ও ক্রিয়েটর গাইড' : 'Blog & creator guides'}
        </h1>
        <p className="text-sm text-slate-600 sm:text-base">
          {uiLang === 'bn'
            ? 'YouTube হ্যাশট্যাগ, Studio ট্যাগ, Shorts ও দ্বিভাষিক কনটেন্ট সাজানোর সহজ গাইড।'
            : 'Clear guides on YouTube hashtags, Studio tags, Shorts, and bilingual tagging.'}
        </p>
      </div>

      {/* Search + Category Track */}
      <div className="glass-surface flex flex-col gap-3 rounded-2xl p-3 lg:flex-row lg:items-center">
        <div className="glass-input-well flex flex-1 items-center gap-2.5 rounded-xl px-3.5 py-2.5">
          <Search className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              uiLang === 'bn' ? 'আর্টিকেল খুঁজুন...' : 'Search guides...'
            }
            className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
          />
        </div>

        <div className="glass-track inline-flex items-center gap-1 overflow-x-auto rounded-xl p-1">
          {BLOG_CATEGORIES.map((cat) => {
            const active = category === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategory(cat.id)}
                className={`shrink-0 cursor-pointer whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  active ? 'glass-tab-active' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {cat.label[uiLang]}
              </button>
            );
          })}
        </div>
      </div>

      {/* Articles Grid */}
      {filteredArticles.length === 0 ? (
        <div className="glass-surface rounded-3xl p-12 text-center text-sm text-slate-600">
          {uiLang === 'bn'
            ? 'এই খোঁজের সাথে কোনো আর্টিকেল মেলেনি।'
            : 'No articles matched your search.'}
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredArticles.map((article) => {
            const catLabel =
              BLOG_CATEGORIES.find((c) => c.id === article.category)?.label[uiLang] ??
              article.category;
            return (
              <button
                key={article.slug}
                type="button"
                onClick={() => onSelectSlug(article.slug)}
                className="glass-surface glass-surface-interactive group flex cursor-pointer flex-col overflow-hidden rounded-3xl text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
              >
                <div className="flex aspect-[4/3] w-full items-center justify-center overflow-hidden bg-gradient-to-br from-sky-50 via-white to-indigo-50">
                  {article.image ? (
                    <img
                      src={article.image}
                      alt={article.title[uiLang]}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <GlassIcon icon={BookOpen} tint="sapphire" size="xl" />
                  )}
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span>{catLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span>{article.publishedDate[uiLang]}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      {uiLang === 'bn'
                        ? `${article.readTimeMinutes} মিনিট`
                        : `${article.readTimeMinutes} min`}
                    </span>
                  </div>
                  <h2 className="mt-2 text-base font-semibold leading-snug text-slate-900 group-hover:text-blue-700">
                    {article.title[uiLang]}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {article.excerpt[uiLang]}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
