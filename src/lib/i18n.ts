// Two languages: English at /…, Ukrainian at /ua/…
// Words of the interface live here; texts of cases and the site live in content files
// (src/content/cases-ua/*.yaml, src/content/site/site-ua.yaml), editable in Pages CMS.
import { url } from './url';

export type Lang = 'en' | 'uk';
const base = import.meta.env.BASE_URL.replace(/\/$/, '');

/** Which language a page is in, from its address. */
export const langOf = (u: URL): Lang => (u.pathname.slice(base.length).startsWith('/ua/') ? 'uk' : 'en');

/** A link inside the site in the given language. path starts with '/', may carry ?query or #hash. */
export const href = (lang: Lang, path = '/') => url(lang === 'uk' ? '/ua' + path : path);

/** The same page in the other language. */
export const otherLang = (u: URL) => {
  const p = u.pathname.slice(base.length);
  return p.startsWith('/ua/') ? url(p.slice(3) || '/') : url('/ua' + p);
};

const dict = {
  en: {
    work: 'Work', about: 'About', contact: 'Contact', cv: 'CV', menu: 'Menu', close: 'Close',
    soundOn: 'on', soundOff: 'off', sound: 'Sound',
    brandCv: 'Brand CV', productCv: 'Product CV', cvBrand: 'CV Brand', cvProduct: 'CV Product',
    workShownFor: 'Work shown for', lensBrand: 'Brand', lensProduct: 'Product', lensAll: 'All',
    lookFor: 'What you might look for', allWork: 'All work', notes: 'Notes',
    sayHello: 'Say hello', shown: 'Shown', showAll: 'Show all',
    readCase: 'Read the case →', comingSoon: 'Case coming soon',
    quickAnswers: 'Quick answers', moreAnswers: 'More answers on About →',
    nextCase: 'Next case', imageToCome: 'Image to come', openFull: 'Open it full screen',
    sections: 'Sections', projects: 'Projects', home: 'Sasha Zolotarenko, home',
    aboutTitle: 'About', hi: 'Hi, I’m Sasha', aboutKyiv: 'About · Kyiv',
    quickFacts: 'Quick facts', forRecruiters: 'For recruiters', askedFirst: 'Answers to the questions I’m usually asked first.',
    contactTag: 'Contact', pdf: 'PDF',
    siteTitle: 'Sasha Zolotarenko — brand and product designer',
    siteDescription: 'Sasha Zolotarenko designs identities, and the systems that hold them up: inside apps, on sales pages, on paper.',
  },
  uk: {
    work: 'Роботи', about: 'Про мене', contact: 'Контакти', cv: 'CV', menu: 'Меню', close: 'Закрити',
    soundOn: 'увімк.', soundOff: 'вимк.', sound: 'Звук',
    brandCv: 'CV бренд', productCv: 'CV продукт', cvBrand: 'CV бренд', cvProduct: 'CV продукт',
    workShownFor: 'Показати роботи для', lensBrand: 'Бренд', lensProduct: 'Продукт', lensAll: 'Усі',
    lookFor: 'Що ви можете шукати', allWork: 'Усі роботи', notes: 'Нотатки',
    sayHello: 'Напишіть мені', shown: 'Показано', showAll: 'Показати всі',
    readCase: 'Читати кейс →', comingSoon: 'Кейс скоро буде',
    quickAnswers: 'Коротко', moreAnswers: 'Більше відповідей у «Про мене» →',
    nextCase: 'Наступний кейс', imageToCome: 'Зображення скоро буде', openFull: 'Відкрити на весь екран',
    sections: 'Розділи', projects: 'Проєкти', home: 'Саша Золотаренко, головна',
    aboutTitle: 'Про мене', hi: 'Привіт, я Саша', aboutKyiv: 'Про мене · Київ',
    quickFacts: 'Коротко про мене', forRecruiters: 'Для рекрутерів', askedFirst: 'Відповіді на те, що мене зазвичай питають першим.',
    contactTag: 'Контакти', pdf: 'PDF',
    siteTitle: 'Саша Золотаренко — бренд- і продакт-дизайнерка',
    siteDescription: 'Саша Золотаренко створює айдентики і системи, на яких вони тримаються: у застосунках, на сейлз-сторінках, на папері.',
  },
} as const;
export type Key = keyof typeof dict.en;
export const t = (lang: Lang, k: Key) => dict[lang][k];

/** Kinds and tags are stored in English; this is how they read in Ukrainian. */
const kindsUk: Record<string, string> = { Brand: 'Бренд', Product: 'Продукт', Print: 'Друк', Note: 'Нотатка', Case: 'Кейс' };
export const kindLabel = (lang: Lang, k: string) => (lang === 'uk' ? kindsUk[k] ?? k : k);
export const tagLabel = (lang: Lang, s: string, tags: { en: string; ua: string }[] = []) =>
  lang === 'uk' ? tags.find((x) => x.en === s)?.ua || s : s;
