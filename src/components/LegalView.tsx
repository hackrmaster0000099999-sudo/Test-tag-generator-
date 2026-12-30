import type { PageRoute, UiLang } from '../types';
import { LEGAL_DOCUMENTS } from '../data/legalData';

interface LegalViewProps {
  uiLang: UiLang;
  currentRoute: Extract<PageRoute, 'about' | 'privacy' | 'terms' | 'cookies' | 'disclaimer' | 'dmca'>;
  onNavigate: (route: PageRoute) => void;
}

export function LegalView({ uiLang, currentRoute, onNavigate }: LegalViewProps) {
  const doc = LEGAL_DOCUMENTS.find((d) => d.route === currentRoute) ?? LEGAL_DOCUMENTS[0];

  const scrollToSection = (id: string) => {
    const el = document.getElementById(`legal-sec-${id}`);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="mx-auto max-w-6xl">
      <div className="grid items-start gap-6 lg:grid-cols-12">
        {/* Sticky Left Sidebar */}
        <aside className="space-y-4 lg:sticky lg:top-24 lg:col-span-4">
          <div className="glass-surface space-y-3 rounded-3xl p-5">
            <h2 className="text-xs font-semibold text-slate-500">
              {uiLang === 'bn' ? 'এই পৃষ্ঠায়' : 'On this page'}
            </h2>
            <ul className="space-y-1.5">
              {doc.sections.map((section) => (
                <li key={section.id}>
                  <button
                    type="button"
                    onClick={() => scrollToSection(section.id)}
                    className="w-full cursor-pointer rounded-lg px-2.5 py-1.5 text-left text-sm text-slate-700 transition-colors hover:bg-white/70 hover:text-blue-700"
                  >
                    {section.heading[uiLang]}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="glass-surface space-y-2 rounded-3xl p-5">
            <h2 className="text-xs font-semibold text-slate-500">
              {uiLang === 'bn' ? 'সব ডকুমেন্ট' : 'All documents'}
            </h2>
            <ul className="space-y-1">
              {LEGAL_DOCUMENTS.map((item) => {
                const active = item.route === doc.route;
                return (
                  <li key={item.route}>
                    <button
                      type="button"
                      onClick={() => onNavigate(item.route)}
                      className={`w-full cursor-pointer rounded-xl px-3 py-2 text-left text-sm font-medium transition-colors ${
                        active
                          ? 'bg-blue-50/90 text-blue-700'
                          : 'text-slate-600 hover:bg-white/70 hover:text-slate-900'
                      }`}
                    >
                      {item.title[uiLang]}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </aside>

        {/* Main Document Reader */}
        <article className="glass-surface-strong space-y-6 rounded-3xl p-6 sm:p-8 lg:col-span-8">
          <div className="space-y-2 border-b border-slate-200/70 pb-5">
            <p className="text-xs font-medium text-slate-500">{doc.updatedAt[uiLang]}</p>
            <h1 className="headline-balance font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              {doc.title[uiLang]}
            </h1>
            <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
              {doc.subtitle[uiLang]}
            </p>
          </div>

          <div className="space-y-7">
            {doc.sections.map((section) => (
              <section
                key={section.id}
                id={`legal-sec-${section.id}`}
                className="scroll-mt-28 space-y-3"
              >
                <h2 className="text-lg font-semibold text-slate-900 sm:text-xl">
                  {section.heading[uiLang]}
                </h2>
                {section.paragraphs.map((p, idx) => (
                  <p key={idx} className="text-sm leading-relaxed text-slate-700 sm:text-base">
                    {p[uiLang]}
                  </p>
                ))}
                {section.bullets && (
                  <ul className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-slate-700 sm:text-base">
                    {section.bullets.map((b, idx) => (
                      <li key={idx}>{b[uiLang]}</li>
                    ))}
                  </ul>
                )}
              </section>
            ))}
          </div>
        </article>
      </div>
    </div>
  );
}
