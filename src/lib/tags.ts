// The tags a visitor sees next to a case: the kind and at most two skills, skipping
// skills that only repeat what is already said (all tags still work in the filters).
const REDUNDANT: Record<string, (kind: string, skills: string[]) => boolean> = {
  'Product thinking': (kind) => kind === 'Product',
  'Design systems': (_k, skills) => skills.includes('Identity'),
};
export const shownTags = (kind: string, skills: string[], max = 2) =>
  [kind, ...skills.filter((s) => !REDUNDANT[s]?.(kind, skills)).slice(0, max)];
