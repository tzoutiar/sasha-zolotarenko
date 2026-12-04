import { defineCollection, z } from 'astro:content';
import { glob, file } from 'astro/loaders';

/*
  Every case is one YAML file in src/content/cases/.
  Pages CMS edits these files through forms (see .pages.yml).
*/

const cases = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/cases' }),
  schema: ({ image }) => {
    // A photo cell on the opening, positioned on the 1379 × 800 stage (Figma px).
    const cell = z.object({
      image: image().optional(),
      // Optional looping video laid over the photo; box in % of the cell
      video: z.string().optional(),
      videoBox: z.object({ x: z.number(), y: z.number(), w: z.number(), radius: z.string().default('0') }).optional(),
      // on the 12-column grid (see src/lib/grid.ts) …
      phone: z.boolean().default(true), // false = not on the phone cover (phones show up to 6, in list order)
      row: z.coerce.number().optional(), // 1 = top, 2 = bottom
      col: z.coerce.number().optional(), // first column, 1–12
      span: z.coerce.number().optional(), // width in columns, 2–12
      height: z.coerce.number().optional(), // px on the Figma stage, default 263
      shift: z.coerce.number().optional(), // move up (−) or down (+), px
      // … or exact Figma px on the 1379 × 800 stage
      x: z.number().optional(),
      y: z.number().optional(),
      w: z.number().optional(),
      h: z.number().optional(),
      alt: z.string().default(''),
    });

    const block = z.discriminatedUnion('type', [
      // Big section with a label on the left: Problem, Decisions, Result…
      z.object({
        type: z.literal('section'),
        label: z.string().optional(), // empty = text without a heading
        paragraphs: z.array(z.string()).default([]),
        stats: z.array(z.object({ label: z.string(), value: z.string(), big: z.boolean().default(false) })).default([]), // rows in Result; big = the value in large serif
        notes: z.array(z.string()).default([]),
        anchor: z.string().optional(),
      }),
      // Numbered step: "01 Two ideas in one sign." + text
      z.object({
        type: z.literal('step'),
        number: z.coerce.string(),
        title: z.string(),
        text: z.string(), // a blank line starts a new paragraph; [link text](https://…) makes a link
        label: z.string().optional(), // a section heading shown on the left, e.g. "Decisions"
        anchor: z.string().optional(),
        notes: z.array(z.string()).default([]),
      }),
      // One image or video per screen, in its own proportions
      z.object({
        type: z.literal('figure'),
        image: image().optional(),
        video: z.string().optional(),
        embed: z.string().optional(), // a live page shown inside the figure (e.g. the Maisternia demo)
        caption: z.string().default(''),
        alt: z.string().default(''),
        ratio: z.number().optional(), // width / height, used while the image is missing
      }),
      // A sheet of tracing paper with text on it, e.g. "What I cut"
      z.object({
        type: z.literal('paper'),
        label: z.string(),
        paragraphs: z.array(z.string()).default([]),
        anchor: z.string().optional(),
      }),
    ]);

    return z.object({
      number: z.coerce.string(), // case folder number in Figma, e.g. "05"
      order: z.number(), // position on Home and Work index
      orderBrand: z.number().optional(), // position when the page is opened for Brand (?for=brand); empty = after the numbered ones
      orderProduct: z.number().optional(), // the same for Product (?for=product)
      ready: z.boolean().default(false), // false = listed, but the page isn't built yet
      hidden: z.boolean().default(false), // true = not shown anywhere yet
      kind: z.enum(['Brand', 'Product', 'Print', 'Note']),
      // also listed under these kinds in Work (e.g. a brand case with merch also under Print)
      alsoKinds: z.array(z.enum(['Brand', 'Product', 'Print', 'Note'])).default([]),
      skills: z.array(z.string()).default([]),
      year: z.number().optional(),
      title: z.string(), // big title on the opening
      homeTitle: z.string(), // title under the cover on Home
      stripTitle: z.string().optional(), // small title in the sticky strip
      description: z.string().default(''),
      hook: z.string().default(''), // text on the hover paper on Home
      facts: z.array(z.object({ label: z.string(), value: z.string() })).default([]),
      cover: image().optional(),
      coverVideo: z.string().optional(), // a looping MP4 played over the cover on Home (the cover stays as its first frame)
      opening: z.array(cell).default([]),
      blocks: z.array(block).default([]),
      credits: z.string().optional(),
      next: z.string().optional(), // slug of the next case
    });
  },
});

const site = defineCollection({
  loader: file('./src/content/site/site.yaml'),
  schema: z.object({
    intro: z.string(),
    introNote: z.string().optional(), // a small italic line under the intro, like a margin note
    footer: z.string(),
    email: z.string(),
    links: z.array(z.object({ label: z.string(), url: z.string() })),
    cv: z.object({ brand: z.string(), product: z.string() }),
    // "What you might look for": the tags, in the order shown. A tag appears only if some case has it.
    // Order of the cases on Home, and for links sent with ?for=brand / ?for=product (file names; the rest follow)
    homeOrder: z.array(z.string()).default([]),
    brandOrder: z.array(z.string()).default([]),
    productOrder: z.array(z.string()).default([]),
    lookFor: z.array(z.string()).default(['Identity', 'Product thinking', 'Design systems', 'UX & flows', 'Web & sales pages', 'Presentations', 'Packaging', 'Merch', 'Editorial', 'Motion', 'Art direction', 'Workflow & AI']),
    faq: z.array(z.object({ q: z.string(), a: z.string(), home: z.boolean().default(false) })),
  }),
});

/*
  Ukrainian texts. One file per case in src/content/cases-ua/ with the same name as the
  English one. It holds only words: photos, order and settings come from the English file.
  Blocks are matched by position; a field left empty falls back to English.
*/
const uaBlock = z.object({
  type: z.string().optional(),
  label: z.string().optional(),
  paragraphs: z.array(z.string()).optional(),
  notes: z.array(z.string()).optional(),
  stats: z.array(z.object({ label: z.string(), value: z.string() })).optional(),
  title: z.string().optional(),
  text: z.string().optional(),
  caption: z.string().optional(),
  alt: z.string().optional(),
});
const casesUa = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/cases-ua' }),
  schema: z.object({
    title: z.string().optional(),
    homeTitle: z.string().optional(),
    stripTitle: z.string().optional(),
    description: z.string().optional(),
    hook: z.string().optional(),
    facts: z.array(z.object({ label: z.string(), value: z.string() })).optional(),
    blocks: z.array(uaBlock).default([]),
    credits: z.string().optional(),
  }),
});
const siteUa = defineCollection({
  loader: file('./src/content/site/site-ua.yaml'),
  schema: z.object({
    intro: z.string().optional(),
    introNote: z.string().optional(),
    footer: z.string().optional(),
    faq: z.array(z.object({ q: z.string(), a: z.string(), home: z.boolean().default(false) })).optional(),
    // how each tag of "What you might look for" reads in Ukrainian
    tags: z.array(z.object({ en: z.string(), ua: z.string() })).default([]),
  }),
});

export const collections = { cases, site, casesUa, siteUa };
