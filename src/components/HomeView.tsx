import { useState, type FormEvent } from 'react';
import {
  ArrowRight,
  Bookmark,
  Globe2,
  Hash,
  MessageSquareText,
  Search,
  SlidersHorizontal,
} from 'lucide-react';
import type { PageRoute, UiLang } from '../types';
import { HERO_IMAGE_PATH } from '../data/translations';
import { BLOG_ARTICLES, BLOG_CATEGORIES } from '../data/blogData';
import { GlassIcon } from './GlassIcon';
import { FaqAccordion } from './FaqAccordion';

interface HomeViewProps {
  uiLang: UiLang;
  onNavigate: (route: PageRoute, slug?: string) => void;
  onStartWithPrompt: (prompt: string) => void;
}

export function HomeView({ uiLang, onNavigate, onStartWithPrompt }: HomeViewProps) {
  const [quickPrompt, setQuickPrompt] = useState('');
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const handleQuickSubmit = (e: FormEvent) => {
    e.preventDefault();
    onStartWithPrompt(quickPrompt.trim());
  };

  const scrollToHowItWorks = () => {
    const el = document.getElementById('how-it-works');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const benefits =
    uiLang === 'bn'
      ? [
          {
            icon: MessageSquareText,
            tint: 'sapphire' as const,
            title: 'মানুষের মতো বর্ণনা বোঝে',
            desc: 'শুধু কীওয়ার্ড নয়—ভিডিওর গল্প, অনুভূতি ও দর্শকের ধরন সহজ ভাষায় লিখলেই মানানসই ট্যাগ সাজিয়ে দেয়।',
          },
          {
            icon: SlidersHorizontal,
            tint: 'indigo' as const,
            title: '৫০০ অক্ষরের Studio সীমা',
            desc: 'YouTube Studio ট্যাগের অক্ষর সংখ্যা লাইভ দেখায়, যাতে কপি-পেস্টের সময় কোনো সীমা ছাড়িয়ে না যায়।',
          },
          {
            icon: Globe2,
            tint: 'emerald' as const,
            title: 'বাংলা, ইংরেজি ও Banglish',
            desc: 'বাংলা কার-চিহ্ন অক্ষত রেখে দ্বিভাষিক #Hashtags তৈরি করুন এবং পছন্দের সেট ব্রাউজারে সেভ করে রাখুন।',
          },
        ]
      : [
          {
            icon: MessageSquareText,
            tint: 'sapphire' as const,
            title: 'Reads natural descriptions',
            desc: 'Paste an exact title or explain the story, mood, and viewer vibe in plain words to get focused tags.',
          },
          {
            icon: SlidersHorizontal,
            tint: 'indigo' as const,
            title: '500-char Studio ready',
            desc: 'Track comma-separated YouTube Studio tags live against the 500-character limit with zero guesswork.',
          },
          {
            icon: Globe2,
            tint: 'emerald' as const,
            title: 'Bengali, English & Banglish',
            desc: 'Preserves Bengali vowel marks cleanly while letting you save reusable series sets right in your browser.',
          },
        ];

  const steps =
    uiLang === 'bn'
      ? [
          {
            num: '01',
            title: 'ভিডিওর ভাব লিখুন',
            desc: 'টাইটেল অথবা ১–২ লাইনে ভিডিওর গল্প, পরিবেশ ও কার জন্য তৈরি তা লিখুন।',
          },
          {
            num: '02',
            title: 'ফরম্যাট ও ভাষা বাছুন',
            desc: 'YouTube ভিডিও, Shorts বা লাইভ এবং বাংলা, ইংরেজি, মিশ্র বা Banglish বেছে নিন।',
          },
          {
            num: '03',
            title: 'সাজান, কপি করুন ও সেভ করুন',
            desc: 'অপ্রয়োজনীয় ট্যাগ বাদ দিন, নতুন ট্যাগ যোগ করুন, এক ক্লিকে কপি করুন বা সেভ করে রাখুন।',
          },
        ]
      : [
          {
            num: '01',
            title: 'Describe your video',
            desc: 'Enter your title or a short natural note covering the story, mood, and target audience.',
          },
          {
            num: '02',
            title: 'Pick format & language',
            desc: 'Choose Video, Shorts, or Live plus Bengali, English, mixed, or Banglish phrasing.',
          },
          {
            num: '03',
            title: 'Refine, copy & save',
            desc: 'Toggle selections, add custom terms, export TXT/CSV, or save collections for your next episode.',
          },
        ];

  const featuredPosts = BLOG_ARTICLES.slice(0, 3);

  return (
    <div className="mx-auto max-w-6xl space-y-16 sm:space-y-20">
      {/* 2-Column Balanced Glass Hero */}
      <section className="grid items-stretch gap-8 lg:grid-cols-12 lg:gap-10">
        <div className="flex flex-col justify-center space-y-6 lg:col-span-7">
          <h1 className="headline-balance font-display text-[clamp(2.15rem,4.2vw,3.55rem)] font-bold leading-[1.12] tracking-tight text-slate-900">
            {uiLang === 'bn'
              ? 'Diciply Video tag generator — সঠিক #tag, সহজ ভাষায়'
              : 'Diciply Video tag generator — cleaner tags from natural words'}
          </h1>
          <p className="max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
            {uiLang === 'bn'
              ? 'ভিডিওর টাইটেল বা সাধারণ ভাষায় ছোট বর্ণনা লিখুন। মুহূর্তেই পেয়ে যান পরিচ্ছন্ন #Hashtags, ৫০০ অক্ষরের মধ্যে YouTube Studio Tags এবং ব্যবহারের জন্য প্রস্তুত ডেসক্রিপশন ব্লক।'
              : 'Turn any YouTube video title or natural description into focused #Hashtags, comma-ready Studio Tags within the 500-character limit, and a clean description block.'}
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => onNavigate('generator')}
              className="glass-btn-primary inline-flex h-12 cursor-pointer items-center gap-2 whitespace-nowrap rounded-2xl px-6 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              <span className="relative z-10">
                {uiLang === 'bn' ? 'ট্যাগ জেনারেটর খুলুন' : 'Open Generator'}
              </span>
              <ArrowRight className="relative z-10 h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={scrollToHowItWorks}
              className="glass-btn-secondary inline-flex h-12 cursor-pointer items-center whitespace-nowrap rounded-2xl px-6 text-sm font-semibold text-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              {uiLang === 'bn' ? 'কিভাবে কাজ করে' : 'How it works'}
            </button>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="glass-surface-strong flex h-full items-center justify-center overflow-hidden rounded-3xl p-3">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-gradient-to-br from-sky-50 via-white to-indigo-50">
              {!heroImgFailed ? (
                <img
                  src={HERO_IMAGE_PATH}
                  alt={
                    uiLang === 'bn'
                      ? 'Diciply ক্রিস্টাল গ্লাস হ্যাশট্যাগ ও ভিডিও প্লে প্রিজম'
                      : 'Frosted glass hashtag and play icon prism'
                  }
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgFailed(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center gap-3 p-6 text-center">
                  <GlassIcon icon={Hash} tint="sapphire" size="xl" />
                  <p className="text-sm font-medium text-slate-600">Diciply Studio</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Full-Width Quick-Start Bar */}
      <section aria-label={uiLang === 'bn' ? 'দ্রুত শুরু করুন' : 'Quick start'}>
        <form
          onSubmit={handleQuickSubmit}
          className="glass-surface-strong flex flex-col gap-3 rounded-3xl p-3 sm:flex-row sm:items-center sm:p-3.5"
        >
          <div className="glass-input-well flex flex-1 items-center gap-3 rounded-2xl px-4 py-3">
            <Search className="h-4 w-4 shrink-0 text-blue-600" aria-hidden="true" />
            <input
              type="text"
              value={quickPrompt}
              onChange={(e) => setQuickPrompt(e.target.value)}
              placeholder={
                uiLang === 'bn'
                  ? 'ভিডিওর টাইটেল বা ছোট করে ভিডিওর ভাব লিখুন...'
                  : 'Enter a video title or briefly describe your video vibe...'
              }
              className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none sm:text-base"
            />
          </div>
          <button
            type="submit"
            className="glass-btn-primary inline-flex h-12 shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-2xl px-6 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            <span className="relative z-10">
              {uiLang === 'bn' ? 'এখনই শুরু করুন' : 'Start Now'}
            </span>
            <ArrowRight className="relative z-10 h-4 w-4" aria-hidden="true" />
          </button>
        </form>
      </section>

      {/* Benefits Section */}
      <section aria-labelledby="benefits-heading" className="space-y-6">
        <div className="space-y-1.5">
          <h2
            id="benefits-heading"
            className="headline-balance font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl"
          >
            {uiLang === 'bn' ? 'ক্রিয়েটরদের কাজের জন্য তৈরি' : 'Built around real creator workflows'}
          </h2>
          <p className="max-w-2xl text-sm text-slate-600 sm:text-base">
            {uiLang === 'bn'
              ? 'অপ্রয়োজনীয় ভিড় বা জটিল সেটিংস ছাড়াই পরিষ্কার ট্যাগ ও ডেসক্রিপশন সাজানোর সহজ অভিজ্ঞতা।'
              : 'No clutter or noisy dashboards—just accurate metadata structured for YouTube upload screens.'}
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {benefits.map((item) => (
            <div key={item.title} className="glass-surface glass-surface-interactive rounded-3xl p-6">
              <GlassIcon icon={item.icon} tint={item.tint} size="lg" />
              <h3 className="mt-4 text-lg font-semibold text-slate-900">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" aria-labelledby="how-heading" className="scroll-mt-24 space-y-6">
        <div className="space-y-1.5">
          <h2
            id="how-heading"
            className="headline-balance font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl"
          >
            {uiLang === 'bn' ? 'তিনটি সহজ ধাপে কাজ সম্পন্ন' : 'Three simple steps from idea to upload'}
          </h2>
          <p className="text-sm text-slate-600 sm:text-base">
            {uiLang === 'bn'
              ? 'কোনো অ্যাকাউন্ট বা লগইন ছাড়াই সরাসরি ব্রাউজারে ব্যবহার করুন।'
              : 'Works directly in your browser with no account required.'}
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {steps.map((step) => (
            <div key={step.num} className="glass-surface rounded-3xl p-6">
              <span className="font-mono text-2xl font-semibold tabular-nums text-blue-600">
                {step.num}
              </span>
              <h3 className="mt-3 text-lg font-semibold text-slate-900">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Featured Blog Guides */}
      <section aria-labelledby="guides-heading" className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-1.5">
            <h2
              id="guides-heading"
              className="headline-balance font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl"
            >
              {uiLang === 'bn' ? 'ক্রিয়েটর গাইড ও পরামর্শ' : 'Creator guides & notes'}
            </h2>
            <p className="text-sm text-slate-600 sm:text-base">
              {uiLang === 'bn'
                ? 'YouTube হ্যাশট্যাগ, Shorts এবং দ্বিভাষিক ট্যাগ সাজানোর বাস্তব টিপস।'
                : 'Practical notes on hashtags, Shorts discovery, and multilingual tagging.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('blog')}
            className="glass-btn-secondary inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 self-start whitespace-nowrap rounded-xl px-4 text-sm font-semibold text-slate-800 sm:self-auto"
          >
            <span>{uiLang === 'bn' ? 'সব আর্টিকেল দেখুন' : 'View all articles'}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {featuredPosts.map((article) => {
            const catLabel =
              BLOG_CATEGORIES.find((c) => c.id === article.category)?.label[uiLang] ?? article.category;
            return (
              <button
                key={article.slug}
                type="button"
                onClick={() => onNavigate('blog', article.slug)}
                className="glass-surface glass-surface-interactive group flex cursor-pointer flex-col overflow-hidden rounded-3xl text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-gradient-to-br from-sky-50 via-white to-indigo-50">
                  {article.image && (
                    <img
                      src={article.image}
                      alt={article.title[uiLang]}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  )}
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span>{catLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      {uiLang === 'bn'
                        ? `${article.readTimeMinutes} মিনিট পড়া`
                        : `${article.readTimeMinutes} min read`}
                    </span>
                  </div>
                  <h3 className="mt-2 text-base font-semibold leading-snug text-slate-900 group-hover:text-blue-700">
                    {article.title[uiLang]}
                  </h3>
                  <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-600">
                    {article.excerpt[uiLang]}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* FAQ Accordion */}
      <FaqAccordion uiLang={uiLang} />

      {/* Closing CTA Banner */}
      <section className="glass-surface-strong flex flex-col gap-5 rounded-3xl p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <div className="space-y-1.5">
          <h2 className="headline-balance font-display text-xl font-bold text-slate-900 sm:text-2xl">
            {uiLang === 'bn'
              ? 'পরের ভিডিওর জন্য পরিষ্কার ট্যাগ সাজিয়ে নিন'
              : 'Ready to prepare tags for your next upload?'}
          </h2>
          <p className="text-sm text-slate-600 sm:text-base">
            {uiLang === 'bn'
              ? 'নতুন সেট তৈরি করুন অথবা আপনার সেভ করা কালেকশন থেকে আবার শুরু করুন।'
              : 'Generate a fresh set now or pick up from one of your saved collections.'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('saved')}
            className="glass-btn-secondary inline-flex h-11 cursor-pointer items-center gap-2 whitespace-nowrap rounded-xl px-5 text-sm font-semibold text-slate-800"
          >
            <Bookmark className="h-4 w-4 text-blue-600" aria-hidden="true" />
            <span>{uiLang === 'bn' ? 'সেভড সেট' : 'Saved Sets'}</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('generator')}
            className="glass-btn-primary inline-flex h-11 cursor-pointer items-center gap-2 whitespace-nowrap rounded-xl px-5 text-sm font-semibold"
          >
            <span className="relative z-10">
              {uiLang === 'bn' ? 'জেনারেটর খুলুন' : 'Open Generator'}
            </span>
            <ArrowRight className="relative z-10 h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </section>
    </div>
  );
}
