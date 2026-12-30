export type AboutLink = {
  label: string;
  href: string;
};

export const ABOUT = {
  title: "About",
  subtitle: "A little context behind this journal.",
  links: [
    { label: "GitHub", href: "https://github.com/username" },
    { label: "Website", href: "https://example.com" },
  ] satisfies AboutLink[],
  markdown: `Hi! Welcome to **Learn Journal** — a personal space where I write down things I learn each day.

### Why this exists

Writing things down helps me remember what I've studied, spot gaps in my understanding, and track progress over time. Keeping it public makes it easy to revisit from anywhere.

### Currently exploring

- Web development & backend fundamentals
- Application security & authentication
- Clean, minimal UI design

---

*Edit this page anytime in \`src/lib/about.ts\`.*`,
};
