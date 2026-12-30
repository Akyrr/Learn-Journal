"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button, TextArea, TextField } from "@/components/ui";
import {
  CARD_BACKGROUNDS,
  CARD_SOLID_COLORS,
  DEFAULT_CARD_COLOR,
  type CardColor,
} from "@/lib/card-colors";
import type { Entry } from "@/lib/db";

function today(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function EntryForm({ entry, heading }: { entry?: Entry; heading?: string }) {
  const router = useRouter();
  const [title, setTitle] = useState(entry?.title ?? "");
  const [date, setDate] = useState(entry?.entry_date ?? today());
  const [cardColor, setCardColor] = useState<CardColor>(entry?.card_color ?? DEFAULT_CARD_COLOR);
  const [content, setContent] = useState(entry?.content ?? "");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!title.trim()) {
      setError("Title is required");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch(entry ? `/api/entries/${entry.id}` : "/api/entries", {
        method: entry ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, content, entry_date: date, card_color: cardColor }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error ?? `Something went wrong (${res.status})`);
        return;
      }
      const id = entry ? entry.id : data.entry?.id;
      router.push(`/entry/${id}`);
      router.refresh();
    } catch {
      setError("Network error — are you online?");
    } finally {
      setSaving(false);
    }
  }

  const actions = (
    <div className="flex gap-2">
      <Button type="submit" disabled={saving}>
        {saving ? "Saving…" : entry ? "Save changes" : "Create entry"}
      </Button>
      <Button
        type="button"
        variant="text"
        onClick={() => router.back()}
        disabled={saving}
      >
        Cancel
      </Button>
    </div>
  );

  return (
    <form onSubmit={submit} className="flex flex-col gap-5">
      {heading ? (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="m3-headline-small text-on-surface">{heading}</h1>
          {actions}
        </div>
      ) : null}
      <TextField
        label="Title"
        name="title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="What did you learn?"
        required
        autoFocus
      />
      <TextField
        label="Date"
        name="entry_date"
        type="date"
        value={date}
        onChange={(e) => setDate(e.target.value)}
        required
        className="max-w-52"
      />
      <fieldset className="flex flex-col gap-3">
        <legend className="sr-only">Card appearance</legend>
        <div className="flex flex-wrap items-center gap-2.5">
          {CARD_SOLID_COLORS.map((option) => {
            const selected = cardColor === option.key;
            return (
              <button
                key={option.key}
                type="button"
                aria-label={option.label}
                aria-pressed={selected}
                title={option.label}
                onClick={() => setCardColor(option.key)}
                className="rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
              >
                <span
                  data-color={option.key === "default" ? undefined : option.key}
                  className={`note-card inline-flex h-8 w-8 items-center justify-center rounded-full transition-transform ${
                    selected
                      ? "scale-105 ring-2 ring-primary ring-offset-2 ring-offset-surface"
                      : "ring-1 ring-outline-variant/80 hover:scale-105"
                  }`}
                >
                  {selected ? (
                    <svg
                      viewBox="0 0 24 24"
                      className="h-4 w-4 text-on-surface"
                      fill="currentColor"
                      aria-hidden
                    >
                      <path d="m9.55 17.3-4.6-4.6 1.4-1.4 3.2 3.2 7.1-7.1 1.4 1.4-8.5 8.5Z" />
                    </svg>
                  ) : null}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {CARD_BACKGROUNDS.map((option) => {
            const selected = cardColor === option.key;
            return (
              <button
                key={option.key}
                type="button"
                aria-label={option.label}
                aria-pressed={selected}
                title={option.label}
                onClick={() => setCardColor(option.key)}
                className="rounded-s focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
              >
                <span
                  style={{ backgroundImage: `url("${option.image}")` }}
                  className={`inline-flex h-9 w-12 items-center justify-center rounded-s bg-cover bg-center transition-transform ${
                    selected
                      ? "scale-105 ring-2 ring-primary ring-offset-2 ring-offset-surface"
                      : "ring-1 ring-outline-variant/80 hover:scale-105"
                  }`}
                >
                  {selected ? (
                    <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-surface/85 text-on-surface">
                      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="currentColor" aria-hidden>
                        <path d="m9.55 17.3-4.6-4.6 1.4-1.4 3.2 3.2 7.1-7.1 1.4 1.4-8.5 8.5Z" />
                      </svg>
                    </span>
                  ) : null}
                </span>
              </button>
            );
          })}
        </div>
      </fieldset>
      <TextArea
        label="Notes (Markdown is supported)"
        name="content"
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="# What I learned&#10;&#10;Write it in your own words..."
        rows={16}
        className="font-mono"
      />
      {error ? (
        <p role="alert" className="m3-body-medium rounded-s bg-error-container px-4 py-3 text-on-error-container">
          {error}
        </p>
      ) : null}
      {!heading ? actions : null}
    </form>
  );
}
