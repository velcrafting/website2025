import path from "node:path";
import {loadMDX} from "@/lib/mdx";
import type {Frontmatter} from "@/types/content";
// Load all blog posts (publicly visible only — drafts and future items
// must never appear in list, detail, related, sitemap, or any other
// public surface).
export async function loadAllBlogPosts() {
  const base = path.join(process.cwd(), "src", "content", "blog");
  let pillars: string[] = [];
  try {
    pillars = await fs_readdir(base);
  } catch {
    return [];
  }

  const allDocs: Array<{
    slug: string;
    pillar: string;
    frontmatter: Frontmatter;
    content: string;
  }> = [];

  for (const pillar of pillars) {
    const pillarPath = path.join(base, pillar);
    let isDir = false;
    try {
      const stat = await fs_stat(pillarPath);
      isDir = stat.isDirectory();
    } catch {
      continue;
    }
    if (!isDir) continue;

    const docs = await loadMDX<Frontmatter>("blog", pillar);
    for (const doc of docs) {
      allDocs.push({
        slug: doc.slug,
        pillar,
        frontmatter: doc.frontmatter,
        content: doc.content,
      });
    }
  }

  return allDocs;
}

// Light fs shims so this file remains ESM-friendly without top-level
// imports that confuse some bundlers.
async function fs_readdir(p: string): Promise<string[]> {
  const { readdir } = await import("node:fs/promises");
  return readdir(p);
}
async function fs_stat(p: string): Promise<import("node:fs").Stats> {
  const { stat } = await import("node:fs/promises");
  return stat(p);
}
