import type { MetadataRoute } from "next";
import { allPublicProjects, allPublicLabs } from "@/lib/content";
import { loadAllBlogPosts } from "@/lib/blog-index";
import { issues, writing } from "@/lib/public-updates";
import { SITE_URL } from "@/lib/seo";

export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [projects, labs, posts, archive, updates] = await Promise.all([
    allPublicProjects(), allPublicLabs(), loadAllBlogPosts(), issues(), writing(),
  ]);
  const paths = new Set(["/experience","/research","/writing","/newsletter","/operations","/operations/privacy",
    "/", "/about", "/projects", "/blog", "/tools", "/connect", "/art", "/arcade", "/links", "/resume", "/arcade/reference-game.html",
    ...projects.map(p => "/projects/"+p.slug),
    ...labs.map(p => "/tools/"+p.slug),
    ...posts.flatMap(p => ["/blog/"+p.pillar, "/blog/"+p.pillar+"/"+p.slug]),
    "/issues", ...(archive ?? []).map(p => "/issues/"+p.slug),
    ...updates.map(p => "/updates/"+p.slug),
  ]);
  return Array.from(paths, path => ({url: SITE_URL+path}));
}
