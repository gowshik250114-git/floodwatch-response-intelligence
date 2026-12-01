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

## Project rules

- Pages are route files in `src/routes/`; feature UI lives in `src/components/<area>/` (layout, common, dashboard, charts, maps, upload, analysis, agents, reports). Why: the stack forbids `src/pages`.
- All calls to the external FastAPI backend go through `src/services/api.ts` (`apiRequest`), from the browser, never via server functions. Why: the backend runs on the user's machine (localhost), unreachable from the server.
- Every backend response is normalised and validated in its `src/services/*Service.ts` before reaching UI. Why: response shapes are not fixed yet.
- Demo content lives only in `src/data/demoData.ts` and is rendered with `OriginBadge origin="simulated"`. Why: simulated data must never be mistaken for real results.
- An endpoint is called only when enabled in settings (`settings.endpoints`). Why: most backend endpoints do not exist yet.
- Session state (uploads, results, settings, agent run) lives in `src/context/SessionContext.tsx`.
- Leaflet is loaded only via `React.lazy` behind `<ClientOnly>`. Why: it touches `window` at import.
