import type { TagLanguage, UiLang, VideoFormat, VideoTone } from '../types';

export const HERO_IMAGE_PATH = '/src/assets/images/blog_youtube_seo_glass_1798664328664.jpg';
export const SUPPORT_EMAIL = 'support@diciply.app';

export const NAV_LABELS: Record<UiLang, { home: string; generator: string; saved: string; blog: string; contact: string }> = {
  bn: {
    home: 'হোম',
    generator: 'জেনারেটর',
    saved: 'সেভড',
    blog: 'ব্লগ',
    contact: 'যোগাযোগ',
  },
  en: {
    home: 'Home',
    generator: 'Generator',
    saved: 'Saved',
    blog: 'Blog',
    contact: 'Contact',
  },
};

export const FORMAT_LABELS: Record<UiLang, Record<VideoFormat, string>> = {
  bn: {
    video: 'YouTube ভিডিও',
    shorts: 'YouTube Shorts',
    live: 'পডকাস্ট / লাইভ',
  },
  en: {
    video: 'YouTube Video',
    shorts: 'YouTube Shorts',
    live: 'Podcast / Live',
  },
};

export const TONE_LABELS: Record<UiLang, Record<VideoTone, string>> = {
  bn: {
    natural: 'স্বাভাবিক',
    emotional: 'আবেগপ্রবণ',
    educational: 'শিক্ষামূলক',
    entertaining: 'বিনোদনমূলক',
    professional: 'পেশাদার',
    trending: 'সমসাময়িক',
  },
  en: {
    natural: 'Natural',
    emotional: 'Emotional',
    educational: 'Educational',
    entertaining: 'Entertaining',
    professional: 'Professional',
    trending: 'Current Trend',
  },
};

export const LANGUAGE_LABELS: Record<UiLang, Record<TagLanguage, string>> = {
  bn: {
    bn: 'বাংলা',
    en: 'English',
    mixed: 'বাংলা + EN',
    banglish: 'Banglish',
  },
  en: {
    bn: 'Bengali',
    en: 'English',
    mixed: 'Bengali + EN',
    banglish: 'Banglish',
  },
};

export const GROUP_LABELS: Record<UiLang, { core: string; mood: string; discovery: string; longTail: string }> = {
  bn: {
    core: 'মূল বিষয়',
    mood: 'অনুভূতি ও ভাব',
    discovery: 'দর্শক খোঁজ',
    longTail: 'বিস্তারিত ট্যাগ',
  },
  en: {
    core: 'Core Topic',
    mood: 'Mood & Vibe',
    discovery: 'Discovery',
    longTail: 'Long-Tail',
  },
};

export const FAQ_ITEMS: Array<{ q: Record<UiLang, string>; a: Record<UiLang, string> }> = [
  {
    q: {
      bn: 'ভিডিওর টাইটেল ছাড়াও কি সাধারণ ভাষায় গল্প লিখে ট্যাগ বানানো যাবে?',
      en: 'Can I describe my video naturally instead of typing an exact title?',
    },
    a: {
      bn: 'হ্যাঁ। আপনি ভিডিওর গল্প, আবেগ, দর্শকের ধরন বা ছোট একটা নোট লিখলেই Diciply সেই ভাব বুঝে মানানসই #Hashtags ও Studio Tags তৈরি করে দেয়।',
      en: 'Yes. You can write a short note about the story, emotion, vibe, or target audience, and Diciply matches focused #Hashtags and Studio Tags to that intent.',
    },
  },
  {
    q: {
      bn: 'ডেসক্রিপশনের #Hashtags আর YouTube Studio ট্যাগের পার্থক্য কী?',
      en: 'What is the difference between description #Hashtags and Studio Tags?',
    },
    a: {
      bn: '#Hashtags ভিডিওর ডেসক্রিপশনে ব্যবহার করা হয় এবং এগুলোতে # চিহ্ন থাকে (সাধারণত ৩–১৫টি যথেষ্ট)। অন্যদিকে Studio Tags হলো কমা দিয়ে আলাদা করা সার্চ ফ্রেজ, যেগুলোর মোট সীমা ৫০০ অক্ষর এবং এতে # চিহ্ন লাগে না।',
      en: '#Hashtags go in your video description with a leading # (3 to 15 focused hashtags is ideal). Studio Tags are comma-separated search phrases pasted into YouTube Studio without #, staying within the 500-character limit.',
    },
  },
  {
    q: {
      bn: 'বাংলা ট্যাগগুলোর বানান ও কার-চিহ্ন (া, ি, ে) কি ঠিক থাকে?',
      en: 'Are Bengali vowel signs and spelling preserved properly?',
    },
    a: {
      bn: 'সম্পূর্ণভাবে। আমাদের ট্যাগ ফরম্যাটার বাংলা ইউনিকোড চিহ্নগুলো অক্ষত রাখে, ফলে কপি বা এক্সপোর্ট করার সময় কোনো বাংলা হ্যাশট্যাগ ভেঙে যায় না।',
      en: 'Yes. Our normalizer preserves all Bengali Unicode combining marks so every vowel sign and conjunct remains intact when copying or downloading.',
    },
  },
  {
    q: {
      bn: 'আমার সেভ করা ট্যাগ কালেকশনগুলো কোথায় জমা থাকে?',
      en: 'Where are my saved tag collections stored?',
    },
    a: {
      bn: 'সব সেভড কালেকশন ও ভাষার পছন্দ কেবল আপনার ব্রাউজারের localStorage-এ সংরক্ষিত থাকে। এর জন্য কোনো অ্যাকাউন্ট বা লগইন প্রয়োজন হয় না।',
      en: 'Every saved set and language preference is stored privately inside your browser’s localStorage. No account or login is required.',
    },
  },
  {
    q: {
      bn: 'YouTube Shorts এবং সাধারণ ভিডিওর জন্য কি আলাদা ট্যাগ তৈরি হয়?',
      en: 'Does it tailor tags differently for YouTube Shorts and regular videos?',
    },
    a: {
      bn: 'হ্যাঁ। ফরম্যাট সিলেক্টর থেকে YouTube ভিডিও, Shorts অথবা পডকাস্ট/লাইভ বেছে নিলে সেই ফরম্যাট অনুযায়ী প্রাসঙ্গিক ও পরিষ্কার ট্যাগ সাজানো হয়।',
      en: 'Yes. Selecting YouTube Video, Shorts, or Podcast / Live tunes the phrasing and focus of the generated hashtags and Studio search phrases for that format.',
    },
  },
  {
    q: {
      bn: 'এই ট্যাগগুলো ব্যবহার করলে কি ভিউ নিশ্চিত হয়?',
      en: 'Do these tags guarantee more YouTube views?',
    },
    a: {
      bn: 'না, কোনো ট্যাগ একাই ভিউ নিশ্চিত করতে পারে না। তবে পরিষ্কার ও প্রাসঙ্গিক ট্যাগ, ভালো টাইটেল, থাম্বনেইল এবং দর্শক ধরে রাখার মতো কনটেন্ট একসাথে কাজ করলে ভিডিও সঠিক দর্শকের কাছে পৌঁছানো সহজ হয়।',
      en: 'No metadata tool can guarantee views. Clean, accurate tags work alongside your title, thumbnail, and watch quality to help viewers find the right videos.',
    },
  },
];

export const EXAMPLE_PROMPTS: Record<UiLang, string[]> = {
  bn: [
    'বৃষ্টির সন্ধ্যায় পুরনো বন্ধুর কথা মনে পড়ে — একটি শান্ত বাংলা শর্ট ফিল্ম',
    'নতুন ইউটিউবারদের জন্য মোবাইল দিয়ে পরিষ্কার ভিডিও এডিটিং গাইড',
    'ঢাকার রাস্তায় রাতের স্ট্রিট ফুড ভ্লগ, সহজ আর আনন্দময় পরিবেশ',
  ],
  en: [
    'Quiet late-night coffee routine and journaling vlog for calm focus',
    'Beginner smartphone video editing workflow for new YouTube creators',
    'Street food night walk in Dhaka with honest tasting notes',
  ],
};

export const FOOTER_COPY: Record<
  UiLang,
  {
    tagline: string;
    tool: string;
    resources: string;
    legal: string;
    privacyNote: string;
    copyright: string;
    links: {
      home: string;
      generator: string;
      saved: string;
      blog: string;
      about: string;
      contact: string;
      privacy: string;
      terms: string;
      cookies: string;
      disclaimer: string;
      dmca: string;
    };
  }
> = {
  bn: {
    tagline: 'সহজ ভাষায় লেখা ভিডিওর ভাব থেকে পরিষ্কার #Hashtags, ৫০০ অক্ষরের Studio Tags ও ডেসক্রিপশন ব্লক তৈরি করুন।',
    tool: 'টুল',
    resources: 'রিসোর্স',
    legal: 'লিগাল',
    privacyNote: 'আপনার সেভ করা ট্যাগ সেট কেবল আপনার ব্রাউজারেই ব্যক্তিগতভাবে জমা থাকে।',
    copyright: '© ২০২৬ Diciply। সর্বস্বত্ব সংরক্ষিত।',
    links: {
      home: 'হোম',
      generator: 'জেনারেটর',
      saved: 'সেভড',
      blog: 'ব্লগ',
      about: 'আমাদের সম্পর্কে',
      contact: 'যোগাযোগ',
      privacy: 'প্রাইভেসি পলিসি',
      terms: 'টার্মস অব সার্ভিস',
      cookies: 'কুকি পলিসি',
      disclaimer: 'ডিসক্লেইমার',
      dmca: 'DMCA ও কপিরাইট',
    },
  },
  en: {
    tagline: 'Turn natural video ideas and titles into clean #Hashtags, 500-char Studio Tags, and ready-to-paste description blocks.',
    tool: 'Tool',
    resources: 'Resources',
    legal: 'Legal',
    privacyNote: 'Your saved tag collections stay privately inside your browser storage.',
    copyright: '© 2026 Diciply. All rights reserved.',
    links: {
      home: 'Home',
      generator: 'Generator',
      saved: 'Saved',
      blog: 'Blog',
      about: 'About',
      contact: 'Contact',
      privacy: 'Privacy Policy',
      terms: 'Terms of Service',
      cookies: 'Cookie Policy',
      disclaimer: 'Disclaimer',
      dmca: 'DMCA & Copyright',
    },
  },
};
