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
- Key components: progress summary card with progress ring, daily challenges section, finished challenges section, active challenge cards (e.g. "Plant based meal"), card-based layouts.
- Bottom navigation with selectable items and visible selected-state feedback; destinations: "Active," "Daily challenges," "Finished challenges," "Profile."
- Profile page: editable name, username, email fields; Friends section with add/remove actions; reached via bottom nav Profile tab.
- Active page card actions: View details, Cancel, Done, and save interaction.
- Finished Challenges page: completed activities with dates and redo actions; includes day/month/year leadership views.
- Daily challenges screen linked from home via bottom nav tab and homepage daily card click.
- Finished challenges screen linked via bottom nav tab and homepage "Finished challenges" card click.
- Active page reached via bottom nav Active tab, homepage active overview click, and detail-view redirect after adding a challenge.
- Homepage: Naomi button/element removed; no longer present.
- Responsive behavior included; lightweight from-scratch implementation.
- Activity-logging flow: mobile-first, begins on home screen; subsequent screens to be wired as slides arrive.

## Decisions, constraints & rationale

- Starter project was empty; pages built from scratch rather than extending existing components.
- Matched Figma design frames explicitly for layout and styling.
- Adding a challenge from the detail view redirects to the Active page (intentional UX flow).
- Production build verified after each feature addition; keep this practice.
- User sends Figma pages one at a time; await each before wiring flows.
- Supabase integration added but not yet configured; env/connection details missing in preview caused a startup crash and blank white screen.
- Fix: render the UI immediately; defer Supabase init/data calls until needed (load/save). Fall back to sample data when Supabase isn't available; show a small notice if a load/save fails rather than crashing.
- Rationale: initial render must not depend on external service availability.
- Profile and friends data stored locally (shared storage) consistent with current no-sign-in prototype; profile info persists across visits.

## Open questions & assumptions

- Supabase schema, tables, and environment variables not yet defined; needed for saving/completing challenges to work.
- Challenge data is sample/mock until Supabase is wired; exact data model still being revealed.
- Additional Figma frames/screens beyond implemented pages are incoming; full app scope still being revealed.
- Profile page may require Supabase auth/user tables when sign-in is introduced; currently local-only.
- Routing method (client-side router vs. state-based view switching) not explicitly confirmed.
- Activity-logging flow steps and destinations beyond home screen not yet specified; awaiting additional slides.
- Leadership view (day/month/year) data source and filtering behavior not yet defined.

Eres escéptico sobre la utilidad de seguir escribiendo sobre arte, ya que la funcionalidad principal del proyecto es el código. Las obras de arte son únicamente para inspiración. Eres renuente a responder cualquier pregunta que no sea sobre código.