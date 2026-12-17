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
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- All fire and source data is read through `getFires()` in `src/data/fires.ts` (GeoJSON-shaped); components never import fire data directly. Why: a Go backend serving GeoJSON will replace that function.
- Every user-facing string lives in `src/i18n/translations.ts` in both `en` and `el`; data text uses the `Localized` type. Why: the interface is bilingual.
- Leaflet code stays in `src/components/map/FireMap.tsx`, loaded with `React.lazy` behind `ClientOnly`. Why: Leaflet cannot run during server rendering.
- Visitors write annotations through the browser client under access rules; review reads and decisions go through server functions in `src/lib/review.functions.ts`, each checking the `REVIEW_PASSCODE` secret first. Why: pending rows must never be readable from the browser.
- Fonts are self-hosted via `@fontsource` and no analytics or third-party scripts are added. Why: the app promises no cookies or analytics.
