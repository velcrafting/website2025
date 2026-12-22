# Velcrafting website operations

| Surface | Delivery and source | Failure check |
| --- | --- | --- |
| www.velcrafting.com | Next.js on Vercel, website2025 main. App Router pages and route handlers use assets in public. | Compare the production revision and both sitemaps after release. |
| portfolio.velcrafting.com | OpenAI Sites serves the gallery and worker. A separate private GitHub repository holds the source snapshot. | Verify navigation back to www and seeking in both films. Sites publication and GitHub sync are separate. |
| Project activity | /repository-feed reads allowlisted public repositories from Vel-Labs and velcrafting. GitHub requests revalidate hourly. | Check both accounts in checked. Dates describe pushes. Project descriptions stay editorial. |
| Updates | Discord review → explicit PUBLIC approval → Story Desk on Vercel → private Blob release snapshot → published API → site feeds. | Check the approved slug and media after publication or withdrawal. Review and staging content stay private. |
| Issue archive | /issues reads the published projection in Supabase Postgres. | An empty archive is healthy. An unavailable message can return HTTP 200. Check database status and connectivity first. |
| Newsletter | /api/newsletter → Upstash Redis via Vercel KV → Resend audience. Event counters also use KV. | Attempt 11 per IP in a UTC hour returns 429. Counter failures return 503 before contacting Resend. Check Redis availability and quota before debugging the audience. |
| Contact | Email and business Google Calendar booking with Meet. | Check the booking destination without submitting a meeting. |

## Release and recovery

1. Start from current main. Compare the candidate with the last deployed source, including generated route handlers, public scripts, images, PDFs and videos. Never commit environment files, draft stores or provider credentials.
2. Run npm ci, npm run typecheck -- --incremental false, npm run lint and npm run build. Review the preview before merging. Confirm the production revision in Vercel after merge. Roll back through Vercel if needed and reconcile main before redeploying.
3. For portfolio changes, reconcile the Sites checkout and private mirror before editing. After publishing, compare both Git tree hashes. A GitHub merge alone does not confirm publication.
4. Check both /sitemap.xml endpoints, Writing topic filters, the project feed and the archive. Request a byte range from /media/after.mp4 and /media/steve.mp4 on www and expect 206. The portfolio depends on this origin for seeking. Test subscriber writes only with an approved address.

## Archive checks

[Issue archive health](https://github.com/velcrafting/website2025/actions/workflows/archive-health.yml) runs at 02:17, 10:17 and 18:17 UTC on a standard public GitHub runner. It requires no credentials. It checks the actual page for a successful empty or populated archive, including detection of a degraded HTTP 200. Check Actions notifications and rerun manually after repairs. Scheduled runs can be delayed or disabled after prolonged repository inactivity.

[Supabase Free pausing](https://supabase.com/docs/guides/platform/free-project-pausing) considers recent database activity. These checks exercise the read path without writing data. They cannot guarantee availability. If paused, restore the existing project in Supabase and rerun the check. Keep signup protection independent of that database. A Redis removal would require an atomic alternative with expiry, equivalent event handling and failure tests.
