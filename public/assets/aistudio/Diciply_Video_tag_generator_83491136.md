# Product Requirements Document (PRD) — Diciply Video tag generator

> **Goal:** Complete, exact 1:1 specification to rebuild **Diciply Video tag generator** identically (design, layout, bilingual Bengali/English UX, features, backend API, Cloudflare Pages support, ad slots, and build setup).
> **Security Note:** This document contains **zero API keys or secrets**. Configure `GEMINI_API_KEY` exclusively as a server-side environment variable / secret (never hardcode it in source code or expose it in client UI).

---

## 1. Product Overview

- **Website / App Name:** `Diciply Video tag generator`
- **Brand Wordmark:** `Diciply` (with a 3D glossy sapphire-indigo `#` icon badge)
- **Core Purpose:** A clean, luminous light-pearl 3D glossy glassmorphic web application for YouTube creators to turn either a video title **or** a natural-language description (story, emotion, vibe, target audience) into:
  1. Focused `#Hashtags` (for YouTube descriptions)
  2. Comma-friendly `Studio Tags` (tracked live against the 500-character YouTube Studio limit)
  3. Formatted `Description` block (ready to paste)
  4. Categorized tag groups (`core`, `mood`, `discovery`, `longTail`)
  5. Short `intentSummary` + 2–3 clean, non-clickbait `titleSuggestions`
- **Default UI Language:** Bengali (`bn`), with one-click toggle to English (`en`) in the top header.
- **Persistence:** Client-side `localStorage` only (no user accounts or database required).
- **Privacy & Professionalism Rule:** Never show API keys, provider names, model names, or backend status indicators anywhere in the user-facing UI or API JSON responses.
- **Contact Email Displayed:** `support@diciply.app`
- **Copyright Notice:** `© ২০২৬ Diciply। সর্বস্বত্ব সংরক্ষিত।` / `© 2026 Diciply. All rights reserved.`

---

## 2. Tech Stack & Project Structure

### Runtime & Packages (`package.json`)
- **Type:** ESM (`"type": "module"`)
- **Scripts:**
  - `"dev": "tsx server.ts"`
  - `"build": "vite build"`
  - `"start": "node server.ts"`
  - `"preview": "vite preview"`
  - `"clean": "rm -rf dist server.js"`
  - `"lint": "tsc --noEmit"`
- **Dependencies:**
  - `@google/genai`: `^2.4.0`
  - `@tailwindcss/vite`: `^4.3.3`
  - `@vitejs/plugin-react`: `^6.1.1`
  - `dotenv`: `^17.2.3`
  - `express`: `^4.21.2`
  - `lucide-react`: `^0.546.0`
  - `react`: `^19.0.1`
  - `react-dom`: `^19.0.1`
  - `vite`: `^8.3.0`
- **Dev Dependencies:**
  - `@types/express`: `^4.17.21`
  - `@types/node`: `^22.14.0`
  - `@types/react`: `^19.3.0`
  - `@types/react-dom`: `^19.3.0`
  - `autoprefixer`: `^10.4.21`
  - `esbuild`: `^0.28.0` *(important: matches Vite 8 peer optional requirement so Cloudflare Pages `npm install` avoids `ERESOLVE`)*
  - `tailwindcss`: `^4.3.3`
  - `tsx`: `^4.21.0`
  - `typescript`: `^7.0.2`

### Environment Variables (`.env.example`)
```env
# GEMINI_API_KEY: Add your server-side API key in hosting Secrets / Environment Variables.
# Never hardcode API keys directly in source code.
GEMINI_API_KEY=

# Optional runtime URL placeholder
APP_URL="MY_APP_URL"
```

### Folder & File Map
```text
/
├── index.html                        # Title, meta/OG tags, Google Fonts, Popunder_1, SocialBar_1
├── metadata.json                     # App metadata (server-side Gemini capability)
├── .env.example                      # Empty GEMINI_API_KEY placeholder
├── package.json                      # Dependencies & scripts
├── tsconfig.json                     # ES2022, bundler resolution, react-jsx, noEmit
├── vite.config.ts                    # React + Tailwind v4 + copy src/assets to dist/src/assets
├── server.ts                         # Express server (Vite middleware in dev + POST /api/generate-tags)
├── functions/
│   └── api/
│       └── generate-tags.ts          # Zero-dependency Cloudflare Pages Function (POST /api/generate-tags)
└── src/
    ├── main.tsx                      # React root mount
    ├── App.tsx                       # Hash routing, global state, localStorage sync, layout shell
    ├── index.css                     # Tailwind v4 + luminous pearl 3D glossy glass CSS tokens
    ├── types.ts                      # Shared TypeScript types
    ├── assets/images/
    │   ├── blog_youtube_seo_glass_1798577864703.jpg       # Also used as Home Hero visual
    │   ├── blog_shorts_viral_glass_1798577864947.jpg
    │   ├── blog_multilingual_tags_glass_1798577866852.jpg
    │   └── blog_creator_studio_glass_1798577866602.jpg
    ├── utils/
    │   ├── promptAnalyzer.ts         # Live local script/word/tone/format analyzer
    │   └── tagTools.ts               # Hashtag/Studio tag normalizers (preserving Bengali matras \p{M}), CSV/TXT export, char counting
    ├── data/
    │   ├── translations.ts           # Complete BN/EN UI copy, labels, example prompts, toast text
    │   ├── blogData.ts               # 5 bilingual creator guide articles
    │   └── legalData.ts              # 6 bilingual pages: About, Privacy, Terms, Cookies, Disclaimer, DMCA
    └── components/
        ├── Header.tsx                # Sticky glass top bar (logo, 5 nav links, BN/EN toggle, mobile drawer)
        ├── Footer.tsx                # Glass footer (brand tagline, Tool / Resources / Legal columns, copyright)
        ├── GlassIcon.tsx             # Tactile 3D glass icon shell (7 tints, 4 sizes)
        ├── Toast.tsx                 # Bottom-center glass notification toast (auto-dismiss 2.6s)
        ├── FaqAccordion.tsx          # 6 bilingual FAQ items (first item expanded by default)
        ├── AdUnits.tsx               # NativeBanner_1, 300x250_1, 320x50_1, Smartlink_1
        ├── HomeView.tsx              # Default landing page
        ├── GeneratorView.tsx         # Composer + Workbench + Guide + Benefits + Checklist + FAQ
        ├── SavedView.tsx             # localStorage saved collections manager
        ├── BlogView.tsx              # Searchable/filterable blog list + full article reader
        ├── ContactView.tsx           # Validated contact form + sidebar info + 300x250 ad
        └── LegalView.tsx             # Sidebar TOC + full bilingual legal/about document reader
```

---

## 3. Visual Design System & Assets

### Aesthetic Direction
- **Theme:** Luminous cool-pearl light mode with tactile **3D glossy frosted glassmorphism** (Apple-style crisp translucency, inner top specular highlight rims, soft sapphire-tinted drop shadows).
- **No clutter, no dark neon slop, no telemetry badges, no API status pills.**

### Typography (`index.html` + `src/index.css`)
Load from Google Fonts:
- `Plus Jakarta Sans` (weights 400, 500, 600, 700) — English display & UI
- `Hind Siliguri` (weights 400, 500, 600, 700) — Bengali display & UI
- `JetBrains Mono` (weights 400, 500, 600) — numeric counters, character limits, step numbers (`tabular-nums`)

```css
@import "tailwindcss";

@theme {
  --font-sans: "Plus Jakarta Sans", "Hind Siliguri", ui-sans-serif, system-ui, sans-serif;
  --font-display: "Plus Jakarta Sans", "Hind Siliguri", ui-sans-serif, system-ui, sans-serif;
  --font-mono: "JetBrains Mono", ui-monospace, SFMono-Regular, monospace;
}
```

### Exact Color & Glass Surface Tokens (`src/index.css`)
- **Base HTML/Body:** `color-scheme: light`, `background-color: #eef3fb`, `color: #0f172a`
- **`.studio-canvas` backdrop:**
  - `radial-gradient(980px 560px at 14% 6%, rgba(196, 220, 255, 0.42), transparent 64%)`
  - `radial-gradient(860px 540px at 88% 10%, rgba(220, 214, 255, 0.34), transparent 62%)`
  - `linear-gradient(180deg, #f8fafd 0%, #f1f5fb 55%, #f6f8fc 100%)`
- **CSS Variables (`:root`):**
  - `--glass-bg: rgba(255, 255, 255, 0.62)`
  - `--glass-bg-strong: rgba(255, 255, 255, 0.78)`
  - `--glass-bg-soft: rgba(255, 255, 255, 0.44)`
  - `--glass-border: rgba(255, 255, 255, 0.85)`
  - `--glass-rim: rgba(148, 163, 184, 0.22)`
  - `--glass-shadow`: multi-layered soft navy drop shadow + white top inner rim
  - `--glass-shadow-hover`: lifted blue-tinted hover shadow
- **Reusable Utility Classes:**
  - `.glass-surface` — `backdrop-filter: blur(22px) saturate(165%)`, frosted white gradient, white border + slate outline rim
  - `.glass-surface-strong` — `backdrop-filter: blur(28px) saturate(180%)`, stronger opacity (`0.88 -> 0.64 -> 0.74`)
  - `.glass-surface-interactive` — lifts `-2px` on hover with `--glass-shadow-hover`
  - `.glass-input-well` — recessed translucent input container with subtle inner shadow and blue focus ring (`rgba(59, 130, 246, 0.14)`)
  - `.glass-btn-primary` — 3D glossy sapphire gradient (`#3b82f6 -> #2563eb -> #1d4ed8`) with white glossy upper sheen (`::before`)
  - `.glass-btn-secondary` — frosted white-pearl clear glass button
  - `.glass-track` & `.glass-tab-active` — segmented tab track with glossy raised white active tab (`#1e3a8a` text)
  - `.glass-icon-3d` — tactile rounded icon shell with top glossy curved reflection (`::after`)
  - `.glass-tag-tile` & `.glass-tag-tile-selected` — glossy individual tag chips (selected chip uses subtle sapphire tint + blue rim)
  - `.headline-balance` — `text-wrap: balance`
  - `.tabular-nums` — `font-variant-numeric: tabular-nums`
  - Full `prefers-reduced-motion: reduce` override disabling hover transitions/transforms.

### `GlassIcon` Component Specs
- **Tints (7):** `sapphire`, `crystal`, `indigo`, `emerald`, `amber`, `rose`, `slate`
- **Sizes (4):**
  - `sm`: box `h-7 w-7 rounded-lg`, icon `h-3.5 w-3.5`
  - `md`: box `h-9 w-9 rounded-xl`, icon `h-4 w-4`
  - `lg`: box `h-11 w-11 rounded-2xl`, icon `h-5 w-5`
  - `xl`: box `h-14 w-14 rounded-2xl`, icon `h-6 w-6`

### Generated Visual Assets (4 × `4:3` Bright Pearl-Glass Style)
All stored under `/src/assets/images/` (and copied to `dist/src/assets` during build by a Vite `closeBundle` plugin so `/src/assets/images/...` root-relative URLs work in production):
1. **YouTube SEO / Hero Cover:** Minimalist translucent frosted glass hashtag `#` prism overlapping a soft sapphire glass play icon on a clean cool-pearl daylight backdrop.
2. **Shorts Strategy Cover:** Translucent frosted glass vertical smartphone frame beside a floating crystal prism on luminous white-blue studio lighting.
3. **Multilingual Tags Cover:** Curved intersecting translucent frosted glass ribbons in soft sapphire, ice blue, and pearl white daylight.
4. **Creator Workflow Cover:** Minimalist white studio condenser microphone beside a frosted glass camera lens on a bright airy surface.
*(5th blog article intentionally uses the clean frosted `BookOpen` `GlassIcon` fallback card instead of an image.)*

---

## 4. Navigation, Routing & `localStorage`

### Hash-Based SPA Routing (`src/App.tsx`)
Default route: **`home`**
Valid routes (`PageRoute`):
- `#home` — Home landing page
- `#generator` — Tag Generator workbench + usage guide + FAQ
- `#saved` — Saved Tag Collections manager
- `#blog` — Blog listing & full article reader (share links use `#blog/<slug>`)
- `#contact` — Contact form page
- `#about` — About Diciply
- `#privacy` — Privacy Policy
- `#terms` — Terms of Service
- `#cookies` — Cookie & Local Storage Policy
- `#disclaimer` — Disclaimer
- `#dmca` — DMCA & Copyright Policy

### Sticky Header (`Header.tsx`)
Three clean single-line zones inside `.glass-surface-strong` (`max-w-6xl rounded-2xl px-5 py-3`):
1. **Left:** 3D blue-indigo rounded `#` SVG badge + `Diciply` bold wordmark (clicks navigate to `#home`).
2. **Center (desktop `md:flex`):** 5 nav links — `Home`, `Generator`, `Saved`, `Blog`, `Contact` (BN: `হোম`, `জেনারেটর`, `সেভড`, `ব্লগ`, `যোগাযোগ`). Active item turns `text-blue-700` with bottom 2px blue underline.
3. **Right:** Single `EN` / `বাংলা` glass button with `Globe` icon + mobile hamburger toggle (`md:hidden`) opening a dropdown glass drawer.

### Footer (`Footer.tsx`)
Inside `.glass-surface` (`max-w-6xl rounded-3xl`):
- Left column (5/12): `Diciply` logo + tagline.
- Right columns (7/12, 3 groups):
  - **Tool / টুল:** Home, Generator, Saved
  - **Resources / রিসোর্স:** Blog, About, Contact
  - **Legal / লিগাল:** Privacy Policy, Terms of Service, Cookie Policy, Disclaimer, DMCA & Copyright
- Bottom bar: Copyright `© 2026 Diciply` + note that saved collections stay privately in the user's browser.

### `localStorage` Keys
- `diciply_ui_lang_v1` — `'bn'` (default) or `'en'`
- `diciply_collections_v1` — JSON array of `SavedCollection`:
  ```ts
  interface SavedCollection {
    id: string;
    name: string;
    prompt: string;
    format: 'video' | 'shorts' | 'live';
    tone: 'natural' | 'emotional' | 'educational' | 'entertaining' | 'professional' | 'trending';
    language: 'bn' | 'en' | 'mixed' | 'banglish';
    hashtags: string[];
    studioTags: string[];
    createdAt: string; // ISO
    updatedAt: string; // ISO
  }
  ```

---

## 5. Page-by-Page Functional Specifications

### 5.1 Home Page (`HomeView.tsx`, `#home`)
Container: `max-w-6xl space-y-16 sm:space-y-20`
1. **2-Column Balanced Glass Hero** (`lg:grid-cols-12`):
   - Left (`lg:col-span-7`): Bold H1 (`Diciply Video tag generator — সঠিক #tag, সহজ ভাষায়` / `cleaner tags from natural words`), concise value proposition paragraph, Primary CTA (`ট্যাগ জেনারেটর খুলুন` / `Open Generator` → `#generator`), Secondary CTA (`কিভাবে কাজ করে` / `How it works` → smooth scroll `#how-it-works`).
   - Right (`lg:col-span-5`): `.glass-surface-strong` rounded-3xl frame displaying the frosted glass hashtag/play prism image (`aspect-[4/3]`).
2. **Full-Width Quick-Start Bar:** Glass input bar with search icon (`ভিডিওর টাইটেল বা ছোট করে ভিডিওর ভাব লিখুন...`) + `এখনই শুরু করুন` / `Start Now` button — submits directly into Generator with the entered prompt prefilled.
3. **Ad Slot:** `NativeBannerAd` (`NativeBanner_1`).
4. **Benefits Section (3-column cards):**
   - Natural description input (`মানুষের মতো বর্ণনা বোঝে`)
   - YouTube Studio 500-char ready (`৫০০ অক্ষরের Studio সীমা`)
   - Multilingual & saved sets (`বাংলা, ইংরেজি ও Banglish`)
5. **How It Works (`#how-it-works`, 3-column numbered `01 / 02 / 03` cards):**
   - 01: Describe your video
   - 02: Choose format & language
   - 03: Refine, copy & save
6. **Ad Slots:** `SmartlinkBanner` (`Smartlink_1`) + `Banner320x50Ad` (`320x50_1`).
7. **Featured Blog Guides:** 3 cover cards from `BLOG_ARTICLES.slice(0, 3)` + `View all articles` button → `#blog`.
8. **Interactive FAQ Accordion:** 6 bilingual Q&As (`FaqAccordion`, first open by default).
9. **Closing CTA Banner:** Quick links to `Saved Sets` (`#saved`) and `Open Generator` (`#generator`).

### 5.2 Generator Page (`GeneratorView.tsx`, `#generator`)
Container: `max-w-4xl space-y-6`
1. **Minimal Workspace Heading:** H1 `Diciply Video tag generator` + subtitle.
2. **Streamlined Glossy Composer (`.glass-surface-strong rounded-3xl`):**
   - Natural-language `<textarea>` (`rows={3}`, `maxLength={1500}`) with leading sapphire `GlassIcon` (`Search`), clear `X` button when non-empty, live character count `N/1500` in mono font.
   - Single clean control bar row:
     - **Format select:** `video` (`YouTube ভিডিও`), `shorts` (`YouTube Shorts`), `live` (`পডকাস্ট / লাইভ`)
     - **Tone select:** `natural`, `emotional`, `educational`, `entertaining`, `professional`, `trending`
     - **Tag language select:** `bn` (`বাংলা`), `en` (`English`), `mixed` (`বাংলা + EN`, default), `banglish` (`Banglish`)
     - **Count select:** `15`, `25` (default), `35`
     - **Submit button:** Primary glossy blue `ট্যাগ জেনারেট করুন` / `Generate Tags` with spinner when loading.
   - **Client-side fetch safety:** Uses `AbortController` with a **20-second timeout** calling `POST /api/generate-tags`. Never gets stuck spinning; shows polite bilingual error notice on failure/timeout/validation error (`< 3` chars).
3. **Tag Workbench (`.glass-surface rounded-3xl`):**
   - Segmented glass tabs: `#Hashtags` (with count), `Studio Tags` (with count), `Description`.
   - Action buttons: `Copy selected (N)` (shown when items selected), `Copy all`, `Save` (opens modal).
   - **Studio Limit Progress Bar** (shown when tags exist): live count `X/500` with bar color (`bg-blue-600` normal, `bg-amber-500` > 430, `bg-red-500` > 500) + `# count/15` description guideline indicator.
   - **Intent Summary:** Single quiet line showing understood mood/audience.
   - **Interactive Tag Tiles:** Click tag text to select/deselect; click `X` icon to remove individual tag. Empty state shows frosted `Hash` glass icon + helpful prompt.
   - **Description Tab:** Ready-to-paste `<pre>` block combining `titleSuggestions[0]` (or first line of prompt), `intentSummary`, and top 15 `#hashtags`.
   - **Manual Tag Adder:** Inline input accepting single or comma/semicolon/newline-separated tags (normalized into `#hashtag` and Studio tag).
   - **Quiet Title Suggestions & Tag Groups:** 2–3 numbered title ideas + 4-column tag breakdown (`core`, `mood`, `discovery`, `longTail`) visible on `#Hashtags` tab.
   - **Subtle Utility Footer:** Toggle `lowercase` / `CamelCase`, `Remove duplicates`, `Clear all`, Download `TXT` (`diciply-tags.txt`), Download `CSV` (`diciply-tags.csv`).
   - **Save Collection Modal:** Dialog asking for collection name (prefilled from first 42 chars of prompt), saves to `localStorage`.
4. **Ad Slots:** `Banner320x50Ad`, `NativeBannerAd`, `SmartlinkBanner`.
5. **What You Get Section (3 cards):** Focused `#Hashtags`, `Studio Tags under 500 chars`, `Description & title ideas`.
6. **4-Step How-To Guide (2×2 grid `01–04`):** Title/story → Format/mood/language → Generate & fine-tune → Copy to YouTube & save.
7. **Quick Checklist (6 emerald checkmarks):** Best practices for YouTube hashtags & Studio tags (3–15 hashtags, no `#` in Studio tags, stay under 500 chars, match audience language, avoid irrelevant trends, save series sets).
8. **Interactive FAQ Accordion:** Same 6 bilingual Q&As.

### 5.3 Saved Collections Page (`SavedView.tsx`, `#saved`)
- Search bar (filters by collection name, prompt, hashtags, studio tags).
- Format filter segmented track: `All`, `Video`, `Shorts`, `Live`.
- 2-column grid of saved glass cards showing name, format · tone · language metadata, 2-line prompt preview, first 10 hashtags, tag/studio counts, `Copy`, `Load into workbench` (loads state and navigates to `#generator`), and `Delete`.
- Empty state with `Bookmark` glass icon and button back to Generator.

### 5.4 Blog & Creator Guides (`BlogView.tsx`, `#blog`)
- Search bar + category filter track: `All topics`, `YouTube SEO`, `Shorts`, `Multilingual`, `Workflow`, `Strategy`.
- 5 complete bilingual articles (`BLOG_ARTICLES`):
  1. `youtube-hashtag-vs-studio-tags-explained` (SEO, image 1)
  2. `writing-natural-descriptions-for-youtube-shorts` (Shorts, image 2)
  3. `bilingual-bangla-english-youtube-tagging` (Multilingual, image 3)
  4. `human-intent-metadata-before-uploading` (Workflow, image 4)
  5. `building-reusable-tag-sets-for-series` (Strategy, icon cover card)
- Clicking any card opens full article reader with `Back to all articles`, `Copy link` (`#blog/<slug>`), formatted headings/paragraphs/bullets, and 2 related article cards.
- Ad slot below article grid: `Banner300x250Ad` (`300x250_1`).

### 5.5 Contact Page (`ContactView.tsx`, `#contact`)
- Left (8/12): Glass form with Name, Email (regex validated), Topic chips (`api` usage question, `support`, `feature`, `legal`), Message (min 10 chars), inline validation error, and confirmation state (`Send another message`).
- Right (4/12): Info card (`support@diciply.app`, Creator Feedback, Response time 1–2 business days) + `Banner300x250Ad`.

### 5.6 About & Legal Pages (`LegalView.tsx`)
All 6 documents in full bilingual BN/EN with sticky left `On this page` anchor TOC + switcher list across all 6 legal docs:
- `about` — About Diciply
- `privacy` — Privacy Policy (clarifies `localStorage` only, non-retention of prompts)
- `terms` — Terms of Service
- `cookies` — Cookie & Local Storage Policy
- `disclaimer` — Disclaimer (non-affiliation with YouTube/Google, no view guarantees)
- `dmca` — DMCA & Copyright Policy

---

## 6. Fast Backend API Architecture

Two identical server implementations are included so the app works seamlessly **both** on Node/Express hosts **and** on **Cloudflare Pages** static + Functions hosting:
1. **`server.ts`** — Express server (mounts Vite dev middleware in dev, serves `dist/` in production, listens on `PORT || 3000` on `0.0.0.0`). Uses `@google/genai` SDK (`ai.interactions.create`).
2. **`functions/api/generate-tags.ts`** — Zero-dependency Cloudflare Pages Function using pure Web Fetch API (`onRequestPost`).

### Endpoint Contract: `POST /api/generate-tags`
- **Request JSON:**
  ```json
  {
    "prompt": "string (3–1500 chars, required)",
    "format": "video | shorts | live (default: video)",
    "tone": "natural | emotional | educational | entertaining | professional | trending (default: natural)",
    "language": "bn | en | mixed | banglish (default: mixed)",
    "count": "number 5–45 (default: 25)"
  }
  ```
- **Success Response (`200 OK`):**
  ```json
  {
    "data": {
      "hashtags": ["#..."],
      "studioTags": ["..."],
      "groups": {
        "core": ["#..."],
        "mood": ["#..."],
        "discovery": ["#..."],
        "longTail": ["#..."]
      },
      "intentSummary": "1 short sentence matching user language",
      "titleSuggestions": ["Title 1", "Title 2"]
    }
  }
  ```
  *(Never include `model`, provider name, or key info in JSON responses.)*
- **Error Responses (bilingual `error` + `messageBn`):**
  - `400`: `INVALID_PROMPT` / `PROMPT_TOO_LONG`
  - `429`: `RATE_LIMITED`
  - `502`: `INVALID_RESPONSE` / `GENERATION_FAILED`
  - `503`: `SERVICE_UNAVAILABLE` (missing/invalid key)
  - `504`: `REQUEST_TIMEOUT`
- **Security Headers:** `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `x-powered-by` disabled on Express, JSON body limit `64kb`.

### Critical Performance & Correctness Rules (Proven by Live Benchmarks)
1. **Model Priority Order:**
   - Primary: **`gemini-3.5-flash-lite`** (fastest free-tier model, **~2–4s** response time)
   - Fallback: **`gemini-helium`**
   - Excluded: `1.5`, `2.0`, `2.5` (deprecated / 404), `gemini-pro`, image/video/audio/embedding/decision/agent models.
   - Cache the winning model in memory for `30 minutes` (`MODEL_CACHE_TTL_MS`).
   - Only call `models.list()` as a last-resort fallback if both primary and secondary return `404` (with a **5-second timeout**).
2. **Thinking Config:** Pass `generation_config: { thinking_level: 'minimal' }` for `gemini-3.5-flash-lite` and `gemini-helium` (use `'low'` for other `gemini-3`/`gemini-4-` fallback models).
3. **Do NOT pass a nested JSON `schema` inside `response_format`:**
   - Use **unconstrained JSON**: `response_format: { type: 'text', mime_type: 'application/json' }` (with `store: false`).
   - Adding a nested object schema slows generation by ~3.4× (`6.8s` vs `2.0s`). Instead specify the exact JSON structure concisely inside `system_instruction`.
4. **Hard Timeouts Everywhere:**
   - Express (`server.ts`): `httpOptions: { timeout: 12000, headers: { 'User-Agent': 'aistudio-build' } }` + explicit `12000ms` `withTimeout` wrapper (returns `504` immediately on timeout).
   - Cloudflare Function (`functions/api/generate-tags.ts`): `AbortController` `12000ms` timeout on API calls, `5000ms` on model discovery. Also falls back to `:generateContent` if `/interactions` returns `404`/`405`.
   - Client (`GeneratorView.tsx`): `20000ms` `AbortController` timeout on `fetch('/api/generate-tags')`.
5. **Bengali Script & Tag Sanitization Rules (MUST preserve `\p{M}`):**
   - **Never** use `/[^\p{L}\p{N}_]/gu` — that strips Bengali vowel signs / matras (`া`, `ি`, `ী`, `ু`, `ূ`, `ে`, `ৈ`, `ো`, `ৌ`, `্`, `ঁ`)!
   - **Always** use `/[^\p{L}\p{M}\p{N}_]/gu` in `normalizeHashtag` on **both** backend (`server.ts`, `functions/api/generate-tags.ts`) and frontend (`src/utils/tagTools.ts`).
   - Drop any returned tag containing stray unexpected scripts (e.g., Gujarati letters in Bengali/English mode) via:
     ```ts
     if (/[^\u0980-\u09FF\u0020-\u007E\u200C\u200D।–—’‘“”]/.test(item)) continue;
     ```
   - Accept `studioTags` / `hashtags` whether returned as a `string[]` OR a comma-separated `string`, deduplicate case-insensitively, strip `#` from `studioTags`, and enforce max 60 chars per Studio tag.
6. **System Prompt Requirements:**
   - Read user title or natural description to match real topic, mood, and viewer intent.
   - Generate ~`count` focused `#hashtags` and 15–22 concise `studioTags` search phrases (no `#`) totaling under 480 chars.
   - Use ONLY clean Bengali and/or English Latin characters; avoid outdated years like 2024.
   - Return ONLY a single valid JSON object with exact keys: `intentSummary`, `hashtags` (array), `studioTags` (array), `groups` (`core`, `mood`, `discovery`, `longTail`), `titleSuggestions` (2–3 clean non-clickbait titles).

### Environment Key Resolution
Read from server env (`process.env` in Node, `context.env` in Cloudflare Pages Functions):
- Primary: `GEMINI_API_KEY`
- Optional alias: `CUSTOM_AI_API_KEY`
- Ignore empty strings or placeholder `'MY_GEMINI_API_KEY'`.

---

## 7. Ad Monetization Placements (Exact 6 Units)

All third-party ad units are labeled respectfully (`বিজ্ঞাপন` / `Sponsored`) and banner scripts that depend on global `atOptions` are isolated inside sandboxed `iframe` `srcDoc` documents so they never collide.

| Slot Name | Where Placed | Implementation Details |
| :--- | :--- | :--- |
| **`Popunder_1`** | `index.html` `<head>` | `<script data-cfasync="false" src="https://afders.org/1/dce91d1a6dda11374e3a9a97ecc4be0e"></script>` |
| **`SocialBar_1`** | `index.html` end of `<body>` | `<script data-cfasync="false" src="https://bicea.org/14/09beabcd7d61cddff05504d9e1d5ce6b"></script>` |
| **`NativeBanner_1`** | `HomeView`, `GeneratorView` | Dynamic script loader (`https://bicea.org/21/41b76535debfc695c0922eae95f12243`) with `async`, `fetchpriority="high"`, `data-cfasync="false"`, mounted into `<div id="container-41b76535debfc695c0922eae95f12243" />` inside a `.glass-surface` card (`min-h-[90px]`). |
| **`300x250_1`** | `BlogView` (bottom), `ContactView` (sidebar) | Sandboxed `iframe` (`width={300} height={250}`) with `srcDoc` setting `atOptions` (`key: '2d40729ff99f974c4bfb64c3ecde9d6b'`, `format: 'iframe'`) and loading `https://bicea.org/22/2d40729ff99f974c4bfb64c3ecde9d6b`. |
| **`320x50_1`** | `HomeView`, `GeneratorView` | Sandboxed `iframe` (`width={320} height={50}`) with `srcDoc` setting `atOptions` (`key: '7e2681446988389d1f5f062df7dd756b'`, `format: 'iframe'`) and loading `https://bicea.org/22/7e2681446988389d1f5f062df7dd756b`. |
| **`Smartlink_1`** | `HomeView`, `GeneratorView` | Glass card labeled `স্পন্সরড লিংক` / `Sponsored recommendation` with button linking to `https://arwf.org/4/db405e482aba7574378c70ee08884743` (`target="_blank" rel="noopener noreferrer sponsored"`). |

*(Iframe sandbox attributes used: `"allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-forms"`.)*

---

## 8. HTML Metadata (`index.html`) & Build Configuration (`vite.config.ts`)

### `index.html` Head Tags
- `<html lang="bn">`
- `<title>Diciply Video tag generator</title>`
- `<meta name="description" content="Diciply Video tag generator helps YouTube creators turn video titles and natural descriptions into clean hashtags and YouTube Studio tags." />`
- `<meta property="og:title" content="Diciply Video tag generator" />`
- `<meta property="og:description" content="Turn any YouTube video title or natural description into clean hashtags and ready-to-use Studio tags." />`
- `<meta property="og:type" content="website" />`
- `<meta name="twitter:card" content="summary_large_image" />`

### `vite.config.ts`
- Plugins: `react()`, `tailwindcss()`, and custom `copy-unbundled-src-assets` (`apply: 'build'`, `closeBundle` copies `src/assets` → `dist/src/assets` using `fs.cpSync`).
- `optimizeDeps.include`: `['react', 'react-dom', 'react-dom/client', 'lucide-react']`
- `resolve.dedupe`: `['react', 'react-dom']`
- `resolve.alias`: `'@'` → project root
- `server.hmr`: `process.env.DISABLE_HMR !== 'true'`

### `tsconfig.json`
- `target: "ES2022"`, `module: "ESNext"`, `moduleResolution: "bundler"`, `jsx: "react-jsx"`, `types: ["vite/client"]`, `allowImportingTsExtensions: true`, `noEmit: true`, `skipLibCheck: true`, `isolatedModules: true`, `exclude: ["dist"]`.

---

## 9. Deployment Checklist (Cloudflare Pages)

1. Push repo to GitHub with `esbuild: "^0.28.0"` in `devDependencies` and `/functions/api/generate-tags.ts` present.
2. In **Cloudflare Pages → Settings → Builds & deployments**:
   - Build command: `npm run build`
   - Build output directory: `dist`
3. In **Cloudflare Pages → Settings → Variables and secrets**:
   - Add variable name: `GEMINI_API_KEY`
   - Set **Type** to **`Secret`** (not `Text`)
   - Paste your own API key value securely in the dashboard.
4. Redeploy / trigger a fresh deployment so the Pages Function picks up the secret binding.

---

## 10. Acceptance Criteria (Verification Checklist for Exact Rebuild)

- [ ] Default route opens `#home` with 2-column glass hero, quick-start bar, benefits, 3-step guide, featured blogs, FAQ, closing CTA, and ad slots.
- [ ] Header shows `Diciply` logo, 5 single-line links (`Home`, `Generator`, `Saved`, `Blog`, `Contact`), `BN/EN` toggle, and responsive mobile drawer.
- [ ] Switching `BN` / `EN` translates every heading, label, placeholder, button, FAQ, blog article, legal doc, toast, and ad label immediately and persists in `diciply_ui_lang_v1`.
- [ ] `POST /api/generate-tags` responds in ~2–5 seconds using `gemini-3.5-flash-lite` (`thinking_level: "minimal"`, no nested schema, 12s backend / 20s client timeout) and never exposes model/provider/key info.
- [ ] Bengali `#hashtags` preserve all vowel signs / matras (`\p{M}`) and contain zero stray foreign Indic characters.
- [ ] `Studio Tags` tab tracks live character count against `500`, supports manual add, remove, select/copy, dedupe, case toggle, TXT/CSV download, and `localStorage` collection saving.
- [ ] All 6 ad placements render cleanly inside their designated glass containers/iframes without overlapping navigation or content.
- [ ] `npm run build` and `tsc --noEmit` both succeed with zero errors.
- [ ] Zero API keys exist anywhere inside source code, `.env.example`, or this PRD.
