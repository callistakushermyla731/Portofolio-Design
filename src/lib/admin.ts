import "server-only";
import { randomUUID } from "node:crypto";
import { getDatabase } from "@/lib/database";
import { categories, type Category, type Certificate, type Media, type Project } from "@/lib/types";

export class DatabaseNotConfiguredError extends Error {
  constructor() {
    super("Database belum terhubung. Atur SUPABASE_DATABASE_URL di lingkungan server.");
  }
}

function db() {
  const connection = getDatabase();
  if (!connection) throw new DatabaseNotConfiguredError();
  return connection;
}

export function slugify(value: string) {
  const slug = value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 72);
  return slug || "karya";
}

function asString(value: unknown, max = 500) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function asOptionalString(value: unknown, max = 500) {
  const text = asString(value, max);
  return text || undefined;
}

export function isSafeMediaSrc(src: string) {
  return /^\/[A-Za-z0-9/_\-.%]+$/.test(src) || /^https?:\/\/[^\s"'<>]+$/i.test(src);
}

function cleanMedia(value: unknown, fallbackAlt: string): Media[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((raw): Media | null => {
      const item = raw as Record<string, unknown>;
      const src = asString(item?.src, 1000);
      if (!src || !isSafeMediaSrc(src)) return null;
      const kind: "image" | "video" = item.kind === "video" ? "video" : "image";
      const poster = asString(item.poster, 1000);
      return {
        src,
        alt: asString(item.alt, 300) || fallbackAlt,
        kind,
        ...(poster && isSafeMediaSrc(poster) ? { poster } : {}),
      };
    })
    .filter((item): item is Media => item !== null)
    .slice(0, 24);
}

export function normalizeCertificateRow(row: Record<string, unknown>): Certificate {
  const data = (row.data || {}) as Partial<Certificate>;
  return {
    id: String(row.id ?? data.id ?? ""),
    title: asString(data.title),
    issuer: asOptionalString(data.issuer, 200),
    date: asOptionalString(data.date, 80),
    image: asString(data.image, 1000),
    published: Boolean(row.published ?? data.published ?? true),
    order: Number(row.sort_order ?? data.order ?? 100) || 100,
  };
}

function normalizeProjectRow(row: Record<string, unknown>): Project {
  const data = (row.data || {}) as Partial<Project>;
  return {
    ...(data as Project),
    id: String(row.id),
    slug: String(row.slug),
    published: Boolean(row.published),
    order: Number(row.sort_order) || 0,
  };
}

export async function listAllProjects(): Promise<Project[]> {
  const rows = await db()`select id, slug, published, sort_order, data from portfolio.projects order by sort_order asc, id asc`;
  return rows.map(row => normalizeProjectRow(row as Record<string, unknown>));
}

export async function listAllCertificates(): Promise<Certificate[]> {
  const rows = await db()`select id, published, sort_order, data from portfolio.certificates order by sort_order asc, id asc`;
  return rows.map(row => normalizeCertificateRow(row as Record<string, unknown>));
}

export async function saveProject(input: unknown): Promise<Project> {
  const raw = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;
  const sql = db();
  const id = asString(raw.id, 80);
  const existingRows = id
    ? await sql`select id, slug, published, sort_order, data from portfolio.projects where id = ${id} limit 1`
    : [];
  const existing = existingRows[0] ? normalizeProjectRow(existingRows[0] as Record<string, unknown>) : null;

  const title = asString(raw.title, 200);
  if (!title) throw new Error("Judul karya wajib diisi.");

  const category = (categories as readonly string[]).includes(asString(raw.category))
    ? (asString(raw.category) as Category)
    : "Other Creative Works";
  const media = cleanMedia(raw.media, title);
  if (media.length === 0) throw new Error("Tambahkan minimal satu gambar atau video karya.");

  const tools = Array.isArray(raw.tools)
    ? raw.tools.map(tool => asString(tool, 60)).filter(Boolean).slice(0, 20)
    : asString(raw.tools, 300).split(",").map(tool => tool.trim()).filter(Boolean).slice(0, 20);

  const nextId = existing?.id || `p-${randomUUID()}`;
  let slug = existing?.slug || slugify(asString(raw.slug, 100) || title);
  const clashes = await sql`select slug from portfolio.projects where id <> ${nextId} and slug like ${slug + "%"}`;
  const taken = new Set(clashes.map(row => String(row.slug)));
  if (taken.has(slug)) {
    let n = 2;
    while (taken.has(`${slug}-${n}`)) n += 1;
    slug = `${slug}-${n}`;
  }

  let order = Number(raw.order);
  if (!Number.isFinite(order)) {
    if (existing) order = existing.order;
    else {
      const [maxRow] = await sql`select coalesce(max(sort_order), 0)::int as max from portfolio.projects`;
      order = Number(maxRow?.max || 0) + 1;
    }
  }

  const project: Project = {
    id: nextId,
    title,
    slug,
    category,
    source: asString(raw.source, 120) || "Personal Project",
    organization: asOptionalString(raw.organization, 200),
    year: asOptionalString(raw.year, 40),
    role: asOptionalString(raw.role, 200),
    tools: tools.length ? tools : undefined,
    description: asOptionalString(raw.description, 4000),
    objective: asOptionalString(raw.objective, 2000),
    process: asOptionalString(raw.process, 2000),
    result: asOptionalString(raw.result, 2000),
    media,
    featured: Boolean(raw.featured),
    published: raw.published === undefined ? (existing?.published ?? true) : Boolean(raw.published),
    order: Math.round(order),
  };

  await sql`
    insert into portfolio.projects (id, slug, published, sort_order, data, updated_at)
    values (${project.id}, ${project.slug}, ${project.published}, ${project.order}, ${sql.json(project)}, now())
    on conflict (id) do update set
      slug = excluded.slug,
      published = excluded.published,
      sort_order = excluded.sort_order,
      data = excluded.data,
      updated_at = now()
  `;
  return project;
}

export async function removeProject(id: string) {
  if (!id) throw new Error("ID karya tidak ditemukan.");
  await db()`delete from portfolio.projects where id = ${id}`;
}

export async function saveCertificate(input: unknown): Promise<Certificate> {
  const raw = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;
  const sql = db();
  const id = asString(raw.id, 80);
  const existingRows = id
    ? await sql`select id, published, sort_order, data from portfolio.certificates where id = ${id} limit 1`
    : [];
  const existing = existingRows[0] ? normalizeCertificateRow(existingRows[0] as Record<string, unknown>) : null;

  const title = asString(raw.title, 200);
  if (!title) throw new Error("Judul sertifikat wajib diisi.");
  const image = asString(raw.image, 1000);
  if (!image || !isSafeMediaSrc(image)) throw new Error("Gambar sertifikat wajib diisi (unggah berkas atau tempel URL).");

  let order = Number(raw.order);
  if (!Number.isFinite(order)) {
    if (existing) order = existing.order;
    else {
      const [maxRow] = await sql`select coalesce(max(sort_order), 0)::int as max from portfolio.certificates`;
      order = Number(maxRow?.max || 0) + 1;
    }
  }

  const certificate: Certificate = {
    id: existing?.id || `c-${randomUUID()}`,
    title,
    issuer: asOptionalString(raw.issuer, 200),
    date: asOptionalString(raw.date, 80),
    image,
    published: raw.published === undefined ? (existing?.published ?? true) : Boolean(raw.published),
    order: Math.round(order),
  };

  await sql`
    insert into portfolio.certificates (id, published, sort_order, data, updated_at)
    values (${certificate.id}, ${certificate.published}, ${certificate.order}, ${sql.json(certificate)}, now())
    on conflict (id) do update set
      published = excluded.published,
      sort_order = excluded.sort_order,
      data = excluded.data,
      updated_at = now()
  `;
  return certificate;
}

export async function removeCertificate(id: string) {
  if (!id) throw new Error("ID sertifikat tidak ditemukan.");
  await db()`delete from portfolio.certificates where id = ${id}`;
}

const ALLOWED_MEDIA_TYPES = new Map([
  ["image/jpeg", "jpg"],
  ["image/png", "png"],
  ["image/webp", "webp"],
  ["image/gif", "gif"],
  ["image/avif", "avif"],
]);

export function mediaExtension(mime: string) {
  return ALLOWED_MEDIA_TYPES.get(mime);
}

export async function saveMedia(mime: string, bytes: Buffer) {
  const id = `m-${randomUUID()}`;
  await db()`insert into portfolio.media (id, mime, size, bytes) values (${id}, ${mime}, ${bytes.length}, ${bytes})`;
  return { id, url: `/api/media/${id}`, size: bytes.length, mime };
}

export async function getMedia(id: string) {
  if (!/^m-[a-f0-9-]{36}$/i.test(id)) return null;
  const rows = await db()`select mime, size, bytes from portfolio.media where id = ${id} limit 1`;
  const row = rows[0];
  if (!row) return null;
  return { mime: String(row.mime), size: Number(row.size), bytes: row.bytes as Buffer };
}
