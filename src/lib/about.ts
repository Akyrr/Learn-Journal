export type AboutLink = {
  label: string;
  href: string;
};

export const ABOUT = {
  title: "About",
  links: [
    { label: "GitHub", href: "https://github.com/Akyrr" },
    { label: "Instagram", href: "https://www.instagram.com/akhyrb_a" },
    { label: "Telegram", href: "https://t.me/Akyrror" },
    { label: "Discord", href: "https://discord.com/users/1088941702997348433" },
  ] satisfies AboutLink[],
  markdown: `Hi! Welcome to **Learn Journal**, a personal space where I write down things I learn each day.
  
  This website exist because I always wanted a personal place where I could pour all things I learned each day rather than telling my friends  what I've discovered, or post it up on story or notes on Instagram or something.
  
  And also it helped me to explore more about web development, designing UI/UX, security, and helped me get better at typing.`,
};
