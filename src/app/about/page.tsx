import type { Metadata } from "next";
import Link from "next/link";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { ABOUT } from "@/lib/about";

export const metadata: Metadata = {
  title: "About — Learn Journal",
  description: ABOUT.subtitle,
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
        {ABOUT.subtitle ? (
          <p className="m3-body-medium text-on-surface-variant">{ABOUT.subtitle}</p>
        ) : null}
      </header>

      <div className="rounded-m bg-surface-container p-6">
        <div className="markdown-body">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>{ABOUT.markdown}</ReactMarkdown>
        </div>
      </div>

      {ABOUT.links.length > 0 ? (
        <div className="flex flex-wrap items-center gap-2">
          {ABOUT.links.map((item) => (
            <a
              key={item.href}
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
              className="m3-label-large inline-flex h-10 items-center gap-1.5 rounded-full border border-outline px-5 text-primary transition-colors hover:bg-primary/8"
            >
              {item.label}
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden>
                <path d="M14 3v2h3.59l-9.83 9.83 1.41 1.41L19 6.41V10h2V3h-7Zm5 16H5V5h7V3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7h-2v7Z" />
              </svg>
            </a>
          ))}
        </div>
      ) : null}
    </article>
  );
}
