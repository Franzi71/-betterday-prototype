# Project memory

## Product intent & audience

- BetterDay: a daily-challenge / wellness-style web app tracking daily, active, and completed challenges with progress summaries.
- Audience: end users completing challenges and visualizing progress.
- Multi-page app: homepage (daily + finished), Daily challenges screen, Active challenges page, challenge detail view, Finished Challenges page, Profile page.
- Mobile activity-logging flow (log an activity) in progress, starting from home screen; more screens pending.

## Brand personality & voice

- Encouraging and positive, implied by "BetterDay" naming and challenge/progress framing.

## Visual design & UX direction

- Figma frames/slides are the design source; pages mirror their spacing, colors, and typography.
- Key components: progress summary card with progress ring, daily challenges section, finished challenges section, active challenge cards, card-based layouts.
- Bottom navigation with selectable items and visible selected-state feedback; destinations: "Active," "Daily challenges," "Finished challenges," "Profile."
- Profile page: editable name, username, email fields; Friends section with add/remove actions.
- Active page card actions: View details, Cancel, Done.
- Finished Challenges page: completed activities with dates and redo actions; includes day/month/year leadership views.
- Homepage: Naomi button/element removed.
- Responsive behavior included; lightweight from-scratch implementation.
- Constraint: do not change visual design when modifying behavior.

## Decisions, constraints & rationale

- Starter project was empty; pages built from scratch.
- Adding a challenge from the detail view redirects to the Active page.
- Challenge state unified into one shared store (implemented): "Add challenge" → Active; "Done" → moves Active→Finished and updates Home's completed count and progress ring; "Cancel" → removes from Active. State persists across page visits and reloads.
- Production build verified after each feature addition; keep this practice.
- User sends Figma pages one at a time; await each before wiring flows.
- Supabase integration added but not yet configured; fix pattern: render UI immediately, defer Supabase init/data calls, fall back to sample data, show a small notice on load/save failure instead of crashing.
- Profile and friends data stored locally (shared storage) consistent with current no-sign-in prototype.
- User works on code functionality; artwork/design references serve only as inspiration.

## Open questions & assumptions

- Supabase schema, tables, and env vars not yet defined; needed for saving/completing challenges.
- Challenge data is sample/mock until Supabase is wired; exact data model still being revealed.
- Additional Figma frames/screens incoming; full app scope still being revealed.
- Profile page may require Supabase auth/user tables when sign-in is introduced; currently local-only.
- Routing method (client-side router vs. state-based view switching) not explicitly confirmed.
- Activity-logging flow steps beyond home screen not yet specified.
- Leadership view (day/month/year) data source and filtering behavior not yet defined.