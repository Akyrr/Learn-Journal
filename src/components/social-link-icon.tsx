import type { SimpleIcon } from "simple-icons";
import {
  siBluesky,
  siDevdotto,
  siDiscord,
  siGithub,
  siInstagram,
  siMedium,
  siReddit,
  siSpotify,
  siTelegram,
  siThreads,
  siTiktok,
  siTwitch,
  siX,
  siYoutube,
} from "simple-icons";

const DOMAIN_ICONS: Array<{ domains: string[]; icon: SimpleIcon; monochrome?: boolean }> = [
  { domains: ["github.com", "gist.github.com"], icon: siGithub, monochrome: true },
  { domains: ["instagram.com"], icon: siInstagram },
  { domains: ["t.me", "telegram.me", "telegram.org"], icon: siTelegram },
  { domains: ["discord.com", "discord.gg", "discordapp.com"], icon: siDiscord },
  { domains: ["x.com", "twitter.com"], icon: siX, monochrome: true },
  { domains: ["youtube.com", "youtu.be"], icon: siYoutube },
  { domains: ["reddit.com"], icon: siReddit },
  { domains: ["tiktok.com"], icon: siTiktok, monochrome: true },
  { domains: ["twitch.tv"], icon: siTwitch },
  { domains: ["spotify.com", "open.spotify.com"], icon: siSpotify },
  { domains: ["medium.com"], icon: siMedium, monochrome: true },
  { domains: ["dev.to"], icon: siDevdotto, monochrome: true },
  { domains: ["threads.net"], icon: siThreads, monochrome: true },
  { domains: ["bsky.app"], icon: siBluesky },
];

function matchBrandIcon(href: string): { icon: SimpleIcon; color: string } | null {
  try {
    const url = new URL(href);
    const host = url.hostname.toLowerCase().replace(/^www\./, "");
    const match = DOMAIN_ICONS.find((entry) =>
      entry.domains.some((domain) => host === domain || host.endsWith(`.${domain}`)),
    );
    if (!match) return null;
    return {
      icon: match.icon,
      // Dark brand colors (e.g. GitHub #181717, X #000000) become invisible in dark mode.
      color: match.monochrome ? "currentColor" : `#${match.icon.hex}`,
    };
  } catch {
    return null;
  }
}

export function SocialLinkIcon({ href }: { href: string }) {
  const brand = matchBrandIcon(href);

  if (brand) {
    return (
      <svg
        viewBox="0 0 24 24"
        className="h-4 w-4 shrink-0"
        fill={brand.color}
        aria-hidden
      >
        <path d={brand.icon.path} />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="currentColor" aria-hidden>
      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2Zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93Zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39Z" />
    </svg>
  );
}
