import { cache } from "react";
import { listPublicIssues } from "@/editor/repository/public";
import { openEditorStore } from "@/editor/repository/store";
import { currentEditorEnvironment } from "@/editor/validation/target";

const endpoint = "https://vel-story-desk.vercel.app/api/published";
type Update = { slug:string; title:string; summary:string; lane:string; body?:string };

export async function writing(): Promise<Update[]> {
  const res = await fetch(endpoint, {cache:"no-store"});
  if (!res.ok) throw new Error("Story Desk unavailable");
  return (await res.json() as Update[]).filter(u => u.lane === "writing");
}
export const article = cache(async (slug:string):Promise<Update|null> => {
  if (!/^[a-z0-9-]{1,55}-[a-f0-9]{16}$/.test(slug)) return null;
  const res = await fetch(endpoint+"?slug="+slug,{cache:"no-store"});
  if (res.status === 404) return null;
  if (!res.ok) throw new Error("Story Desk unavailable");
  const item:Update = await res.json();
  return item.lane === "writing" ? item : null;
});

export async function issues() {
  try {
    const store = await openEditorStore();
    try { return await listPublicIssues(store.db, currentEditorEnvironment()); }
    finally { await store.close(); }
  } catch {
    console.warn("Published issue archive unavailable");
    return null;
  }
}
