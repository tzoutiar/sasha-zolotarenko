// Links that respect the site's base path (/sasha-zolotarenko/).
const base = import.meta.env.BASE_URL.replace(/\/$/, '');
export const url = (path = '/') => base + (path.startsWith('/') ? path : '/' + path);

export const lensOf = (kind: string) =>
  kind === 'Product' ? ['product'] : kind === 'Note' ? ['brand', 'product'] : ['brand'];
