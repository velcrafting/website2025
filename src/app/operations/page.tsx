import Link from "next/link";
import { Workspace } from "@/components/layout";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Velcrafting Operations",
  description: "Velcrafting LLC uses this private application to verify files in Google Drive and prepare editorial work for review.",
  canonicalPath: "/operations",
});

export default function Page() {
  return (
    <Workspace measure="form">
      <article className="prose mx-auto">
        <h1>Velcrafting Operations</h1>
        <p>Velcrafting LLC uses this private application to verify files in Google Drive and prepare editorial work for review.</p>
        <p><Link href="/operations/privacy">Privacy notice</Link></p>
        <h2>Verify saved work</h2>
        <p>When a request and its draft sync to Google Drive, the app checks both files against the local copies. Reviewers get links to the verified files in a private Discord channel.</p>
        <h2>Review source material</h2>
        <p>Editors can use a separate read-only connection to consult selected Google Docs and Sheets as they prepare a draft. A person decides what to publish.</p>
        <p><Link href="/connect">Contact Velcrafting</Link></p>
      </article>
    </Workspace>
  );
}
