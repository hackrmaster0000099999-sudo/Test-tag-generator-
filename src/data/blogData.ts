import type { BlogArticle, BlogCategory, UiLang } from '../types';

export const BLOG_CATEGORIES: Array<{ id: BlogCategory; label: Record<UiLang, string> }> = [
  { id: 'all', label: { bn: 'সব বিষয়', en: 'All topics' } },
  { id: 'seo', label: { bn: 'YouTube SEO', en: 'YouTube SEO' } },
  { id: 'shorts', label: { bn: 'Shorts', en: 'Shorts' } },
  { id: 'multilingual', label: { bn: 'দ্বিভাষিক', en: 'Multilingual' } },
  { id: 'workflow', label: { bn: 'ওয়ার্কফ্লো', en: 'Workflow' } },
  { id: 'strategy', label: { bn: 'কৌশল', en: 'Strategy' } },
];

export const BLOG_ARTICLES: BlogArticle[] = [
  {
    slug: 'youtube-hashtag-vs-studio-tags-explained',
    category: 'seo',
    image: '/src/assets/images/blog_youtube_seo_glass_1798664328664.jpg',
    readTimeMinutes: 4,
    publishedDate: { bn: '১২ মার্চ ২০২৬', en: 'March 12, 2026' },
    title: {
      bn: 'YouTube হ্যাশট্যাগ ও Studio ট্যাগের আসল পার্থক্য',
      en: 'YouTube Hashtags vs. Studio Tags Explained Clearly',
    },
    excerpt: {
      bn: 'কোথায় # চিহ্ন বসবে, কোথায় কমা দিয়ে লিখতে হবে, আর কেন পরিমিত ৩–১৫টি হ্যাশট্যাগই বেশি কার্যকর।',
      en: 'Where to use #, where to paste comma-separated phrases, and why 3 to 15 focused hashtags outperform tag stuffing.',
    },
    sections: [
      {
        heading: { bn: 'দুটি জায়গার কাজ আলাদা', en: 'Two fields with different jobs' },
        paragraphs: [
          {
            bn: 'অনেক নতুন ক্রিয়েটর ডেসক্রিপশনের হ্যাশট্যাগ এবং YouTube Studio-র ট্যাগ বক্সে একই লেখা কপি-পেস্ট করেন। এতে কাজ সহজ মনে হলেও দুই জায়গার নিয়ম আলাদা।',
            en: 'Many creators copy the exact same text into their description and the YouTube Studio tags field. Although quick, those two inputs follow different rules and viewer behaviors.',
          },
          {
            bn: 'ডেসক্রিপশনের #Hashtags দর্শকদের সরাসরি দেখা যায় এবং ক্লিকযোগ্য থাকে। YouTube Studio Tags সাধারণত দর্শকরা দেখেন না; এগুলো মূলত সাধারণ বানানভুল, বিকল্প নাম ও লম্বা সার্চ ফ্রেজ সামলাতে সাহায্য করে।',
            en: 'Description #Hashtags are visible and clickable for viewers. Studio Tags sit behind the scenes to help clarify alternate phrasing, spelling variations, and specific topic terms.',
          },
        ],
      },
      {
        heading: { bn: 'প্রকাশের আগে দ্রুত নিয়ম', en: 'Simple rules before publishing' },
        paragraphs: [
          {
            bn: 'সংখ্যা বাড়ানোর চেয়ে প্রাসঙ্গিকতা বাড়ানো অনেক বেশি জরুরি।',
            en: 'Clarity and relevance matter far more than squeezing in maximum count.',
          },
        ],
        bullets: [
          { bn: 'ডেসক্রিপশনে ৩–১৫টি পরিষ্কার #Hashtag রাখুন।', en: 'Use 3 to 15 focused #Hashtags in your video description.' },
          { bn: 'Studio Tags বক্সে # চিহ্ন ছাড়াই কমা দিয়ে শব্দ লিখুন।', en: 'Keep Studio Tags free of # symbols and separated by commas.' },
          { bn: 'মোট Studio ট্যাগের দৈর্ঘ্য ৫০০ অক্ষরের নিচে রাখুন।', en: 'Stay strictly below the 500-character YouTube Studio limit.' },
        ],
      },
    ],
  },
  {
    slug: 'writing-natural-descriptions-for-youtube-shorts',
    category: 'shorts',
    image: '/src/assets/images/blog_shorts_viral_glass_1798664328804.jpg',
    readTimeMinutes: 3,
    publishedDate: { bn: '২৬ ফেব্রুয়ারি ২০২৬', en: 'February 26, 2026' },
    title: {
      bn: 'YouTube Shorts-এর জন্য স্বাভাবিক ভাষায় বর্ণনা ও ট্যাগ লেখা',
      en: 'Writing Natural Descriptions and Tags for YouTube Shorts',
    },
    excerpt: {
      bn: 'ছোট ভিডিওর আবেগ, মুহূর্ত ও প্রথম দুই সেকেন্ডের ভাব বুঝে কীভাবে ঝরঝরে Shorts ট্যাগ বাছাই করবেন।',
      en: 'How to match concise Shorts hashtags to the real mood and takeaway of a vertical clip without clickbait.',
    },
    sections: [
      {
        heading: { bn: 'কম শব্দে পরিষ্কার ভাব', en: 'Say the vibe in fewer words' },
        paragraphs: [
          {
            bn: 'Shorts ভিডিওতে দর্শক কয়েক সেকেন্ডেই সিদ্ধান্ত নেন। তাই টাইটেল বা বর্ণনা অতিরিক্ত ভারী না করে এক-দুই লাইনে মূল মুহূর্তটি লিখলেই ভালো ট্যাগ পাওয়া যায়।',
            en: 'Shorts viewers decide in seconds. Describing the core moment in one crisp sentence produces sharper, more accurate tags than stuffing broad buzzwords.',
          },
        ],
      },
      {
        heading: { bn: 'কোন ধরনের ট্যাগ ভালো কাজ করে', en: 'What belongs in a Shorts tag set' },
        paragraphs: [
          {
            bn: 'প্রতিটি Shorts-এ ১–২টি ফরম্যাট ট্যাগ, ২–৪টি মূল বিষয়ভিত্তিক ট্যাগ এবং ১–২টি অনুভূতি বা পরিবেশের ট্যাগ রাখা ভালো।',
            en: 'Balance 1 to 2 format tags with 2 to 4 topic tags and a couple of mood or style tags.',
          },
        ],
        bullets: [
          { bn: 'বিষয়ের সাথে সম্পর্কহীন ট্রেন্ডিং ট্যাগ এড়িয়ে চলুন।', en: 'Skip unrelated trending tags that confuse viewer expectations.' },
          { bn: 'ভিডিওর ভাষার সাথে মিলিয়ে ট্যাগের ভাষা নির্বাচন করুন।', en: 'Match the tag language to the spoken or captioned language.' },
        ],
      },
    ],
  },
  {
    slug: 'bilingual-bangla-english-youtube-tagging',
    category: 'multilingual',
    image: '/src/assets/images/blog_multilingual_tags_glass_1798664330684.jpg',
    readTimeMinutes: 5,
    publishedDate: { bn: '১৮ ফেব্রুয়ারি ২০২৬', en: 'February 18, 2026' },
    title: {
      bn: 'বাংলা, ইংরেজি ও Banglish ট্যাগ একসাথে সাজানোর সহজ কৌশল',
      en: 'Balancing Bengali, English, and Banglish Tags Naturally',
    },
    excerpt: {
      bn: 'বাংলাদেশ ও পশ্চিমবঙ্গের দর্শকরা যেভাবে সার্চ করেন, তার সাথে মিলিয়ে দ্বিভাষিক ট্যাগ ব্যবহারের বাস্তব উপায়।',
      en: 'Practical ways to combine Bengali script, English search terms, and Banglish phrases for wider reach.',
    },
    sections: [
      {
        heading: { bn: 'দর্শক যেভাবে খোঁজেন', en: 'How real audiences search' },
        paragraphs: [
          {
            bn: 'বাংলাভাষী দর্শকরা সব সময় একইভাবে সার্চ করেন না। কেউ বাংলা হরফে লেখেন, কেউ ইংরেজিতে, আবার অনেকে বাংলা শব্দ ইংরেজি অক্ষরে (Banglish) লেখেন।',
            en: 'Bengali-speaking viewers search across three habits: native Bengali script, clean English topics, and Banglish transliteration.',
          },
        ],
      },
      {
        heading: { bn: 'সুষম অনুপাত', en: 'A balanced mix' },
        paragraphs: [
          {
            bn: 'সব ট্যাগ এক ভাষায় না দিয়ে ৫০% মূল বিষয়, ৩০% ইংরেজি সার্চ ফ্রেজ এবং ২০% প্রাসঙ্গিক Banglish রাখলে সহজেই সঠিক দর্শকের কাছে পৌঁছানো যায়।',
            en: 'Keeping your strongest topic terms in the primary language while adding a thoughtful slice of English and Banglish improves discoverability without clutter.',
          },
        ],
        bullets: [
          { bn: 'বাংলা হ্যাশট্যাগের বানান ও কার-চিহ্ন সবসময় যাচাই করুন।', en: 'Double-check Bengali vowel marks after pasting tags.' },
          { bn: 'একই কথার অকারণ পুনরাবৃত্তি না করে ভিন্ন সার্চ ধরন রাখুন।', en: 'Avoid duplicating identical meanings across five spellings.' },
        ],
      },
    ],
  },
  {
    slug: 'human-intent-metadata-before-uploading',
    category: 'workflow',
    image: '/src/assets/images/blog_creator_studio_glass_1798664331016.jpg',
    readTimeMinutes: 4,
    publishedDate: { bn: '০৭ ফেব্রুয়ারি ২০২৬', en: 'February 07, 2026' },
    title: {
      bn: 'ভিডিও আপলোডের আগে ৫ মিনিটের পরিষ্কার মেটাডেটা ওয়ার্কফ্লো',
      en: 'A 5-Minute Metadata Workflow Before Every Upload',
    },
    excerpt: {
      bn: 'তাড়াহুড়া না করে টাইটেল, ডেসক্রিপশন, হ্যাশট্যাগ ও Studio ট্যাগ সাজানোর একটি শান্ত ও ধারাবাহিক অভ্যাস।',
      en: 'A calm repeatable checklist to prepare your title, summary, hashtags, and Studio tags before hitting publish.',
    },
    sections: [
      {
        heading: { bn: 'একটি নোট থেকেই শুরু', en: 'Start from one honest note' },
        paragraphs: [
          {
            bn: 'আপলোড স্ক্রিনে বসে ভাবতে সময় নষ্ট হয়। ভিডিও এডিট শেষ হলেই দুই লাইনে লিখে রাখুন ভিডিওটি কাদের জন্য এবং দেখে দর্শক কী অনুভব করবেন।',
            en: 'Writing metadata right inside the upload screen leads to rushed guesses. Jot down two sentences about who the video helps and what mood it carries right after export.',
          },
        ],
      },
      {
        heading: { bn: 'ধাপে ধাপে যাচাই', en: 'Quick pre-upload steps' },
        paragraphs: [
          {
            bn: 'নিচের তিনটি ধাপ অনুসরণ করলে প্রতিবারই পরিচ্ছন্ন মেটাডেটা তৈরি হবে।',
            en: 'Following these three light steps keeps every upload consistent.',
          },
        ],
        bullets: [
          { bn: 'প্রথম ২ লাইনে পরিষ্কার ও স্বাভাবিক টাইটেল বেছে নিন।', en: 'Pick one natural, non-clickbait title idea.' },
          { bn: 'অপ্রাসঙ্গিক ট্যাগ বাদ দিয়ে কেবল মানানসই শব্দ রাখুন।', en: 'Remove any tag you would not defend in the video itself.' },
          { bn: 'একই সিরিজের জন্য তৈরি সেটটি Saved-এ রেখে দিন।', en: 'Save strong sets in your browser for upcoming episodes.' },
        ],
      },
    ],
  },
  {
    slug: 'building-reusable-tag-sets-for-series',
    category: 'strategy',
    readTimeMinutes: 3,
    publishedDate: { bn: '২২ জানুয়ারি ২০২৬', en: 'January 22, 2026' },
    title: {
      bn: 'ধারাবাহিক ভিডিও সিরিজের জন্য রিইউজেবল ট্যাগ সেট তৈরি',
      en: 'Building Reusable Tag Sets for Ongoing Video Series',
    },
    excerpt: {
      bn: 'প্রতি পর্বে নতুন করে শুরু না করে কোর ট্যাগগুলো সেভ করে রাখুন এবং কেবল পর্বের বিষয়টুকু বদলে নিন।',
      en: 'Save your channel’s core tags once and swap only episode-specific terms to keep uploads fast and consistent.',
    },
    sections: [
      {
        heading: { bn: 'সময় বাঁচানোর সহজ উপায়', en: 'Stop rebuilding from scratch' },
        paragraphs: [
          {
            bn: 'আপনি যদি একই বিষয়ে ধারাবাহিক পর্ব বানান, তবে প্রতিটি পর্বে অন্তত ৬০% ট্যাগ একই ধরনের হয়। এগুলো সেভ করে রাখলে আপলোডের সময় অনেক কমে যায়।',
            en: 'If you publish recurring episodes on a core topic, roughly half your metadata repeats across uploads. Saving one master set removes repetitive work.',
          },
        ],
      },
      {
        heading: { bn: 'কীভাবে নাম দেবেন', en: 'Naming sets cleanly' },
        paragraphs: [
          {
            bn: 'Saved পাতায় প্রতিটি সেটের স্পষ্ট নাম দিন—যেমন “রাতের ভ্লগ বাংলা” বা “টেক রিভিউ সিরিজ”—যাতে পরে সার্চ করে সহজেই লোড করতে পারেন।',
            en: 'Give each saved collection a descriptive name such as “Night Vlog Series” or “Tech Review Base” so you can reload it into the workbench in one click.',
          },
        ],
      },
    ],
  },
];
