import fs from 'node:fs';
import path from 'node:path';

export interface BlogPost {
  order: number;
  title: string;
  slug: string;
  date: string;
  category: string;
  track: string;
  readingTime: string;
  summary: string;
  tags: string[];
  author: string;
  content: string;
}

function resolveBlogsDir(): string {
  const candidates = [
    path.resolve(process.cwd(), 'blogs'),
    path.resolve(process.cwd(), '../blogs'),
  ];
  for (const dir of candidates) {
    if (fs.existsSync(dir)) return dir;
  }
  throw new Error('Could not locate blogs directory');
}

function parseFrontmatter(raw: string): { data: Record<string, string | string[]>; content: string } {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/.exec(raw);
  if (!match) return { data: {}, content: raw };

  const data: Record<string, string | string[]> = {};
  for (const line of match[1].split(/\r?\n/)) {
    const idx = line.indexOf(':');
    if (idx === -1) continue;
    const key = line.slice(0, idx).trim();
    const val = line.slice(idx + 1).trim();
    if (val.startsWith('[') && val.endsWith(']')) {
      data[key] = val
        .slice(1, -1)
        .split(',')
        .map((s) => s.trim().replace(/^["']|["']$/g, ''))
        .filter(Boolean);
    } else {
      data[key] = val.replace(/^["']|["']$/g, '');
    }
  }
  return { data, content: match[2].trim() };
}

let cachedPosts: BlogPost[] | null = null;

export function getAllPosts(): BlogPost[] {
  // Read again on every request in development, so edits to a post show up.
  if (cachedPosts && process.env.NODE_ENV === 'production') return cachedPosts;
  const dir = resolveBlogsDir();
  const files = fs
    .readdirSync(dir)
    .filter((f) => /^\d{2}-.*\.md$/.test(f))
    .sort();

  cachedPosts = files.map((file) => {
    const order = parseInt(file.slice(0, 2), 10);
    const raw = fs.readFileSync(path.join(dir, file), 'utf8');
    const { data, content } = parseFrontmatter(raw);
    return {
      order,
      title: String(data.title ?? file),
      slug: String(data.slug ?? file.replace(/^\d{2}-|\.md$/g, '')),
      date: String(data.date ?? '2026-12-01'),
      category: String(data.category ?? 'Engineering'),
      track: String(data.track ?? 'Engineering'),
      readingTime: String(data.readingTime ?? '5 min read'),
      summary: String(data.summary ?? ''),
      tags: Array.isArray(data.tags) ? data.tags : [],
      author: String(data.author ?? 'Zaki Sheriff'),
      content,
    };
  });

  return cachedPosts;
}

export function getPostBySlug(slug: string): BlogPost | undefined {
  return getAllPosts().find((p) => p.slug === slug);
}

export function getAdjacentPosts(slug: string): { prev: BlogPost | null; next: BlogPost | null } {
  const posts = getAllPosts();
  const idx = posts.findIndex((p) => p.slug === slug);
  if (idx === -1) return { prev: null, next: null };
  return {
    prev: idx > 0 ? posts[idx - 1] : null,
    next: idx < posts.length - 1 ? posts[idx + 1] : null,
  };
}
