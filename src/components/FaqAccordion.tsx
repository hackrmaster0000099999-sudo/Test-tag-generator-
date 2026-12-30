import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import type { UiLang } from '../types';
import { FAQ_ITEMS } from '../data/translations';

interface FaqAccordionProps {
  uiLang: UiLang;
}

export function FaqAccordion({ uiLang }: FaqAccordionProps) {
  const [openIndex, setOpenIndex] = useState<number>(0);

  return (
    <section aria-labelledby="faq-heading" className="space-y-5">
      <div className="space-y-1.5">
        <h2
          id="faq-heading"
          className="headline-balance font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl"
        >
          {uiLang === 'bn' ? 'সাধারণ জিজ্ঞাসা' : 'Frequently asked questions'}
        </h2>
        <p className="text-sm text-slate-600 sm:text-base">
          {uiLang === 'bn'
            ? 'হ্যাশট্যাগ, Studio ট্যাগ ও সেভ করা কালেকশন সম্পর্কে সংক্ষিপ্ত উত্তর।'
            : 'Straightforward answers about hashtags, Studio tags, and local saving.'}
        </p>
      </div>

      <div className="space-y-3">
        {FAQ_ITEMS.map((item, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div key={idx} className="glass-surface rounded-2xl">
              <button
                type="button"
                onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                aria-expanded={isOpen}
                className="flex w-full cursor-pointer items-center justify-between gap-4 rounded-2xl px-5 py-4 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
              >
                <span className="text-sm font-semibold text-slate-900 sm:text-base">
                  {item.q[uiLang]}
                </span>
                <ChevronDown
                  className={`h-4 w-4 shrink-0 text-slate-500 transition-transform duration-150 ${
                    isOpen ? 'rotate-180 text-blue-600' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>
              {isOpen && (
                <div className="border-t border-slate-200/60 px-5 pb-4 pt-3 text-sm leading-relaxed text-slate-600">
                  {item.a[uiLang]}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
