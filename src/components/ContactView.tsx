import { useState, type FormEvent } from 'react';
import { Check, Clock, Mail, MessageSquare } from 'lucide-react';
import type { UiLang } from '../types';
import { SUPPORT_EMAIL } from '../data/translations';
import { GlassIcon } from './GlassIcon';

type ContactTopic = 'api' | 'support' | 'feature' | 'legal';

interface ContactViewProps {
  uiLang: UiLang;
}

const TOPICS: Array<{ id: ContactTopic; label: Record<UiLang, string> }> = [
  { id: 'api', label: { bn: 'ব্যবহার সংক্রান্ত', en: 'Usage Question' } },
  { id: 'support', label: { bn: 'সহায়তা', en: 'Support' } },
  { id: 'feature', label: { bn: 'নতুন ফিচার', en: 'Feature Idea' } },
  { id: 'legal', label: { bn: 'লিগাল', en: 'Legal' } },
];

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function ContactView({ uiLang }: ContactViewProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState<ContactTopic>('support');
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      setError(uiLang === 'bn' ? 'অনুগ্রহ করে আপনার নাম লিখুন।' : 'Please enter your name.');
      return;
    }
    if (!EMAIL_REGEX.test(email.trim())) {
      setError(
        uiLang === 'bn' ? 'একটি সঠিক ইমেইল ঠিকানা লিখুন।' : 'Please enter a valid email address.',
      );
      return;
    }
    if (message.trim().length < 10) {
      setError(
        uiLang === 'bn'
          ? 'বার্তাটি কমপক্ষে ১০ অক্ষরের মধ্যে লিখুন।'
          : 'Please write a message of at least 10 characters.',
      );
      return;
    }
    setError(null);
    setSubmitted(true);
  };

  const resetForm = () => {
    setName('');
    setEmail('');
    setMessage('');
    setTopic('support');
    setError(null);
    setSubmitted(false);
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="space-y-1.5">
        <h1 className="headline-balance font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          {uiLang === 'bn' ? 'যোগাযোগ করুন' : 'Contact us'}
        </h1>
        <p className="text-sm text-slate-600 sm:text-base">
          {uiLang === 'bn'
            ? 'মতামত, প্রশ্ন বা নতুন ফিচারের পরামর্শ থাকলে আমাদের লিখে জানান।'
            : 'Share feedback, questions, or ideas for improving Diciply.'}
        </p>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-12">
        {/* Form (8/12) */}
        <div className="lg:col-span-8">
          {submitted ? (
            <div className="glass-surface-strong flex flex-col items-center justify-center rounded-3xl px-6 py-16 text-center">
              <span
                className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-lg"
                aria-hidden="true"
              >
                <Check className="h-7 w-7" strokeWidth={2.5} />
              </span>
              <h2 className="mt-5 text-xl font-bold text-slate-900">
                {uiLang === 'bn' ? 'আপনার বার্তা গ্রহণ করা হয়েছে' : 'Message received'}
              </h2>
              <p className="mt-2 max-w-md text-sm text-slate-600">
                {uiLang === 'bn'
                  ? `ধন্যবাদ ${name.trim()}। আমরা সাধারণত ১–২ কর্মদিবসের মধ্যে ${email.trim()} ঠিকানায় উত্তর দিই।`
                  : `Thanks, ${name.trim()}. We typically reply to ${email.trim()} within 1–2 business days.`}
              </p>
              <button
                type="button"
                onClick={resetForm}
                className="glass-btn-secondary mt-6 h-10 cursor-pointer rounded-xl px-5 text-sm font-semibold text-slate-800"
              >
                {uiLang === 'bn' ? 'আরেকটি বার্তা পাঠান' : 'Send another message'}
              </button>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              noValidate
              className="glass-surface-strong space-y-5 rounded-3xl p-6 sm:p-8"
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label htmlFor="contact-name" className="text-sm font-medium text-slate-700">
                    {uiLang === 'bn' ? 'আপনার নাম' : 'Name'}
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={uiLang === 'bn' ? 'রাহাত হাসান' : 'Your name'}
                    className="glass-input-well h-11 w-full rounded-xl px-3.5 text-sm text-slate-900 placeholder:text-slate-400"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="contact-email" className="text-sm font-medium text-slate-700">
                    {uiLang === 'bn' ? 'ইমেইল ঠিকানা' : 'Email'}
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="glass-input-well h-11 w-full rounded-xl px-3.5 text-sm text-slate-900 placeholder:text-slate-400"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <span className="text-sm font-medium text-slate-700">
                  {uiLang === 'bn' ? 'বিষয় নির্বাচন করুন' : 'Topic'}
                </span>
                <div className="flex flex-wrap gap-2">
                  {TOPICS.map((item) => {
                    const active = topic === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setTopic(item.id)}
                        className={`cursor-pointer rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
                          active
                            ? 'glass-tag-tile-selected'
                            : 'glass-btn-secondary text-slate-700'
                        }`}
                      >
                        {item.label[uiLang]}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="contact-message" className="text-sm font-medium text-slate-700">
                  {uiLang === 'bn' ? 'আপনার বার্তা' : 'Message'}
                </label>
                <textarea
                  id="contact-message"
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={
                    uiLang === 'bn'
                      ? 'আপনার প্রশ্ন বা মতামত বিস্তারিত লিখুন...'
                      : 'Tell us how we can help...'
                  }
                  className="glass-input-well w-full resize-none rounded-xl p-3.5 text-sm text-slate-900 placeholder:text-slate-400"
                />
              </div>

              {error && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50/90 px-4 py-2.5 text-sm text-red-700"
                >
                  {error}
                </div>
              )}

              <button
                type="submit"
                className="glass-btn-primary inline-flex h-11 cursor-pointer items-center justify-center rounded-xl px-6 text-sm font-semibold"
              >
                <span className="relative z-10">
                  {uiLang === 'bn' ? 'বার্তা পাঠান' : 'Send message'}
                </span>
              </button>
            </form>
          )}
        </div>

        {/* Sidebar (4/12) */}
        <div className="space-y-5 lg:col-span-4">
          <div className="glass-surface space-y-5 rounded-3xl p-6">
            <div className="flex items-start gap-3">
              <GlassIcon icon={Mail} tint="sapphire" size="md" />
              <div>
                <h2 className="text-sm font-semibold text-slate-900">
                  {uiLang === 'bn' ? 'ইমেইল সাপোর্ট' : 'Email support'}
                </h2>
                <a
                  href={`mailto:${SUPPORT_EMAIL}`}
                  className="mt-0.5 block text-sm font-medium text-blue-700 hover:underline"
                >
                  {SUPPORT_EMAIL}
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3 border-t border-slate-200/70 pt-4">
              <GlassIcon icon={MessageSquare} tint="indigo" size="md" />
              <div>
                <h2 className="text-sm font-semibold text-slate-900">
                  {uiLang === 'bn' ? 'ক্রিয়েটর ফিডব্যাক' : 'Creator feedback'}
                </h2>
                <p className="mt-0.5 text-sm text-slate-600">
                  {uiLang === 'bn'
                    ? 'ট্যাগের মান বা নতুন কোনো ভাষা সম্পর্কে আপনার পরামর্শ পাঠান।'
                    : 'Let us know what workflows or improvements would help your channel most.'}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 border-t border-slate-200/70 pt-4">
              <GlassIcon icon={Clock} tint="emerald" size="md" />
              <div>
                <h2 className="text-sm font-semibold text-slate-900">
                  {uiLang === 'bn' ? 'উত্তরের সময়' : 'Response time'}
                </h2>
                <p className="mt-0.5 text-sm text-slate-600">
                  {uiLang === 'bn' ? '১–২ কর্মদিবসের মধ্যে' : '1–2 business days'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
