// Content in the page's language: Ukrainian texts are laid over the English case,
// so photos, order and settings stay in one place.
import { getCollection, getEntry, type CollectionEntry } from 'astro:content';
import type { Lang } from './i18n';
import { slugify } from './md';

export type Case = { id: string; data: CollectionEntry<'cases'>['data'] };

const pick = <T,>(ua: T | undefined, en: T) => (ua === undefined || ua === null || (typeof ua === 'string' && !ua.trim()) || (Array.isArray(ua) && ua.length === 0) ? en : ua);

export const localize = (c: CollectionEntry<'cases'>, ua?: CollectionEntry<'casesUa'>): Case => {
  if (!ua) return { id: c.id, data: c.data };
  const u = ua.data, d = c.data;
  const blocks = d.blocks.map((b, i) => {
    const x = u.blocks[i];
    if (!x || (x.type && x.type !== b.type)) return b;
    const o: any = { ...b };
    // section links stay the same in both languages (from the English label)
    if ((b as any).label && !(b as any).anchor) o.anchor = slugify((b as any).label);
    for (const k of ['label', 'paragraphs', 'notes', 'title', 'text', 'caption', 'alt'] as const) if (k in b || x[k] !== undefined) o[k] = pick(x[k] as any, (b as any)[k]);
    if (b.type === 'section' && x.stats?.length) o.stats = b.stats.map((s, j) => ({ ...s, ...(x.stats![j] ?? {}) }));
    return o;
  });
  return {
    id: c.id,
    data: {
      ...d,
      title: pick(u.title, d.title), homeTitle: pick(u.homeTitle, d.homeTitle), stripTitle: pick(u.stripTitle, d.stripTitle),
      description: pick(u.description, d.description), hook: pick(u.hook, d.hook),
      facts: d.facts.map((f, i) => u.facts?.[i] ?? f),
      credits: pick(u.credits, d.credits),
      blocks,
    },
  };
};

export const getCases = async (lang: Lang, filter: (c: CollectionEntry<'cases'>) => boolean = () => true): Promise<Case[]> => {
  const cases = await getCollection('cases', filter);
  if (lang === 'en') return cases.map((c) => ({ id: c.id, data: c.data }));
  const ua = await getCollection('casesUa');
  return cases.map((c) => localize(c, ua.find((x) => x.id === c.id)));
};

export const getCase = async (lang: Lang, id: string): Promise<Case | undefined> => {
  const c = await getEntry('cases', id);
  if (!c) return undefined;
  return lang === 'en' ? { id: c.id, data: c.data } : localize(c, await getEntry('casesUa', id));
};

export const getSite = async (lang: Lang) => {
  const en = (await getEntry('site', 'main'))!.data;
  const ua = lang === 'uk' ? (await getEntry('siteUa', 'main'))?.data : undefined;
  return {
    ...en,
    intro: pick(ua?.intro, en.intro),
    introNote: pick(ua?.introNote, en.introNote),
    footer: pick(ua?.footer, en.footer),
    faq: pick(ua?.faq, en.faq),
    tags: ua?.tags ?? [],
  };
};
