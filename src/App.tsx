import { useCallback, useEffect, useRef, useState } from 'react';
import type { GeneratorDraft, PageRoute, SavedCollection, UiLang } from './types';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { Toast } from './components/Toast';
import { HomeView } from './components/HomeView';
import { GeneratorView } from './components/GeneratorView';
import { SavedView } from './components/SavedView';
import { BlogView } from './components/BlogView';
import { ContactView } from './components/ContactView';
import { LegalView } from './components/LegalView';

const LANG_STORAGE_KEY = 'diciply_ui_lang_v1';
const COLLECTIONS_STORAGE_KEY = 'diciply_collections_v1';

const VALID_ROUTES = new Set<PageRoute>([
  'home',
  'generator',
  'saved',
  'blog',
  'contact',
  'about',
  'privacy',
  'terms',
  'cookies',
  'disclaimer',
  'dmca',
]);

const LEGAL_ROUTES = new Set<
  Extract<PageRoute, 'about' | 'privacy' | 'terms' | 'cookies' | 'disclaimer' | 'dmca'>
>(['about', 'privacy', 'terms', 'cookies', 'disclaimer', 'dmca']);

function parseHash(): { route: PageRoute; blogSlug: string | null } {
  const raw = window.location.hash.replace(/^#\/?/, '').trim();
  if (!raw) return { route: 'home', blogSlug: null };

  const [head, ...rest] = raw.split('/');
  const routeCandidate = head as PageRoute;
  if (routeCandidate === 'blog' && rest.length > 0) {
    return { route: 'blog', blogSlug: decodeURIComponent(rest.join('/')) || null };
  }
  if (VALID_ROUTES.has(routeCandidate)) {
    return { route: routeCandidate, blogSlug: null };
  }
  return { route: 'home', blogSlug: null };
}

function readStoredLang(): UiLang {
  try {
    const raw = window.localStorage.getItem(LANG_STORAGE_KEY);
    return raw === 'en' ? 'en' : 'bn';
  } catch {
    return 'bn';
  }
}

function readStoredCollections(): SavedCollection[] {
  try {
    const raw = window.localStorage.getItem(COLLECTIONS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as SavedCollection[]) : [];
  } catch {
    return [];
  }
}

const INITIAL_DRAFT: GeneratorDraft = {
  prompt: '',
  format: 'video',
  tone: 'natural',
  language: 'mixed',
  count: 25,
  hashtags: [],
  studioTags: [],
  groups: { core: [], mood: [], discovery: [], longTail: [] },
  intentSummary: '',
  titleSuggestions: [],
};

export default function App() {
  const initialHash = typeof window !== 'undefined' ? parseHash() : { route: 'home' as PageRoute, blogSlug: null };

  const [uiLang, setUiLang] = useState<UiLang>(() =>
    typeof window !== 'undefined' ? readStoredLang() : 'bn',
  );
  const [route, setRoute] = useState<PageRoute>(initialHash.route);
  const [blogSlug, setBlogSlug] = useState<string | null>(initialHash.blogSlug);
  const [collections, setCollections] = useState<SavedCollection[]>(() =>
    typeof window !== 'undefined' ? readStoredCollections() : [],
  );
  const [draft, setDraft] = useState<GeneratorDraft>(INITIAL_DRAFT);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  // Sync <html lang="..."> and persist language preference
  useEffect(() => {
    document.documentElement.lang = uiLang;
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, uiLang);
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  }, [uiLang]);

  // Persist saved collections
  useEffect(() => {
    try {
      window.localStorage.setItem(COLLECTIONS_STORAGE_KEY, JSON.stringify(collections));
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  }, [collections]);

  // Listen for hash navigation
  useEffect(() => {
    const onHashChange = () => {
      const next = parseHash();
      setRoute(next.route);
      setBlogSlug(next.blogSlug);
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Cleanup toast timer
  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const notify = useCallback((message: string) => {
    setToastMsg(message);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToastMsg(null);
    }, 2600);
  }, []);

  const navigate = useCallback((nextRoute: PageRoute, slug?: string) => {
    const nextHash =
      nextRoute === 'blog' && slug ? `#blog/${encodeURIComponent(slug)}` : `#${nextRoute}`;
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }
    setRoute(nextRoute);
    setBlogSlug(nextRoute === 'blog' ? slug ?? null : null);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const handleToggleLang = useCallback(() => {
    setUiLang((prev) => (prev === 'bn' ? 'en' : 'bn'));
  }, []);

  const handleStartWithPrompt = useCallback(
    (promptText: string) => {
      if (promptText) {
        setDraft((prev) => ({ ...prev, prompt: promptText }));
      }
      navigate('generator');
    },
    [navigate],
  );

  const handleSaveCollection = useCallback((item: SavedCollection) => {
    setCollections((prev) => [item, ...prev]);
  }, []);

  const handleDeleteCollection = useCallback(
    (id: string) => {
      setCollections((prev) => prev.filter((item) => item.id !== id));
      notify(uiLang === 'bn' ? 'কালেকশনটি মুছে ফেলা হয়েছে।' : 'Collection deleted.');
    },
    [notify, uiLang],
  );

  const handleLoadCollection = useCallback(
    (item: SavedCollection) => {
      const chunk = Math.max(1, Math.ceil(item.hashtags.length / 4));
      setDraft((prev) => ({
        ...prev,
        prompt: item.prompt,
        format: item.format,
        tone: item.tone,
        language: item.language,
        hashtags: item.hashtags,
        studioTags: item.studioTags,
        groups: {
          core: item.hashtags.slice(0, chunk),
          mood: item.hashtags.slice(chunk, chunk * 2),
          discovery: item.hashtags.slice(chunk * 2, chunk * 3),
          longTail: item.hashtags.slice(chunk * 3),
        },
        intentSummary: '',
        titleSuggestions: [],
      }));
      navigate('generator');
      notify(uiLang === 'bn' ? 'কালেকশনটি ওয়ার্কবেঞ্চে লোড হয়েছে।' : 'Loaded into workbench.');
    },
    [navigate, notify, uiLang],
  );

  const handleSelectBlogSlug = useCallback(
    (slug: string | null) => {
      navigate('blog', slug ?? undefined);
    },
    [navigate],
  );

  const isLegalRoute = LEGAL_ROUTES.has(
    route as Extract<PageRoute, 'about' | 'privacy' | 'terms' | 'cookies' | 'disclaimer' | 'dmca'>,
  );

  return (
    <div className="studio-canvas flex min-h-screen flex-col">
      <Header
        currentRoute={route}
        uiLang={uiLang}
        onNavigate={(r) => navigate(r)}
        onToggleLang={handleToggleLang}
      />

      <main className="flex-1 px-4 pb-8 pt-8 sm:px-6 sm:pt-12">
        {route === 'home' && (
          <HomeView
            uiLang={uiLang}
            onNavigate={navigate}
            onStartWithPrompt={handleStartWithPrompt}
          />
        )}

        {route === 'generator' && (
          <GeneratorView
            uiLang={uiLang}
            draft={draft}
            onDraftChange={setDraft}
            onSaveCollection={handleSaveCollection}
            onNotify={notify}
          />
        )}

        {route === 'saved' && (
          <SavedView
            uiLang={uiLang}
            collections={collections}
            onLoadCollection={handleLoadCollection}
            onDeleteCollection={handleDeleteCollection}
            onGoToGenerator={() => navigate('generator')}
            onNotify={notify}
          />
        )}

        {route === 'blog' && (
          <BlogView
            uiLang={uiLang}
            selectedSlug={blogSlug}
            onSelectSlug={handleSelectBlogSlug}
            onNotify={notify}
          />
        )}

        {route === 'contact' && <ContactView uiLang={uiLang} />}

        {isLegalRoute && (
          <LegalView
            uiLang={uiLang}
            currentRoute={
              route as Extract<
                PageRoute,
                'about' | 'privacy' | 'terms' | 'cookies' | 'disclaimer' | 'dmca'
              >
            }
            onNavigate={(r) => navigate(r)}
          />
        )}
      </main>

      <Footer uiLang={uiLang} onNavigate={(r) => navigate(r)} />
      <Toast message={toastMsg} />
    </div>
  );
}
