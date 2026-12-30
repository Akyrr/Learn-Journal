import { neon } from "@neondatabase/serverless";
import type { CardColor } from "@/lib/card-colors";

export type Entry = {
  id: string;
  title: string;
  content: string;
  entry_date: string; // YYYY-MM-DD
  card_color: CardColor;
  created_at: string;
  updated_at: string;
};

function client(): {
  query: (text: string, params?: unknown[]) => Promise<unknown[]>;
} {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set — add your Neon connection string");
  return neon(url) as unknown as ReturnType<typeof client>;
}

async function query<T>(text: string, params: unknown[] = []): Promise<T[]> {
  const rows = await client().query(text, params);
  return rows as T[];
}

export async function listEntries(opts: { q?: string; date?: string } = {}): Promise<Entry[]> {
  const where: string[] = [];
  const params: unknown[] = [];
  if (opts.q) {
    params.push(`%${opts.q}%`);
    where.push(`(title ILIKE $${params.length} OR content ILIKE $${params.length})`);
  }
  if (opts.date) {
    params.push(opts.date);
    where.push(`entry_date = $${params.length}`);
  }
  const sql = `
    SELECT id, title, LEFT(content, 400) AS content, entry_date::text AS entry_date, card_color, created_at, updated_at
    FROM entries
    ${where.length ? `WHERE ${where.join(" AND ")}` : ""}
    ORDER BY entry_date DESC, created_at DESC
    LIMIT 200`;
  return query<Entry>(sql, params);
}

export async function getEntry(id: string): Promise<Entry | null> {
  const rows = await query<Entry>(
    "SELECT id, title, content, entry_date::text AS entry_date, card_color, created_at, updated_at FROM entries WHERE id = $1",
    [id],
  );
  return rows[0] ?? null;
}

export async function createEntry(data: {
  title: string;
  content: string;
  entry_date: string;
  card_color?: CardColor;
}): Promise<Entry> {
  const rows = await query<Entry>(
    `INSERT INTO entries (title, content, entry_date, card_color)
     VALUES ($1, $2, $3, $4)
     RETURNING id, title, content, entry_date::text AS entry_date, card_color, created_at, updated_at`,
    [data.title, data.content, data.entry_date, data.card_color ?? "default"],
  );
  return rows[0];
}

export async function updateEntry(
  id: string,
  data: { title?: string; content?: string; entry_date?: string; card_color?: CardColor },
): Promise<Entry | null> {
  const rows = await query<Entry>(
    `UPDATE entries
     SET title = COALESCE($2, title),
         content = COALESCE($3, content),
         entry_date = COALESCE($4, entry_date),
         card_color = COALESCE($5, card_color),
         updated_at = now()
     WHERE id = $1
     RETURNING id, title, content, entry_date::text AS entry_date, card_color, created_at, updated_at`,
    [id, data.title ?? null, data.content ?? null, data.entry_date ?? null, data.card_color ?? null],
  );
  return rows[0] ?? null;
}

export async function deleteEntry(id: string): Promise<boolean> {
  const rows = await query<{ id: string }>("DELETE FROM entries WHERE id = $1 RETURNING id", [id]);
  return rows.length > 0;
}

export type PasskeyRecord = {
  id: string;
  public_key: string;
  counter: number;
  transports: string[];
  device_name: string;
  created_at: string;
};

type RawPasskeyRow = Omit<PasskeyRecord, "counter"> & { counter: string | number };

function normalizePasskey(row: RawPasskeyRow): PasskeyRecord {
  return { ...row, counter: Number(row.counter) };
}

export async function listPasskeys(): Promise<PasskeyRecord[]> {
  const rows = await query<RawPasskeyRow>(
    "SELECT id, public_key, counter, transports, device_name, created_at FROM passkeys ORDER BY created_at ASC",
  );
  return rows.map(normalizePasskey);
}

export async function getPasskey(id: string): Promise<PasskeyRecord | null> {
  const rows = await query<RawPasskeyRow>(
    "SELECT id, public_key, counter, transports, device_name, created_at FROM passkeys WHERE id = $1",
    [id],
  );
  return rows[0] ? normalizePasskey(rows[0]) : null;
}

export async function countPasskeys(): Promise<number> {
  const rows = await query<{ count: string | number }>("SELECT COUNT(*) AS count FROM passkeys");
  return Number(rows[0]?.count ?? 0);
}

export async function createPasskey(data: {
  id: string;
  public_key: string;
  counter: number;
  transports: string[];
  device_name: string;
}): Promise<PasskeyRecord> {
  const rows = await query<RawPasskeyRow>(
    `INSERT INTO passkeys (id, public_key, counter, transports, device_name)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id, public_key, counter, transports, device_name, created_at`,
    [data.id, data.public_key, data.counter, data.transports, data.device_name],
  );
  return normalizePasskey(rows[0]);
}

export async function updatePasskeyCounter(id: string, counter: number): Promise<void> {
  await query("UPDATE passkeys SET counter = $2 WHERE id = $1", [id, counter]);
}
