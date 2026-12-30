import type { LegalDocument } from '../types';
import { SUPPORT_EMAIL } from './translations';

export const LEGAL_DOCUMENTS: LegalDocument[] = [
  {
    route: 'about',
    title: { bn: 'Diciply সম্পর্কে', en: 'About Diciply' },
    subtitle: {
      bn: 'ক্রিয়েটরদের জন্য সহজ, পরিচ্ছন্ন ও দ্বিভাষিক YouTube ট্যাগ ওয়ার্কবেঞ্চ।',
      en: 'A calm, bilingual YouTube tag workbench designed for everyday creators.',
    },
    updatedAt: { bn: 'হালনাগাদ: মার্চ ২০২৬', en: 'Updated: March 2026' },
    sections: [
      {
        id: 'mission',
        heading: { bn: 'আমাদের লক্ষ্য', en: 'Our purpose' },
        paragraphs: [
          {
            bn: 'ভিডিও বানানোর পর টাইটেল, ডেসক্রিপশন, হ্যাশট্যাগ ও Studio ট্যাগ সাজানো অনেক সময় ক্লান্তিকর হয়ে ওঠে। Diciply তৈরি করা হয়েছে যেন ক্রিয়েটররা স্বাভাবিক ভাষায় ভিডিওর ভাব লিখেই দ্রুত পরিষ্কার ও প্রাসঙ্গিক ট্যাগ পেতে পারেন।',
            en: 'Writing metadata after editing a video often feels repetitive. Diciply helps creators turn a natural description or title into focused hashtags and ready-to-use Studio tags in seconds.',
          },
        ],
      },
      {
        id: 'workflow',
        heading: { bn: 'যা যা করতে পারবেন', en: 'What you can do' },
        paragraphs: [
          {
            bn: 'কোনো লগইন বা জটিল সেটআপ ছাড়াই সরাসরি কাজ শুরু করা যায়।',
            en: 'Start immediately without accounts or complicated setup.',
          },
        ],
        bullets: [
          { bn: 'বাংলা, ইংরেজি, মিশ্র ও Banglish ভাষায় প্রাসঙ্গিক #Hashtags তৈরি।', en: 'Create focused #Hashtags in Bengali, English, mixed, or Banglish.' },
          { bn: '৫০০ অক্ষরের সীমার মধ্যে কমা-ফ্রেন্ডলি YouTube Studio Tags।', en: 'Keep Studio Tags neatly counted under the 500-character limit.' },
          { bn: 'ব্রাউজারের localStorage-এ পছন্দের ট্যাগ সেট সংরক্ষণ ও CSV/TXT ডাউনলোড।', en: 'Save favorite tag collections locally and export TXT or CSV files.' },
        ],
      },
    ],
  },
  {
    route: 'privacy',
    title: { bn: 'প্রাইভেসি পলিসি', en: 'Privacy Policy' },
    subtitle: {
      bn: 'আপনার লেখা বর্ণনা ও সেভ করা ট্যাগ কীভাবে ব্যবহার ও সংরক্ষণ করা হয়।',
      en: 'How your video prompts, saved sets, and browser preferences are handled.',
    },
    updatedAt: { bn: 'হালনাগাদ: মার্চ ২০২৬', en: 'Updated: March 2026' },
    sections: [
      {
        id: 'local-storage',
        heading: { bn: 'ব্রাউজারে লোকাল স্টোরেজ', en: 'Browser local storage only' },
        paragraphs: [
          {
            bn: 'Diciply-এ কোনো ইউজার অ্যাকাউন্ট বা সেন্ট্রাল ডেটাবেজ নেই। আপনার সেভ করা ট্যাগ কালেকশন এবং পছন্দের ভাষা কেবল আপনার নিজস্ব ব্রাউজারের localStorage-এ জমা থাকে।',
            en: 'Diciply does not require user accounts or maintain a user database. Saved tag collections and your chosen interface language stay strictly inside your browser’s localStorage.',
          },
        ],
      },
      {
        id: 'prompts',
        heading: { bn: 'প্রম্পট ও ট্যাগ জেনারেশন', en: 'Prompt processing' },
        paragraphs: [
          {
            bn: 'আপনি যখন ট্যাগ জেনারেট করতে ক্লিক করেন, তখন কেবল সেই মুহূর্তের ভিডিও বর্ণনা ও সিলেক্ট করা অপশনগুলো নিরাপদ সার্ভার রুট দিয়ে প্রক্রিয়াজাত করা হয়। আমাদের পক্ষ থেকে আপনার প্রম্পট দীর্ঘমেয়াদে সংরক্ষণ করা হয় না।',
            en: 'When you generate tags, only your current prompt and selected options are sent to our server endpoint to produce your results without retaining your prompt history.',
          },
        ],
      },
      {
        id: 'contact',
        heading: { bn: 'যোগাযোগ', en: 'Questions' },
        paragraphs: [
          {
            bn: `প্রাইভেসি সম্পর্কিত কোনো প্রশ্ন থাকলে ইমেইল করুন: ${SUPPORT_EMAIL}`,
            en: `For any privacy-related questions, reach out at ${SUPPORT_EMAIL}.`,
          },
        ],
      },
    ],
  },
  {
    route: 'terms',
    title: { bn: 'টার্মস অব সার্ভিস', en: 'Terms of Service' },
    subtitle: {
      bn: 'Diciply ব্যবহারের সাধারণ নিয়ম ও দায়িত্ব।',
      en: 'Simple terms governing your use of the Diciply web app.',
    },
    updatedAt: { bn: 'হালনাগাদ: মার্চ ২০২৬', en: 'Updated: March 2026' },
    sections: [
      {
        id: 'acceptance',
        heading: { bn: 'ব্যবহারের সম্মতি', en: 'Acceptable use' },
        paragraphs: [
          {
            bn: 'এই ওয়েবসাইট ব্যবহার করার অর্থ হলো আপনি প্রচলিত আইন ও YouTube-এর কমিউনিটি নীতিমালা মেনে দায়িত্বশীলভাবে ট্যাগ ব্যবহার করবেন।',
            en: 'By using Diciply, you agree to use generated metadata responsibly in accordance with applicable laws and platform community guidelines.',
          },
        ],
      },
      {
        id: 'review',
        heading: { bn: 'প্রকাশের আগে যাচাই', en: 'Creator responsibility' },
        paragraphs: [
          {
            bn: 'জেনারেট হওয়া প্রতিটি ট্যাগ ও টাইটেল প্রস্তাব ব্যবহারের আগে নিজে যাচাই করে নিন। আপনার ভিডিওর সাথে সম্পূর্ণ প্রাসঙ্গিক শব্দগুলোই চূড়ান্তভাবে ব্যবহার করুন।',
            en: 'Always review generated hashtags, Studio tags, and title suggestions before publishing to ensure they accurately reflect your video content.',
          },
        ],
      },
    ],
  },
  {
    route: 'cookies',
    title: { bn: 'কুকি ও লোকাল স্টোরেজ পলিসি', en: 'Cookie & Local Storage Policy' },
    subtitle: {
      bn: 'সাইটের পছন্দ ও সেভড ট্যাগ সংরক্ষণের তথ্য।',
      en: 'Details on local browser storage used by Diciply.',
    },
    updatedAt: { bn: 'হালনাগাদ: মার্চ ২০২৬', en: 'Updated: March 2026' },
    sections: [
      {
        id: 'keys',
        heading: { bn: 'আমরা যে স্টোরেজ ব্যবহার করি', en: 'Local storage keys we use' },
        paragraphs: [
          {
            bn: 'আপনার অভিজ্ঞতা সহজ রাখতে আমরা ব্রাউজারে মাত্র দুটি কী সংরক্ষণ করি।',
            en: 'Diciply stores only two lightweight keys in your browser:',
          },
        ],
        bullets: [
          { bn: 'diciply_ui_lang_v1 — আপনার নির্বাচিত ভাষা (বাংলা বা ইংরেজি)।', en: 'diciply_ui_lang_v1 — remembers your preferred UI language (Bengali or English).' },
          { bn: 'diciply_collections_v1 — আপনার সংরক্ষণ করা ট্যাগ কালেকশনসমূহ।', en: 'diciply_collections_v1 — stores your saved tag collections privately on your device.' },
        ],
      },
    ],
  },
  {
    route: 'disclaimer',
    title: { bn: 'ডিসক্লেইমার', en: 'Disclaimer' },
    subtitle: {
      bn: 'স্বাধীন টুল হিসেবে গুরুত্বপূর্ণ ঘোষণা।',
      en: 'Important clarifications about affiliation and video performance.',
    },
    updatedAt: { bn: 'হালনাগাদ: মার্চ ২০২৬', en: 'Updated: March 2026' },
    sections: [
      {
        id: 'affiliation',
        heading: { bn: 'YouTube বা Google-এর সাথে সম্পর্ক', en: 'No platform affiliation' },
        paragraphs: [
          {
            bn: 'Diciply একটি স্বাধীন ক্রিয়েটর টুল। এটি YouTube, Google বা তাদের কোনো সহযোগী প্রতিষ্ঠানের সাথে আনুষ্ঠানিকভাবে যুক্ত, অনুমোদিত বা স্পন্সরকৃত নয়।',
            en: 'Diciply is an independent creator utility. It is not affiliated with, endorsed by, or sponsored by YouTube, Google, or any of their subsidiaries.',
          },
        ],
      },
      {
        id: 'results',
        heading: { bn: 'ফলাফলের নিশ্চয়তা নেই', en: 'No view or ranking guarantees' },
        paragraphs: [
          {
            bn: 'কোনো ট্যাগ বা হ্যাশট্যাগ একাই ভিউ, সাবস্ক্রাইবার বা র‍্যাঙ্কিং নিশ্চিত করে না। ভিডিওর মান, থাম্বনেইল ও দর্শকের আগ্রহই মূল ভূমিকা রাখে।',
            en: 'No tag set or metadata tool guarantees views, subscribers, or rankings. Content quality, packaging, and viewer satisfaction drive long-term performance.',
          },
        ],
      },
    ],
  },
  {
    route: 'dmca',
    title: { bn: 'DMCA ও কপিরাইট পলিসি', en: 'DMCA & Copyright Policy' },
    subtitle: {
      bn: 'কপিরাইট অভিযোগ ও যোগাযোগের প্রক্রিয়া।',
      en: 'How to submit copyright inquiries or removal requests.',
    },
    updatedAt: { bn: 'হালনাগাদ: মার্চ ২০২৬', en: 'Updated: March 2026' },
    sections: [
      {
        id: 'respect',
        heading: { bn: 'মেধাস্বত্বের প্রতি সম্মান', en: 'Respect for intellectual property' },
        paragraphs: [
          {
            bn: 'Diciply সবার মেধাস্বত্বকে সম্মান করে। আমাদের সাইটের কোনো আর্টিকেল বা উপকরণে আপনার কপিরাইট লঙ্ঘনের আশঙ্কা থাকলে অনুগ্রহ করে আমাদের জানান।',
            en: 'Diciply respects the intellectual property rights of others. If you believe any content on this site infringes your copyright, please contact us with supporting details.',
          },
        ],
      },
      {
        id: 'notice',
        heading: { bn: 'নোটিশ পাঠানোর ঠিকানা', en: 'Submitting a notice' },
        paragraphs: [
          {
            bn: `সংশ্লিষ্ট URL, মালিকানার বিবরণ এবং যোগাযোগের তথ্যসহ ইমেইল করুন: ${SUPPORT_EMAIL}`,
            en: `Send the relevant URL, proof of ownership, and your contact information to ${SUPPORT_EMAIL}.`,
          },
        ],
      },
    ],
  },
];
