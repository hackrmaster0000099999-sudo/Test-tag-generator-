import type { TagLanguage, VideoFormat, VideoTone } from '../types';

export interface PromptAnalysis {
  charCount: number;
  wordCount: number;
  detectedScript: 'bn' | 'en' | 'mixed' | 'empty';
  suggestedFormat: VideoFormat | null;
  suggestedTone: VideoTone | null;
  suggestedLanguage: TagLanguage | null;
}

export function analyzePrompt(input: string): PromptAnalysis {
  const trimmed = input.trim();
  if (!trimmed) {
    return {
      charCount: 0,
      wordCount: 0,
      detectedScript: 'empty',
      suggestedFormat: null,
      suggestedTone: null,
      suggestedLanguage: null,
    };
  }

  const hasBengali = /[\u0980-\u09FF]/.test(trimmed);
  const hasLatin = /[A-Za-z]/.test(trimmed);
  const detectedScript = hasBengali && hasLatin ? 'mixed' : hasBengali ? 'bn' : hasLatin ? 'en' : 'empty';
  const wordCount = trimmed.split(/\s+/).filter(Boolean).length;

  const lower = trimmed.toLowerCase();
  let suggestedFormat: VideoFormat | null = null;
  if (/(shorts|reel|vertical|৬০ সেকেন্ড|৩০ সেকেন্ড|60 sec|30 sec)/i.test(lower)) {
    suggestedFormat = 'shorts';
  } else if (/(podcast|livestream|live stream|q&a|লাইভ|পডকাস্ট|আড্ডা)/i.test(lower)) {
    suggestedFormat = 'live';
  }

  let suggestedTone: VideoTone | null = null;
  if (/(emotional|heartbreak|sad|miss|কষ্ট|ভালোবাসা|আবেগ|স্মৃতি|মন খারাপ)/i.test(lower)) {
    suggestedTone = 'emotional';
  } else if (/(tutorial|guide|how to|learn|tips|শিখুন|টিউটোরিয়াল|নিয়ম|কীভাবে|কিভাবে)/i.test(lower)) {
    suggestedTone = 'educational';
  } else if (/(funny|comedy|vlog|challenge|মজার|হাসির|ভ্লগ|চ্যালেঞ্জ)/i.test(lower)) {
    suggestedTone = 'entertaining';
  } else if (/(review|news|business|career|tech|রিভিউ|ক্যারিয়ার|ব্যবসা|প্রযুক্তি)/i.test(lower)) {
    suggestedTone = 'professional';
  }

  const suggestedLanguage: TagLanguage | null =
    detectedScript === 'bn' ? 'bn' : detectedScript === 'en' ? 'en' : detectedScript === 'mixed' ? 'mixed' : null;

  return {
    charCount: input.length,
    wordCount,
    detectedScript,
    suggestedFormat,
    suggestedTone,
    suggestedLanguage,
  };
}
