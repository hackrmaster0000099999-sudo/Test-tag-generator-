import type { PageRoute, UiLang } from '../types';
import { FOOTER_COPY } from '../data/translations';
import { BrandBadge } from './Header';

interface FooterProps {
  uiLang: UiLang;
  onNavigate: (route: PageRoute) => void;
}

export function Footer({ uiLang, onNavigate }: FooterProps) {
  const copy = FOOTER_COPY[uiLang];

  const linkClass =
    'cursor-pointer text-left text-sm text-slate-600 transition-colors hover:text-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600';

  return (
    <footer className="px-4 pb-8 pt-12 sm:px-6">
      <div className="glass-surface mx-auto max-w-6xl rounded-3xl p-6 sm:p-8 lg:p-10">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="inline-flex cursor-pointer items-center gap-2.5 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              <BrandBadge />
              <span className="font-display text-lg font-bold tracking-tight text-slate-900">
                Diciply
              </span>
            </button>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-600">
              {copy.tagline}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">{copy.tool}</h3>
              <ul className="mt-3 space-y-2.5">
                <li>
                  <button type="button" onClick={() => onNavigate('home')} className={linkClass}>
                    {copy.links.home}
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onNavigate('generator')} className={linkClass}>
                    {copy.links.generator}
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onNavigate('saved')} className={linkClass}>
                    {copy.links.saved}
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-slate-900">{copy.resources}</h3>
              <ul className="mt-3 space-y-2.5">
                <li>
                  <button type="button" onClick={() => onNavigate('blog')} className={linkClass}>
                    {copy.links.blog}
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onNavigate('about')} className={linkClass}>
                    {copy.links.about}
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onNavigate('contact')} className={linkClass}>
                    {copy.links.contact}
                  </button>
                </li>
              </ul>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <h3 className="text-sm font-semibold text-slate-900">{copy.legal}</h3>
              <ul className="mt-3 space-y-2.5">
                <li>
                  <button type="button" onClick={() => onNavigate('privacy')} className={linkClass}>
                    {copy.links.privacy}
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onNavigate('terms')} className={linkClass}>
                    {copy.links.terms}
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onNavigate('cookies')} className={linkClass}>
                    {copy.links.cookies}
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onNavigate('disclaimer')} className={linkClass}>
                    {copy.links.disclaimer}
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onNavigate('dmca')} className={linkClass}>
                    {copy.links.dmca}
                  </button>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-2 border-t border-slate-200/70 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p>{copy.copyright}</p>
          <p>{copy.privacyNote}</p>
        </div>
      </div>
    </footer>
  );
}
