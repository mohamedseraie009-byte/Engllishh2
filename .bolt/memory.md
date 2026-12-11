# Project memory

## Product intent & audience

- English-learning app imported from GitHub repo `mohamedseraie009-byte/English.git`; originally requested as an exact, unmodified import (user has since requested functional changes — see Decisions).
- Arabic-speaking audience; UI is Arabic RTL, but learning content is English. Includes `curriculum/` with structured lessons.
- Features include tutor chat and drawing analysis, both powered by AI.

## Brand personality & voice

- Not established; user communicates in Arabic.

## Visual design & UX direction

- Stack: React + Vite; `android/` folder indicates Android packaging (Capacitor or similar). `server.ts` suggests an optional backend/service layer.
- Settings page has a card-based layout, a server-URL card, and a parental gate section guarding sensitive settings.
- `AiConnectionSettings` panel: Arabic RTL "اتصال الذكاء الاصطناعي", primary + optional backup key fields, collapsible Google AI Studio how-to, model picker with refresh, monthly usage counter; consumes `keyVault` and `geminiClient`.
- Error messaging pattern: Arabic-language user-facing errors (`GeminiError` with Arabic messages for no_key, invalid_key, quota, offline, timeout, blocked, model_not_found, unknown).
- Parental gate modal: user asked to make it smaller so it's easy to exit — resized to at most ~2/3 of screen height with visible surrounding app area and close button; content scrolls inside the modal if it overflows (e.g. when the AI settings panel is shown after unlocking).

## Decisions, constraints & rationale

- User's later requests supersede verbatim preservation; scope is explicitly "do not change anything else" — edits limited to wiring the settings component, AI service fallback logic, and the parental gate modal sizing.
- AI keys stored AES-GCM encrypted in IndexedDB (`keyVault.ts`: save/load/delete, `hasKey(slot)`, primary + backup slots). Never expose or log actual key values.
- AI call routing: if `hasKey('primary')`, tutor chat and drawing analysis use `chatDirect` / `analyzeImageDirect` from `geminiClient.ts`; otherwise fall back to the existing server connection.
- `AiConnectionSettings` must be rendered inside the Settings page's existing parental gate (SettingsWorkspace.tsx) so it's visible.
- Workspace `.env` left untouched; repo's `.env.example` documents expected variables. Do not overwrite or expose its values.
- Temporary download artifacts cleaned after extraction.

## Open questions & assumptions

- Assumption: React + Vite run commands not yet verified; exact role of `server.ts` backend still unknown.
- Unknown: how drawing analysis currently consumes `aiService` (call sites in chat/draw components not yet read).
- Unknown: whether user wants ongoing edits or a return to strict preservation; target learner level.
- Open: whether the reduced parental gate size is acceptable or should be made even smaller/narrower.