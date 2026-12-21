import { notFound } from "next/navigation";
import Link from "next/link";
import { article } from "@/lib/public-updates";
import { buildMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";
type Props = {params: Promise<{slug:string}>};
export async function generateMetadata({params}:Props) {
  const item = await article((await params).slug);
  if (!item) notFound();
  return buildMetadata({title:item.title,description:item.summary,canonicalPath:"/updates/"+item.slug});
}
export default async function Page({params}:Props) {
  const item = await article((await params).slug);
  if (!item) notFound();
  return <article className="container-index py-[var(--space-7)]">
    <Link href="/blog">← Blog</Link>
    <h1>{item.title}</h1>
    <p className="measure-prose">{item.summary}</p>
    <div className="measure-prose mt-[var(--space-5)] whitespace-pre-wrap break-words">{item.body}</div>
  </article>;
}
