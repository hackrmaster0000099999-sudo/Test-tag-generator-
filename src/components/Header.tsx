import { useState } from 'react';
import { Globe, Menu, X } from 'lucide-react';
import type { PageRoute, UiLang } from '../types';
import { NAV_LABELS } from '../data/translations';

interface HeaderProps {
  currentRoute: PageRoute;
  uiLang: UiLang;
  onNavigate: (route: PageRoute) => void;
  onToggleLang: () => void;
}

export function BrandBadge() {
  return (
    <span
      className="glass-icon-3d inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 via-blue-600 to-indigo-700 text-white"
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 24 24"
        className="relative z-10 h-5 w-5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <line x1="4" y1="9" x2="20" y2="9" />
        <line x1="4" y1="15" x2="20" y2="15" />
        <line x1="10" y1="3" x2="8" y2="21" />
        <line x1="16" y1="3" x2="14" y2="21" />
      </svg>
    </span>
  );
}

const NAV_ORDER: Array<Extract<PageRoute, 'home' | 'generator' | 'saved' | 'blog' | 'contact'>> = [
  'home',
  'generator',
  'saved',
  'blog',
  'contact',
];

export function Header({ currentRoute, uiLang, onNavigate, onToggleLang }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const labels = NAV_LABELS[uiLang];

  const handleNav = (route: PageRoute) => {
    setMobileOpen(false);
    onNavigate(route);
  };

  return (
    <header className="sticky top-0 z-40 px-4 pt-3 sm:px-6">
      <div className="glass-surface-strong mx-auto flex max-w-6xl items-center justify-between gap-8 rounded-2xl px-5 py-3">
        {/* Zone 1: Brand mark */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="inline-flex shrink-0 cursor-pointer items-center gap-2.5 whitespace-nowrap rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
        >
          <BrandBadge />
          <span className="font-display text-lg font-bold tracking-tight text-slate-900">
            Diciply
          </span>
        </button>

        {/* Zone 2: Desktop Navigation */}
        <nav
          aria-label="Primary"
          className="hidden items-center gap-6 md:flex"
        >
          {NAV_ORDER.map((route) => {
            const active = currentRoute === route;
            return (
              <button
                key={route}
                type="button"
                onClick={() => handleNav(route)}
                className={`relative shrink-0 cursor-pointer whitespace-nowrap py-1 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 ${
                  active ? 'text-blue-700' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {labels[route]}
                {active && (
                  <span
                    className="absolute inset-x-0 -bottom-0.5 h-0.5 rounded-full bg-blue-600"
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Language toggle + mobile menu */}
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={onToggleLang}
            className="glass-btn-secondary inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl px-3.5 text-xs font-semibold text-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            aria-label={uiLang === 'bn' ? 'Switch to English' : 'বাংলায় পরিবর্তন করুন'}
          >
            <Globe className="h-3.5 w-3.5 text-blue-600" aria-hidden="true" />
            <span>{uiLang === 'bn' ? 'EN' : 'বাংলা'}</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="glass-btn-secondary inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl text-slate-700 md:hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile"
          className="glass-surface-strong mx-auto mt-2 max-w-6xl rounded-2xl p-2 md:hidden"
        >
          <div className="flex flex-col gap-1">
            {NAV_ORDER.map((route) => {
              const active = currentRoute === route;
              return (
                <button
                  key={route}
                  type="button"
                  onClick={() => handleNav(route)}
                  className={`flex h-11 w-full cursor-pointer items-center rounded-xl px-4 text-left text-sm font-medium transition-colors ${
                    active
                      ? 'bg-blue-50/90 text-blue-700'
                      : 'text-slate-700 hover:bg-white/70 hover:text-slate-900'
                  }`}
                >
                  {labels[route]}
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}
