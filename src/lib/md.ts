// Tiny text formatter for case copy: escapes HTML and turns [text](https://…) into links.
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// U+FE0E keeps ↗ a text arrow on iPhones (without it iOS draws an emoji)
const textArrows = (s: string) => s.replace(/([↗↘↙↖↔↕])(?!\uFE0E)/g, '$1\uFE0E');
export const md = (s: string) =>
  textArrows(esc(s)).replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, (_, t, u) => `<a href="${u}" target="_blank" rel="noopener">${t}</a>`);
export const paras = (s: string) => s.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
export const slugify = (s: string) => s.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
