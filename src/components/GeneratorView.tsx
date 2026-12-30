import { useMemo, useRef, useState, type FormEvent } from 'react';
import {
  Bookmark,
  Check,
  Copy,
  Download,
  FileText,
  Hash,
  Loader2,
  Plus,
  Search,
  Sparkles,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import type {
  GeneratedTagResult,
  GeneratorDraft,
  SavedCollection,
  TagLanguage,
  UiLang,
  VideoFormat,
  VideoTone,
} from '../types';
import {
  EXAMPLE_PROMPTS,
  FORMAT_LABELS,
  GROUP_LABELS,
  LANGUAGE_LABELS,
  TONE_LABELS,
} from '../data/translations';
import { analyzePrompt } from '../utils/promptAnalyzer';
import {
  RECOMMENDED_HASHTAG_LIMIT,
  STUDIO_CHAR_LIMIT,
  buildCsvExport,
  buildDescriptionBlock,
  buildTxtExport,
  countStudioChars,
  dedupeCaseInsensitive,
  downloadTextFile,
  formatNumberForLang,
  normalizeHashtag,
  normalizeStudioTag,
  parseManualInput,
  toCamelCaseHashtag,
} from '../utils/tagTools';
import { GlassIcon } from './GlassIcon';
import { FaqAccordion } from './FaqAccordion';

interface GeneratorViewProps {
  uiLang: UiLang;
  draft: GeneratorDraft;
  onDraftChange: (next: GeneratorDraft) => void;
  onSaveCollection: (collection: SavedCollection) => void;
  onNotify: (message: string) => void;
}

type WorkbenchTab = 'hashtags' | 'studio' | 'description';

export function GeneratorView({
  uiLang,
  draft,
  onDraftChange,
  onSaveCollection,
  onNotify,
}: GeneratorViewProps) {
  const [activeTab, setActiveTab] = useState<WorkbenchTab>('hashtags');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [selectedHashtags, setSelectedHashtags] = useState<Set<string>>(new Set());
  const [selectedStudio, setSelectedStudio] = useState<Set<string>>(new Set());
  const [manualInput, setManualInput] = useState('');
  const [camelCase, setCamelCase] = useState(false);
  const [saveModalOpen, setSaveModalOpen] = useState(false);
  const [collectionName, setCollectionName] = useState('');
  const abortRef = useRef<AbortController | null>(null);

  const analysis = useMemo(() => analyzePrompt(draft.prompt), [draft.prompt]);
  const studioCharCount = useMemo(() => countStudioChars(draft.studioTags), [draft.studioTags]);
  const studioPct = Math.min(100, Math.round((studioCharCount / STUDIO_CHAR_LIMIT) * 100));
  const descriptionText = useMemo(
    () =>
      buildDescriptionBlock(
        draft.prompt,
        draft.intentSummary,
        draft.titleSuggestions,
        draft.hashtags,
      ),
    [draft.prompt, draft.intentSummary, draft.titleSuggestions, draft.hashtags],
  );

  const studioBarColor =
    studioCharCount > STUDIO_CHAR_LIMIT
      ? 'bg-red-500'
      : studioCharCount > 430
        ? 'bg-amber-500'
        : 'bg-blue-600';

  const currentSelectedCount =
    activeTab === 'hashtags'
      ? selectedHashtags.size
      : activeTab === 'studio'
        ? selectedStudio.size
        : 0;

  const hasTags = draft.hashtags.length > 0 || draft.studioTags.length > 0;

  const updateDraft = (patch: Partial<GeneratorDraft>) => {
    onDraftChange({ ...draft, ...patch });
  };

  const handleGenerate = async (e?: FormEvent) => {
    if (e) e.preventDefault();
    const cleanedPrompt = draft.prompt.trim();
    if (cleanedPrompt.length < 3) {
      setErrorMsg(
        uiLang === 'bn'
          ? 'কমপক্ষে ৩টি অক্ষরে ভিডিওর টাইটেল বা সংক্ষিপ্ত বর্ণনা লিখুন।'
          : 'Please enter at least 3 characters describing your video.',
      );
      return;
    }

    if (abortRef.current) abortRef.current.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    const timeoutId = window.setTimeout(() => controller.abort(), 20_000);

    setErrorMsg(null);
    setIsLoading(true);
    setSelectedHashtags(new Set());
    setSelectedStudio(new Set());

    try {
      const response = await fetch('/api/generate-tags', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          prompt: cleanedPrompt,
          format: draft.format,
          tone: draft.tone,
          language: draft.language,
          count: draft.count,
        }),
      });

      const body = (await response.json().catch(() => ({}))) as {
        data?: GeneratedTagResult;
        error?: string;
        messageBn?: string;
      };

      if (!response.ok || !body.data) {
        const fallbackMsg =
          uiLang === 'bn'
            ? body.messageBn || 'এই মুহূর্তে ট্যাগ তৈরি করা যায়নি। আবার চেষ্টা করুন।'
            : response.status === 504
              ? 'The request took too long. Please try again.'
              : response.status === 429
                ? 'Too many requests right now. Please wait a moment and retry.'
                : response.status === 503
                  ? 'Tag generation is temporarily unavailable. Please try again later.'
                  : 'Could not generate tags right now. Please try again.';
        setErrorMsg(fallbackMsg);
        return;
      }

      const result = body.data;
      onDraftChange({
        ...draft,
        hashtags: result.hashtags,
        studioTags: result.studioTags,
        groups: result.groups,
        intentSummary: result.intentSummary,
        titleSuggestions: result.titleSuggestions,
      });
      setCamelCase(false);
      onNotify(
        uiLang === 'bn'
          ? `${formatNumberForLang(result.hashtags.length, uiLang)}টি হ্যাশট্যাগ ও ${formatNumberForLang(result.studioTags.length, uiLang)}টি Studio ট্যাগ তৈরি হয়েছে।`
          : `Generated ${result.hashtags.length} hashtags and ${result.studioTags.length} Studio tags.`,
      );
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') {
        setErrorMsg(
          uiLang === 'bn'
            ? 'অনুরোধটি সময়মতো সম্পন্ন হয়নি। আবার চেষ্টা করুন।'
            : 'Request timed out. Please try again.',
        );
      } else {
        setErrorMsg(
          uiLang === 'bn'
            ? 'নেটওয়ার্ক সমস্যার কারণে ট্যাগ আনা যায়নি। আবার চেষ্টা করুন।'
            : 'Network error while generating tags. Please try again.',
        );
      }
    } finally {
      window.clearTimeout(timeoutId);
      setIsLoading(false);
    }
  };

  const copyText = async (text: string, labelBn: string, labelEn: string) => {
    if (!text.trim()) return;
    try {
      await navigator.clipboard.writeText(text);
      onNotify(uiLang === 'bn' ? labelBn : labelEn);
    } catch {
      onNotify(uiLang === 'bn' ? 'কপি করা যায়নি।' : 'Copy failed.');
    }
  };

  const handleCopyAll = () => {
    if (activeTab === 'hashtags') {
      void copyText(
        draft.hashtags.join(' '),
        'সব #Hashtags কপি হয়েছে।',
        'Copied all #Hashtags.',
      );
    } else if (activeTab === 'studio') {
      void copyText(
        draft.studioTags.join(', '),
        'সব Studio Tags কপি হয়েছে।',
        'Copied all Studio Tags.',
      );
    } else {
      void copyText(descriptionText, 'ডেসক্রিপশন ব্লক কপি হয়েছে।', 'Copied description block.');
    }
  };

  const handleCopySelected = () => {
    if (activeTab === 'hashtags') {
      const items = draft.hashtags.filter((t) => selectedHashtags.has(t));
      void copyText(
        items.join(' '),
        `${formatNumberForLang(items.length, uiLang)}টি বাছাইকৃত ট্যাগ কপি হয়েছে।`,
        `Copied ${items.length} selected hashtags.`,
      );
    } else if (activeTab === 'studio') {
      const items = draft.studioTags.filter((t) => selectedStudio.has(t));
      void copyText(
        items.join(', '),
        `${formatNumberForLang(items.length, uiLang)}টি বাছাইকৃত Studio ট্যাগ কপি হয়েছে।`,
        `Copied ${items.length} selected Studio tags.`,
      );
    }
  };

  const toggleSelect = (tag: string, kind: 'hashtags' | 'studio') => {
    if (kind === 'hashtags') {
      setSelectedHashtags((prev) => {
        const next = new Set(prev);
        if (next.has(tag)) next.delete(tag);
        else next.add(tag);
        return next;
      });
    } else {
      setSelectedStudio((prev) => {
        const next = new Set(prev);
        if (next.has(tag)) next.delete(tag);
        else next.add(tag);
        return next;
      });
    }
  };

  const removeTag = (tag: string, kind: 'hashtags' | 'studio') => {
    if (kind === 'hashtags') {
      updateDraft({ hashtags: draft.hashtags.filter((t) => t !== tag) });
      setSelectedHashtags((prev) => {
        const next = new Set(prev);
        next.delete(tag);
        return next;
      });
    } else {
      updateDraft({ studioTags: draft.studioTags.filter((t) => t !== tag) });
      setSelectedStudio((prev) => {
        const next = new Set(prev);
        next.delete(tag);
        return next;
      });
    }
  };

  const handleAddManual = (e: FormEvent) => {
    e.preventDefault();
    const tokens = parseManualInput(manualInput);
    if (tokens.length === 0) return;

    const newHashtags = tokens.map(normalizeHashtag).filter(Boolean);
    const newStudio = tokens.map(normalizeStudioTag).filter(Boolean);

    updateDraft({
      hashtags: dedupeCaseInsensitive([...draft.hashtags, ...newHashtags]),
      studioTags: dedupeCaseInsensitive([...draft.studioTags, ...newStudio]),
    });
    setManualInput('');
    onNotify(uiLang === 'bn' ? 'নতুন ট্যাগ যোগ হয়েছে।' : 'Added custom tags.');
  };

  const handleToggleCase = () => {
    const nextCamel = !camelCase;
    setCamelCase(nextCamel);
    const transformed = draft.hashtags.map((tag) =>
      nextCamel ? toCamelCaseHashtag(tag) : tag.toLowerCase(),
    );
    updateDraft({ hashtags: transformed });
    setSelectedHashtags(new Set());
  };

  const handleDedupe = () => {
    const cleanHash = dedupeCaseInsensitive(draft.hashtags);
    const cleanStudio = dedupeCaseInsensitive(draft.studioTags);
    updateDraft({ hashtags: cleanHash, studioTags: cleanStudio });
    setSelectedHashtags(new Set());
    setSelectedStudio(new Set());
    onNotify(uiLang === 'bn' ? 'ডুপ্লিকেট ট্যাগ সরানো হয়েছে।' : 'Removed duplicate tags.');
  };

  const handleClearAll = () => {
    updateDraft({
      hashtags: [],
      studioTags: [],
      groups: { core: [], mood: [], discovery: [], longTail: [] },
      intentSummary: '',
      titleSuggestions: [],
    });
    setSelectedHashtags(new Set());
    setSelectedStudio(new Set());
    onNotify(uiLang === 'bn' ? 'সব ট্যাগ পরিষ্কার করা হয়েছে।' : 'Cleared workbench.');
  };

  const openSaveModal = () => {
    const fallbackName = draft.prompt.trim().replace(/\s+/g, ' ').slice(0, 42);
    setCollectionName(fallbackName || (uiLang === 'bn' ? 'আমার ট্যাগ সেট' : 'My Tag Set'));
    setSaveModalOpen(true);
  };

  const handleConfirmSave = (e: FormEvent) => {
    e.preventDefault();
    const trimmedName = collectionName.trim();
    if (!trimmedName) return;
    const now = new Date().toISOString();
    const item: SavedCollection = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      name: trimmedName,
      prompt: draft.prompt.trim(),
      format: draft.format,
      tone: draft.tone,
      language: draft.language,
      hashtags: draft.hashtags,
      studioTags: draft.studioTags,
      createdAt: now,
      updatedAt: now,
    };
    onSaveCollection(item);
    setSaveModalOpen(false);
    onNotify(uiLang === 'bn' ? 'কালেকশনটি ব্রাউজারে সেভ হয়েছে।' : 'Saved collection to your browser.');
  };

  const checklistItems =
    uiLang === 'bn'
      ? [
          'ডেসক্রিপশনে ৩–১৫টি প্রাসঙ্গিক #Hashtag ব্যবহার করুন।',
          'YouTube Studio ট্যাগে # চিহ্ন দেবেন না, কমা দিয়ে আলাদা রাখুন।',
          'মোট Studio ট্যাগ সবসময় ৫০০ অক্ষরের নিচে রাখুন।',
          'ভিডিওর কথার ভাষা ও দর্শকের সার্চের ভাষার সাথে মিল রাখুন।',
          'বিষয়ের বাইরের অপ্রাসঙ্গিক ট্রেন্ডিং ট্যাগ এড়িয়ে চলুন।',
          'ধারাবাহিক সিরিজের জন্য ভালো ট্যাগ সেটটি Saved-এ রেখে দিন।',
        ]
      : [
          'Use 3 to 15 focused #Hashtags in your video description.',
          'Leave # symbols out of YouTube Studio comma-separated tags.',
          'Keep your combined Studio Tags comfortably under 500 characters.',
          'Match tag phrasing to your spoken language and audience habits.',
          'Skip unrelated trending tags that dilute topic clarity.',
          'Save strong series sets locally to reuse on upcoming episodes.',
        ];

  const howToSteps =
    uiLang === 'bn'
      ? [
          { num: '01', title: 'টাইটেল বা গল্প লিখুন', desc: 'ছোট করে লিখে দিন ভিডিওটি কী নিয়ে এবং দর্শক কী অনুভব করবেন।' },
          { num: '02', title: 'ফরম্যাট, ভাব ও ভাষা বাছুন', desc: 'ভিডিও, Shorts বা লাইভ এবং বাংলা, ইংরেজি বা Banglish ঠিক করুন।' },
          { num: '03', title: 'ট্যাগ জেনারেট ও পরিমার্জন', desc: 'অপ্রয়োজনীয় ট্যাগ বাদ দিন, নিজের ট্যাগ যোগ করুন ও সীমা মিলিয়ে নিন।' },
          { num: '04', title: 'কপি করে YouTube-এ দিন', desc: 'এক ক্লিকে কপি করুন, TXT/CSV ডাউনলোড করুন অথবা Saved-এ রেখে দিন।' },
        ]
      : [
          { num: '01', title: 'Enter title or story', desc: 'Share your title or explain the topic, mood, and audience in plain words.' },
          { num: '02', title: 'Choose format & language', desc: 'Match Video, Shorts, or Live with the right tone and tag language.' },
          { num: '03', title: 'Generate & fine-tune', desc: 'Select favorites, remove extras, add custom terms, and check the 500-char meter.' },
          { num: '04', title: 'Copy to YouTube & save', desc: 'Paste cleanly into YouTube Studio, export TXT/CSV, or save for reuse.' },
        ];

  const groupKeys: Array<keyof GeneratorDraft['groups']> = ['core', 'mood', 'discovery', 'longTail'];

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Minimal Workspace Heading */}
      <div className="space-y-1.5">
        <h1 className="headline-balance font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Diciply Video tag generator
        </h1>
        <p className="text-sm text-slate-600 sm:text-base">
          {uiLang === 'bn'
            ? 'ভিডিওর টাইটেল বা সহজ বর্ণনা লিখুন—আমরা #Hashtags, Studio Tags ও ডেসক্রিপশন সাজিয়ে দেব।'
            : 'Describe your video naturally to get focused #Hashtags, 500-char Studio Tags, and a clean description block.'}
        </p>
      </div>

      {/* Streamlined Glossy Composer */}
      <form
        onSubmit={handleGenerate}
        className="glass-surface-strong space-y-4 rounded-3xl p-4 sm:p-5"
      >
        <div className="glass-input-well relative rounded-2xl p-3.5 sm:p-4">
          <div className="flex items-start gap-3">
            <GlassIcon icon={Search} tint="sapphire" size="md" className="mt-0.5" />
            <textarea
              rows={3}
              maxLength={1500}
              value={draft.prompt}
              onChange={(e) => {
                setErrorMsg(null);
                updateDraft({ prompt: e.target.value });
              }}
              placeholder={
                uiLang === 'bn'
                  ? 'ভিডিওর টাইটেল অথবা সহজ ভাষায় বর্ণনা লিখুন (যেমন: বৃষ্টির সন্ধ্যায় শান্ত কফি ভ্লগ, যারা নিরিবিলি পরিবেশ ভালোবাসে)...'
                  : 'Write your video title or describe the story, emotion, and target audience...'
              }
              className="w-full resize-none bg-transparent text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:outline-none sm:text-base"
            />
            {draft.prompt && (
              <button
                type="button"
                onClick={() => updateDraft({ prompt: '' })}
                aria-label={uiLang === 'bn' ? 'লেখা মুছুন' : 'Clear text'}
                className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-200/60 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
          <div className="mt-2 flex items-center justify-between border-t border-slate-200/60 pt-2 text-xs text-slate-500">
            <span className="truncate">
              {analysis.wordCount > 0
                ? uiLang === 'bn'
                  ? `${formatNumberForLang(analysis.wordCount, uiLang)}টি শব্দ · ${
                      analysis.detectedScript === 'bn'
                        ? 'বাংলা'
                        : analysis.detectedScript === 'en'
                          ? 'English'
                          : 'দ্বিভাষিক'
                    }`
                  : `${analysis.wordCount} words · ${
                      analysis.detectedScript === 'bn'
                        ? 'Bengali'
                        : analysis.detectedScript === 'en'
                          ? 'English'
                          : 'Mixed'
                    }`
                : uiLang === 'bn'
                  ? 'টাইটেল বা সাধারণ বর্ণনা যেকোনোটি লিখুন'
                  : 'Enter a title or a natural description'}
            </span>
            <span className="shrink-0 font-mono tabular-nums text-slate-500">
              {draft.prompt.length}/1500
            </span>
          </div>
        </div>

        {/* Single Control Bar Row */}
        <div className="flex flex-wrap items-center gap-2.5">
          <select
            aria-label={uiLang === 'bn' ? 'ভিডিও ফরম্যাট' : 'Video format'}
            value={draft.format}
            onChange={(e) => updateDraft({ format: e.target.value as VideoFormat })}
            className="glass-input-well h-10 cursor-pointer rounded-xl px-3 text-xs font-medium text-slate-800 sm:text-sm"
          >
            {(Object.keys(FORMAT_LABELS[uiLang]) as VideoFormat[]).map((key) => (
              <option key={key} value={key}>
                {FORMAT_LABELS[uiLang][key]}
              </option>
            ))}
          </select>

          <select
            aria-label={uiLang === 'bn' ? 'ভিডিওর ভাব' : 'Video tone'}
            value={draft.tone}
            onChange={(e) => updateDraft({ tone: e.target.value as VideoTone })}
            className="glass-input-well h-10 cursor-pointer rounded-xl px-3 text-xs font-medium text-slate-800 sm:text-sm"
          >
            {(Object.keys(TONE_LABELS[uiLang]) as VideoTone[]).map((key) => (
              <option key={key} value={key}>
                {TONE_LABELS[uiLang][key]}
              </option>
            ))}
          </select>

          <select
            aria-label={uiLang === 'bn' ? 'ট্যাগের ভাষা' : 'Tag language'}
            value={draft.language}
            onChange={(e) => updateDraft({ language: e.target.value as TagLanguage })}
            className="glass-input-well h-10 cursor-pointer rounded-xl px-3 text-xs font-medium text-slate-800 sm:text-sm"
          >
            {(Object.keys(LANGUAGE_LABELS[uiLang]) as TagLanguage[]).map((key) => (
              <option key={key} value={key}>
                {LANGUAGE_LABELS[uiLang][key]}
              </option>
            ))}
          </select>

          <select
            aria-label={uiLang === 'bn' ? 'ট্যাগের সংখ্যা' : 'Tag count'}
            value={draft.count}
            onChange={(e) => updateDraft({ count: Number(e.target.value) })}
            className="glass-input-well h-10 cursor-pointer rounded-xl px-3 font-mono text-xs font-medium tabular-nums text-slate-800 sm:text-sm"
          >
            <option value={15}>15</option>
            <option value={25}>25</option>
            <option value={35}>35</option>
          </select>

          <button
            type="submit"
            disabled={isLoading}
            className="glass-btn-primary ml-auto inline-flex h-10 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-xl px-5 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-75 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            {isLoading ? (
              <Loader2 className="relative z-10 h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Hash className="relative z-10 h-4 w-4" aria-hidden="true" />
            )}
            <span className="relative z-10">
              {isLoading
                ? uiLang === 'bn'
                  ? 'তৈরি হচ্ছে...'
                  : 'Generating...'
                : uiLang === 'bn'
                  ? 'ট্যাগ জেনারেট করুন'
                  : 'Generate Tags'}
            </span>
          </button>
        </div>

        {/* Example quick prompts */}
        {!draft.prompt && (
          <div className="flex flex-wrap items-center gap-2 pt-0.5 text-xs text-slate-500">
            <span>{uiLang === 'bn' ? 'উদাহরণ:' : 'Try:'}</span>
            {EXAMPLE_PROMPTS[uiLang].map((sample) => (
              <button
                key={sample}
                type="button"
                onClick={() => updateDraft({ prompt: sample })}
                className="cursor-pointer rounded-lg border border-slate-200/80 bg-white/60 px-2.5 py-1 text-left text-xs text-slate-700 transition-colors hover:border-blue-300 hover:bg-white hover:text-blue-700"
              >
                {sample.length > 42 ? `${sample.slice(0, 42)}…` : sample}
              </button>
            ))}
          </div>
        )}

        {errorMsg && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50/90 px-4 py-3 text-sm text-red-700"
          >
            {errorMsg}
          </div>
        )}
      </form>

      {/* Tag Workbench */}
      <section aria-label={uiLang === 'bn' ? 'ট্যাগ ওয়ার্কবেঞ্চ' : 'Tag workbench'} className="glass-surface space-y-5 rounded-3xl p-4 sm:p-6">
        {/* Top toolbar: Tabs + Actions */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="glass-track inline-flex w-full items-center gap-1 rounded-2xl p-1 sm:w-auto">
            {(
              [
                {
                  id: 'hashtags' as const,
                  label: uiLang === 'bn' ? '#Hashtags' : '#Hashtags',
                  count: draft.hashtags.length,
                },
                {
                  id: 'studio' as const,
                  label: 'Studio Tags',
                  count: draft.studioTags.length,
                },
                {
                  id: 'description' as const,
                  label: uiLang === 'bn' ? 'ডেসক্রিপশন' : 'Description',
                  count: null,
                },
              ]
            ).map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex-1 cursor-pointer whitespace-nowrap rounded-xl px-3 py-2 text-xs font-semibold transition-colors sm:flex-none sm:px-3.5 ${
                    active ? 'glass-tab-active' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <span>{tab.label}</span>
                  {tab.count !== null && (
                    <span className="ml-1.5 font-mono tabular-nums opacity-70">
                      {tab.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {currentSelectedCount > 0 && (
              <button
                type="button"
                onClick={handleCopySelected}
                className="glass-btn-secondary inline-flex h-9 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl px-3 text-xs font-semibold text-blue-700"
              >
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="tabular-nums">
                  {uiLang === 'bn'
                    ? `নির্বাচিত কপি (${formatNumberForLang(currentSelectedCount, uiLang)})`
                    : `Copy selected (${currentSelectedCount})`}
                </span>
              </button>
            )}
            <button
              type="button"
              disabled={!hasTags}
              onClick={handleCopyAll}
              className="glass-btn-secondary inline-flex h-9 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl px-3 text-xs font-semibold text-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{uiLang === 'bn' ? 'সব কপি' : 'Copy all'}</span>
            </button>
            <button
              type="button"
              disabled={!hasTags}
              onClick={openSaveModal}
              className="glass-btn-secondary inline-flex h-9 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl px-3 text-xs font-semibold text-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Bookmark className="h-3.5 w-3.5 text-blue-600" aria-hidden="true" />
              <span>{uiLang === 'bn' ? 'সেভ' : 'Save'}</span>
            </button>
          </div>
        </div>

        {/* Studio Character Limit Progress Bar */}
        {hasTags && (
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
              <span className="font-medium">
                {uiLang === 'bn' ? 'YouTube Studio ট্যাগের সীমা' : 'YouTube Studio tag limit'}
              </span>
              <div className="flex items-center gap-3 font-mono tabular-nums">
                <span
                  className={
                    studioCharCount > STUDIO_CHAR_LIMIT
                      ? 'font-semibold text-red-600'
                      : studioCharCount > 430
                        ? 'font-semibold text-amber-600'
                        : 'text-slate-700'
                  }
                >
                  {studioCharCount}/{STUDIO_CHAR_LIMIT}
                </span>
                <span aria-hidden="true" className="text-slate-300">
                  ·
                </span>
                <span className="text-slate-600">
                  #{draft.hashtags.length}/{RECOMMENDED_HASHTAG_LIMIT}{' '}
                  {uiLang === 'bn' ? 'প্রস্তাবিত' : 'guide'}
                </span>
              </div>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200/80">
              <div
                className={`h-full rounded-full transition-all duration-200 ${studioBarColor}`}
                style={{ width: `${studioPct}%` }}
              />
            </div>
          </div>
        )}

        {/* Quiet intent summary */}
        {draft.intentSummary && (
          <p className="text-sm text-slate-600">{draft.intentSummary}</p>
        )}

        {/* Tab Body */}
        {!hasTags ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300/80 bg-white/40 px-6 py-12 text-center">
            <GlassIcon icon={Hash} tint="crystal" size="xl" />
            <p className="mt-4 text-sm font-semibold text-slate-800 sm:text-base">
              {uiLang === 'bn'
                ? 'উপরে ভিডিওর টাইটেল বা বর্ণনা লিখে জেনারেট করুন'
                : 'Enter a video title or description above to generate tags'}
            </p>
            <p className="mt-1 max-w-md text-xs text-slate-500 sm:text-sm">
              {uiLang === 'bn'
                ? 'ফলাফল এলে প্রতিটি ট্যাগ ক্লিক করে বাছাই করতে, সরাতে, কপি করতে বা সেভ করতে পারবেন।'
                : 'Once generated, click any tag to select, remove extras, export TXT/CSV, or save locally.'}
            </p>
          </div>
        ) : activeTab === 'hashtags' ? (
          <div className="space-y-6">
            <div className="flex flex-wrap gap-2">
              {draft.hashtags.map((tag) => {
                const selected = selectedHashtags.has(tag);
                return (
                  <div
                    key={tag}
                    className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-sm font-medium ${
                      selected ? 'glass-tag-tile-selected' : 'glass-tag-tile text-slate-800'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => toggleSelect(tag, 'hashtags')}
                      className="cursor-pointer whitespace-nowrap text-left"
                    >
                      {tag}
                    </button>
                    <button
                      type="button"
                      onClick={() => removeTag(tag, 'hashtags')}
                      aria-label={`Remove ${tag}`}
                      className="inline-flex h-5 w-5 cursor-pointer items-center justify-center rounded-md text-slate-400 hover:bg-slate-200/70 hover:text-slate-700"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Quiet Title Suggestions */}
            {draft.titleSuggestions.length > 0 && (
              <div className="border-t border-slate-200/70 pt-5">
                <h3 className="text-sm font-semibold text-slate-900">
                  {uiLang === 'bn' ? 'টাইটেল প্রস্তাবনা' : 'Clean title ideas'}
                </h3>
                <ol className="mt-3 space-y-2">
                  {draft.titleSuggestions.map((title, idx) => (
                    <li
                      key={`${title}-${idx}`}
                      className="flex items-start justify-between gap-3 rounded-xl bg-white/55 px-3.5 py-2.5 text-sm text-slate-800"
                    >
                      <div className="flex items-start gap-2.5">
                        <span className="font-mono text-xs font-semibold tabular-nums text-blue-600 pt-0.5">
                          0{idx + 1}
                        </span>
                        <span>{title}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          void copyText(title, 'টাইটেল কপি হয়েছে।', 'Copied title idea.')
                        }
                        aria-label={uiLang === 'bn' ? 'টাইটেল কপি করুন' : 'Copy title'}
                        className="shrink-0 cursor-pointer rounded-lg p-1 text-slate-400 hover:bg-white hover:text-blue-600"
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </button>
                    </li>
                  ))}
                </ol>
              </div>
            )}

            {/* 4-column Tag Groups */}
            <div className="grid gap-4 border-t border-slate-200/70 pt-5 sm:grid-cols-2 lg:grid-cols-4">
              {groupKeys.map((key) => {
                const items = draft.groups[key];
                if (!items || items.length === 0) return null;
                return (
                  <div key={key} className="space-y-1.5">
                    <h4 className="text-xs font-semibold text-slate-700">
                      {GROUP_LABELS[uiLang][key]}
                    </h4>
                    <p className="text-xs leading-relaxed text-slate-600">{items.join(' ')}</p>
                  </div>
                );
              })}
            </div>
          </div>
        ) : activeTab === 'studio' ? (
          <div className="flex flex-wrap gap-2">
            {draft.studioTags.map((tag) => {
              const selected = selectedStudio.has(tag);
              return (
                <div
                  key={tag}
                  className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-sm font-medium ${
                    selected ? 'glass-tag-tile-selected' : 'glass-tag-tile text-slate-800'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => toggleSelect(tag, 'studio')}
                    className="cursor-pointer whitespace-nowrap text-left"
                  >
                    {tag}
                  </button>
                  <button
                    type="button"
                    onClick={() => removeTag(tag, 'studio')}
                    aria-label={`Remove ${tag}`}
                    className="inline-flex h-5 w-5 cursor-pointer items-center justify-center rounded-md text-slate-400 hover:bg-slate-200/70 hover:text-slate-700"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="space-y-3">
            <pre className="whitespace-pre-wrap rounded-2xl border border-slate-200/80 bg-white/65 p-4 font-sans text-sm leading-relaxed text-slate-800">
              {descriptionText}
            </pre>
          </div>
        )}

        {/* Inline Manual Tag Adder */}
        <form onSubmit={handleAddManual} className="flex flex-col gap-2 border-t border-slate-200/70 pt-4 sm:flex-row">
          <input
            type="text"
            value={manualInput}
            onChange={(e) => setManualInput(e.target.value)}
            placeholder={
              uiLang === 'bn'
                ? 'নিজের ট্যাগ যোগ করুন (কমা দিয়ে একাধিক লেখা যাবে)...'
                : 'Add custom tags (separate multiple with commas)...'
            }
            className="glass-input-well h-10 flex-1 rounded-xl px-3.5 text-sm text-slate-900 placeholder:text-slate-400"
          />
          <button
            type="submit"
            className="glass-btn-secondary inline-flex h-10 shrink-0 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-4 text-xs font-semibold text-slate-800"
          >
            <Plus className="h-3.5 w-3.5 text-blue-600" aria-hidden="true" />
            <span>{uiLang === 'bn' ? 'যোগ করুন' : 'Add'}</span>
          </button>
        </form>

        {/* Subtle Utility Footer */}
        {hasTags && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/70 pt-4 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleToggleCase}
                className="cursor-pointer rounded-lg px-2.5 py-1.5 font-medium text-slate-600 transition-colors hover:bg-white/80 hover:text-slate-900"
              >
                {camelCase ? 'lowercase' : 'CamelCase'}
              </button>
              <button
                type="button"
                onClick={handleDedupe}
                className="cursor-pointer rounded-lg px-2.5 py-1.5 font-medium text-slate-600 transition-colors hover:bg-white/80 hover:text-slate-900"
              >
                {uiLang === 'bn' ? 'ডুপ্লিকেট সরান' : 'Remove duplicates'}
              </button>
              <button
                type="button"
                onClick={handleClearAll}
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1.5 font-medium text-red-600 transition-colors hover:bg-red-50/80"
              >
                <Trash2 className="h-3 w-3" aria-hidden="true" />
                <span>{uiLang === 'bn' ? 'সব মুছুন' : 'Clear all'}</span>
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  downloadTextFile(
                    'diciply-tags.txt',
                    buildTxtExport(draft.hashtags, draft.studioTags, descriptionText),
                  );
                  onNotify(uiLang === 'bn' ? 'TXT ফাইল ডাউনলোড হচ্ছে।' : 'Downloaded TXT file.');
                }}
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1.5 font-medium text-slate-700 transition-colors hover:bg-white/80 hover:text-blue-700"
              >
                <Download className="h-3 w-3" aria-hidden="true" />
                <span>TXT</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  downloadTextFile(
                    'diciply-tags.csv',
                    buildCsvExport(draft.hashtags, draft.studioTags),
                    'text/csv;charset=utf-8',
                  );
                  onNotify(uiLang === 'bn' ? 'CSV ফাইল ডাউনলোড হচ্ছে।' : 'Downloaded CSV file.');
                }}
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1.5 font-medium text-slate-700 transition-colors hover:bg-white/80 hover:text-blue-700"
              >
                <Download className="h-3 w-3" aria-hidden="true" />
                <span>CSV</span>
              </button>
            </div>
          </div>
        )}
      </section>

      {/* What You Get (3 cards) */}
      <section className="space-y-5 pt-4">
        <h2 className="headline-balance font-display text-2xl font-bold tracking-tight text-slate-900">
          {uiLang === 'bn' ? 'প্রতিবার যা যা পাবেন' : 'What you get in every run'}
        </h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="glass-surface rounded-2xl p-5">
            <GlassIcon icon={Hash} tint="sapphire" size="md" />
            <h3 className="mt-3 text-base font-semibold text-slate-900">
              {uiLang === 'bn' ? 'পরিমিত #Hashtags' : 'Focused #Hashtags'}
            </h3>
            <p className="mt-1.5 text-sm text-slate-600">
              {uiLang === 'bn'
                ? 'ভিডিওর ডেসক্রিপশনের জন্য সরাসরি কপি করার উপযোগী পরিষ্কার হ্যাশট্যাগ।'
                : 'Clean, properly formatted hashtags grouped by topic, mood, and discovery.'}
            </p>
          </div>
          <div className="glass-surface rounded-2xl p-5">
            <GlassIcon icon={Tag} tint="indigo" size="md" />
            <h3 className="mt-3 text-base font-semibold text-slate-900">
              {uiLang === 'bn' ? '৫০০ অক্ষরের Studio Tags' : 'Studio Tags under 500 chars'}
            </h3>
            <p className="mt-1.5 text-sm text-slate-600">
              {uiLang === 'bn'
                ? '# চিহ্ন ছাড়াই কমা দিয়ে আলাদা করা সার্চ ফ্রেজ, লাইভ অক্ষর কাউন্টারসহ।'
                : 'Comma-ready search phrases without # and tracked live against the 500-char limit.'}
            </p>
          </div>
          <div className="glass-surface rounded-2xl p-5">
            <GlassIcon icon={FileText} tint="emerald" size="md" />
            <h3 className="mt-3 text-base font-semibold text-slate-900">
              {uiLang === 'bn' ? 'ডেসক্রিপশন ও টাইটেল আইডিয়া' : 'Description & title ideas'}
            </h3>
            <p className="mt-1.5 text-sm text-slate-600">
              {uiLang === 'bn'
                ? 'ক্লিকবেইট ছাড়াই ২–৩টি স্বাভাবিক টাইটেল প্রস্তাবনা এবং প্রস্তুত ডেসক্রিপশন ব্লক।'
                : 'Two to three clean title ideas plus a ready-to-paste description summary block.'}
            </p>
          </div>
        </div>
      </section>

      {/* 4-Step How-To Guide (2x2 grid) */}
      <section className="space-y-5 pt-2">
        <h2 className="headline-balance font-display text-2xl font-bold tracking-tight text-slate-900">
          {uiLang === 'bn' ? 'ব্যবহারের সংক্ষিপ্ত নিয়ম' : 'How to get better tags'}
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {howToSteps.map((step) => (
            <div key={step.num} className="glass-surface rounded-2xl p-5">
              <span className="font-mono text-lg font-semibold tabular-nums text-blue-600">
                {step.num}
              </span>
              <h3 className="mt-2 text-base font-semibold text-slate-900">{step.title}</h3>
              <p className="mt-1 text-sm text-slate-600">{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Quick Checklist (6 emerald checkmarks) */}
      <section className="glass-surface space-y-4 rounded-3xl p-6">
        <div className="flex items-center gap-3">
          <GlassIcon icon={Sparkles} tint="emerald" size="md" />
          <h2 className="font-display text-lg font-bold text-slate-900 sm:text-xl">
            {uiLang === 'bn' ? 'আপলোডের আগের দ্রুত চেকলিস্ট' : 'Quick pre-upload checklist'}
          </h2>
        </div>
        <ul className="grid gap-3 sm:grid-cols-2">
          {checklistItems.map((line) => (
            <li key={line} className="flex items-start gap-2.5 text-sm text-slate-700">
              <span
                className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700"
                aria-hidden="true"
              >
                <Check className="h-3 w-3" strokeWidth={2.6} />
              </span>
              <span>{line}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* FAQ Accordion */}
      <div className="pt-2">
        <FaqAccordion uiLang={uiLang} />
      </div>

      {/* Save Collection Modal */}
      {saveModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="save-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/30 p-4 backdrop-blur-sm"
        >
          <form
            onSubmit={handleConfirmSave}
            className="glass-surface-strong w-full max-w-md space-y-4 rounded-3xl p-6"
          >
            <div className="flex items-center justify-between gap-4">
              <h2 id="save-modal-title" className="text-lg font-bold text-slate-900">
                {uiLang === 'bn' ? 'ট্যাগ কালেকশন সেভ করুন' : 'Save tag collection'}
              </h2>
              <button
                type="button"
                onClick={() => setSaveModalOpen(false)}
                aria-label={uiLang === 'bn' ? 'বন্ধ করুন' : 'Close'}
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-500 hover:bg-white/70 hover:text-slate-900"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-1.5">
              <label htmlFor="collection-name" className="text-sm font-medium text-slate-700">
                {uiLang === 'bn' ? 'কালেকশনের নাম' : 'Collection name'}
              </label>
              <input
                id="collection-name"
                type="text"
                autoFocus
                required
                maxLength={80}
                value={collectionName}
                onChange={(e) => setCollectionName(e.target.value)}
                className="glass-input-well h-11 w-full rounded-xl px-3.5 text-sm text-slate-900"
              />
            </div>
            <p className="text-xs text-slate-500">
              {uiLang === 'bn'
                ? 'এই সেটটি কেবল আপনার ব্রাউজারের localStorage-এ সংরক্ষিত হবে।'
                : 'Stored privately in your browser’s localStorage.'}
            </p>
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setSaveModalOpen(false)}
                className="glass-btn-secondary h-10 cursor-pointer rounded-xl px-4 text-sm font-semibold text-slate-700"
              >
                {uiLang === 'bn' ? 'বাতিল' : 'Cancel'}
              </button>
              <button
                type="submit"
                className="glass-btn-primary h-10 cursor-pointer rounded-xl px-5 text-sm font-semibold"
              >
                <span className="relative z-10">{uiLang === 'bn' ? 'সেভ করুন' : 'Save Set'}</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
