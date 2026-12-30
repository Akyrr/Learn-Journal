import type { Metadata } from "next";
import Link from "next/link";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { SocialLinkIcon } from "@/components/social-link-icon";
import { ABOUT } from "@/lib/about";

const subtitle = "subtitle" in ABOUT && typeof ABOUT.subtitle === "string" ? ABOUT.subtitle : undefined;

export const metadata: Metadata = {
  title: "About",
  description: subtitle ?? "About Learn Journal and its author.",
};

export default function AboutPage() {
  return (
    <article className="flex flex-col gap-6">
      <div>
        <Link
          href="/"
          className="m3-label-large inline-flex h-10 items-center gap-1 rounded-full px-3 text-primary transition-colors hover:bg-primary/8"
        >
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden>
            <path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2Z" />
          </svg>
          All entries
        </Link>
      </div>

      <header className="flex flex-col gap-1">
        <h1 className="m3-headline-small text-on-surface">{ABOUT.title}</h1>
        {subtitle ? <p className="m3-body-medium text-on-surface-variant">{subtitle}</p> : null}
      </header>

      <div className="markdown-body">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>{ABOUT.markdown}</ReactMarkdown>
      </div>

      {ABOUT.links.length > 0 ? (
        <div className="flex flex-col items-start gap-2.5">
          {ABOUT.links.map((item) => (
            <a
              key={item.href}
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
              className="m3-body-medium inline-flex items-center gap-2.5 py-1 text-on-surface transition-colors hover:text-primary"
            >
              <SocialLinkIcon href={item.href} />
              <span>{item.label}</span>
            </a>
          ))}
        </div>
      ) : null}
    </article>
  );
}
