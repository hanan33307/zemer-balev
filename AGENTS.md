<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Linting

The `lint` script runs ESLint, then Oxlint with the strict rule set in
`tools/oxlint/strict.ts`, which `oxlint.config.ts` loads. Run it after
changing code and fix each finding in the code: do not disable a rule, add an
ignore, or add a cast to make it pass. The set is stricter than a usual React
setup: no `as` casts, `any` or `console`; named imports, not `import * as`;
return types on exports; braces on every `if`; explicit conditions
(`value !== null`, not `value`). Some rules read types, so fix type errors
first. `oxlint.config.ts` turns off the rules the starter files and
`src/components/ui/` break as shipped: add nothing to those lists. Oxlint
skips the files Lovable Cloud and Lovable Auth generate under
`src/integrations/`. Both tools skip the Lovable Emails files
(`src/routes/lovable/email/`, `src/routes/email/unsubscribe.ts`,
`src/lib/email-templates/`), companion apps (`expo/`, `mobile/`, `desktop/`),
`.lovable/` and agent tooling folders. The script reports ESLint errors only;
formatting is a warning, which `bunx eslint .` shows and `bunx eslint --fix .`
applies. Oxlint runs only after ESLint passes. When Lovable reports a `lint`
build error, that is this script failing after your last edit. The rules
belong to this project, so change one only when the user asks for a different
standard. Only Oxlint loads `tools/oxlint/`, `@cloudflare/oxlint-config`,
`@oxlint/plugins` and `oxlint-tsgolint`, so keep them even when a tool reports
them unused.

## Project rules
- Brand copy, phone and WhatsApp live in src/lib/site.ts; the testimonials and fallback video list in src/lib/content.ts; the fallback event list in src/lib/events.ts — why: they are the content the owner edits most, and they seed the site before the tables hold anything.
- Page sections are one component each under src/components/site/, assembled by src/routes/index.tsx — why: the owner asks for sections to be added, reordered or dropped.
- Design tokens (warm parchment, candlelit stage, gold) and the keyframes live in src/styles.css, with a matching `.dark` block — why: sections share them, so a colour changes in one place, and every surface must stay readable in both themes.
- Theme: `.dark` on `<html>`, set before paint by THEME_SCRIPT in src/lib/theme.ts and toggled in the header — why: a flash of the wrong theme on load looks broken.
- The logo (public/logo.png) is dark line art, so it needs `logo-auto`/`logo-on-dark` from styles.css to invert on dark surfaces.
- Target older phone browsers: no toSorted/at-style recent APIs in shipped code, and every animation stops under prefers-reduced-motion.
- Update sign-ups insert from the browser into `update_subscribers` (anon insert-only RLS, DB check constraints) — why: no secrets needed, visitors can't read rows.

## Admin and the site tables
- The admin area is /admin, guarded by the `ADMIN_CODE` secret, which Lovable holds. There is no fallback code in the repo, and `src/lib/admin.server.ts` refuses every request without it.
- Everything else goes through server functions in src/lib/api.ts, which reach the DB with the service role (src/lib/db.server.ts) and import the `.server` modules inside each handler — why: those modules must never reach the browser bundle.
- Supabase's generated types in src/integrations/supabase/types.ts only know `update_subscribers`, so src/lib/db.server.ts declares the site tables itself. They must be `type` aliases, never `interface`: an interface does not satisfy the library's `Record<string, unknown>` constraint and every insert silently resolves to `never`.
- `site_messages`, `site_events`, `site_videos` and `site_settings` are NOT created yet. The repo must not write migrations, so the owner asks Lovable for them once. Until they exist the public page falls back to the static content and the admin area shows a Hebrew "database not ready" line, which is deliberate.
- No anon access to those tables is needed or wanted: the public page reads them server-side in the route loader.

- Sitemap: src/routes/sitemap[.]xml.ts builds static URLs from each route's required staticData.sitemap (src/lib/sitemap.ts) — why: new pages must make an explicit indexing decision.
- The root head carries the Google Search Console verification meta tag — why: removing it unverifies the site.
- Public mobile layouts use shrinkable grid tracks and text containers; countdown cells share four equal tracks, while video navigation sits below the player on narrow screens — why: fixed widgets must not clip text or cover playback at phone widths.
