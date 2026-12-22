import Link from "next/link";
import { Workspace } from "@/components/layout";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Privacy notice · Velcrafting Operations",
  description: "How Velcrafting LLC handles data when authorized staff use Velcrafting Operations.",
  canonicalPath: "/operations/privacy",
});

export default function Page() {
  return (
    <Workspace measure="form">
      <article className="prose mx-auto">
        <h1>Privacy notice · Velcrafting Operations</h1>
        <p>How Velcrafting LLC handles data when authorized staff use Velcrafting Operations.</p>
        <p><a href="https://myaccount.google.com/connections">Manage Google connections</a> · <Link href="/operations">About the app</Link></p>
        <h2>Google Drive access</h2>
        <p>The verification tool has read-only access to file metadata across the connected account. It checks the account identity and compares file names, IDs, locations, sizes and checksums in two designated folders. It returns file links to reviewers. This permission cannot read file contents or change files.</p>
        <h2>Editorial access</h2>
        <p>A separate read-only authorization lets the editorial tool read Drive files, including documents and spreadsheets. For a requested review or rewrite, it may send selected excerpts, drafts, instructions and source references to OpenAI.</p>
        <h2>Processing and sharing</h2>
        <p>Google Drive for desktop syncs requests and drafts. Discord stores requests, replies and links in private channels visible to members with access and server administrators. Links preserve existing Drive permissions. For drafting and analysis, Command Code routes the current request, including pasted text, and task instructions to DeepSeek. This excludes Drive verification data and chat history.</p>
        <h2>Storage and deletion</h2>
        <p>Credentials stay in macOS Keychain. Local requests, drafts, tasks, source snapshots and review records remain until the operator deletes them. Drive and Discord keep separate copies. Deleting a message leaves saved files intact.</p>
        <h2>Your choices</h2>
        <p>Remove Velcrafting Operations in Google Account connections to revoke access. This leaves existing copies and Drive for desktop sync in place. Contact Velcrafting to request access to or deletion of saved information.</p>
        <p><Link href="/connect">Contact Velcrafting</Link></p>
      </article>
    </Workspace>
  );
}
