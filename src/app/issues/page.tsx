// Gate B / concept 03: the public issue archive.
//
// Same projection as the detail route: only committed publications appear. An
// empty archive says so plainly rather than showing sample issues.

import Link from "next/link";

import {issues as publicIssues} from "@/lib/public-updates";
import {SITE_URL} from "@/lib/seo";
import {writing} from "@/lib/public-updates";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Issues",
  alternates: {canonical: SITE_URL+"/issues"},
  description: "Published issues.",
};

export default async function IssuesIndexPage() {
  const [issues, posts] = await Promise.all([publicIssues(), writing().catch(() => [])]);
  return (
    <div className="container-index py-[var(--space-7)]">
      <h1>Issues</h1>
      <p><Link href="/blog">Browse all blog posts</Link></p>
      {posts.map(post => <p key={post.slug}><Link href={"/updates/"+post.slug}>{post.title}</Link></p>)}
      {!issues ? <p>The issue archive is temporarily unavailable.</p> : issues.length === 0 ? (
        <p className="mt-[var(--space-5)]">No issues have been published yet.</p>
      ) : (
        <ul className="mt-[var(--space-6)] flex list-none flex-col gap-[var(--space-5)] pl-0">
          {issues.map((issue) => (
            <li key={issue.itemId}>
              <h2 className="text-[1.4rem]">
                <Link href={`/issues/${issue.slug}`}>{issue.title}</Link>
              </h2>
              {issue.summary ? (
                <p className="measure-prose mt-[var(--space-1)]">{issue.summary}</p>
              ) : null}
              <p className="meta mt-[var(--space-1)]">
                revision {issue.revisionSha256.slice(0, 12)}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
