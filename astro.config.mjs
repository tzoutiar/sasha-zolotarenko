// @ts-check
import { defineConfig } from 'astro/config';

// Address: https://tzoutiar.github.io/sasha-zolotarenko/
// If the repository is renamed to "tzoutiar.github.io", set base to '/'.
export default defineConfig({
  site: 'https://tzoutiar.github.io',
  base: '/sasha-zolotarenko',
  trailingSlash: 'always',
  image: {
    // Figures are exported at 2x of the 1015 px column.
    layout: 'constrained',
  },
});
