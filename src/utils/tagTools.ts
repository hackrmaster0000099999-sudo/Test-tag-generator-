export const STUDIO_CHAR_LIMIT = 500;
export const RECOMMENDED_HASHTAG_LIMIT = 15;

export function isAllowedScript(value: string): boolean {
  return !/[^\u0980-\u09FF\u0020-\u007E\u200C\u200D।–—’‘“”]/.test(value);
}

/**
 * Normalizes a hashtag while preserving Unicode combining marks (\p{M})
 * so Bengali vowel signs / matras (া, ি, ী, ু, ূ, ে, ৈ, ো, ৌ, ্, ঁ) stay intact.
 */
export function normalizeHashtag(raw: string): string {
  const trimmed = raw.trim().replace(/^#+/, '').replace(/\s+/g, '');
  const cleaned = trimmed.replace(/[^\p{L}\p{M}\p{N}_]/gu, '');
  if (!cleaned || !isAllowedScript(cleaned)) return '';
  return `#${cleaned.slice(0, 60)}`;
}

export function normalizeStudioTag(raw: string): string {
  const cleaned = raw
    .trim()
    .replace(/^#+/, '')
    .replace(/[,;|]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned || !isAllowedScript(cleaned)) return '';
  return cleaned.slice(0, 60);
}

export function dedupeCaseInsensitive(items: string[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const item of items) {
    const key = item.trim().toLowerCase();
    if (!key || seen.has(key)) continue;
    seen.add(key);
    result.push(item.trim());
  }
  return result;
}

export function toCamelCaseHashtag(tag: string): string {
  const raw = tag.replace(/^#+/, '');
  if (!raw) return '';
  // Preserve Bengali strings verbatim since they have no letter casing
  if (/[\u0980-\u09FF]/.test(raw) && !/[A-Za-z]/.test(raw)) {
    return `#${raw}`;
  }
  const transformed = raw
    .split(/([_\s]+)/)
    .map((part) => {
      if (/^[A-Za-z]/.test(part)) {
        return part.charAt(0).toUpperCase() + part.slice(1);
      }
      return part;
    })
    .join('')
    .replace(/[\s_]+/g, '');
  return `#${transformed}`;
}

export function countStudioChars(studioTags: string[]): number {
  if (studioTags.length === 0) return 0;
  return studioTags.join(', ').length;
}

export function parseManualInput(raw: string): string[] {
  return raw
    .split(/[,;\n]+/)
    .map((token) => token.trim())
    .filter(Boolean);
}

export function buildDescriptionBlock(
  prompt: string,
  intentSummary: string,
  titleSuggestions: string[],
  hashtags: string[],
): string {
  const headline =
    (titleSuggestions[0] && titleSuggestions[0].trim()) ||
    prompt.trim().split('\n')[0].slice(0, 96);
  const summaryLine = intentSummary.trim();
  const topHashtags = hashtags.slice(0, RECOMMENDED_HASHTAG_LIMIT).join(' ');

  const parts = [headline];
  if (summaryLine) {
    parts.push('', summaryLine);
  }
  if (topHashtags) {
    parts.push('', topHashtags);
  }
  return parts.join('\n').trim();
}

export function downloadTextFile(filename: string, content: string, mime = 'text/plain;charset=utf-8'): void {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function buildTxtExport(hashtags: string[], studioTags: string[], description: string): string {
  return [
    'HASHTAGS',
    hashtags.join(' '),
    '',
    'YOUTUBE STUDIO TAGS',
    studioTags.join(', '),
    '',
    'DESCRIPTION BLOCK',
    description,
  ].join('\n');
}

export function escapeCsvCell(value: string): string {
  const safe = value.replace(/"/g, '""');
  return `"${safe}"`;
}

export function buildCsvExport(hashtags: string[], studioTags: string[]): string {
  const rows = [['type', 'value'].map(escapeCsvCell).join(',')];
  for (const tag of hashtags) {
    rows.push([escapeCsvCell('hashtag'), escapeCsvCell(tag)].join(','));
  }
  for (const tag of studioTags) {
    rows.push([escapeCsvCell('studio_tag'), escapeCsvCell(tag)].join(','));
  }
  return rows.join('\n');
}

export function formatNumberForLang(value: number, lang: 'bn' | 'en'): string {
  if (lang === 'en') return String(value);
  const bnDigits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  return String(value).replace(/\d/g, (d) => bnDigits[Number(d)] ?? d);
}
