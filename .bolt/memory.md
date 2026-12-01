# Project memory

## Product intent & audience

- BetterDay: a daily-challenge / wellness-style web app tracking daily, active, and completed challenges with progress summaries.
- Audience: end users completing challenges and visualizing progress.
- Multi-page app: homepage (daily + finished), Daily challenges screen, Active challenges page, challenge detail view.
- New flow in progress: mobile activity-logging flow (log an activity), starting from the home screen; more screens pending.

## Brand personality & voice

- Encouraging and positive, implied by "BetterDay" naming and challenge/progress framing.

## Visual design & UX direction

- Figma frames/slides are the design source; pages mirror their spacing, colors, and typography.
- Key components: progress summary card with progress ring, daily challenges section, finished challenges section, active challenge cards (e.g. "Plant based meal"), card-based layouts.
- Bottom navigation with selectable items and visible selected-state feedback; confirmed destinations include "Active" and "Daily challenges."
- Active page card actions: View details, Cancel, Done, and save interaction.
- Daily challenges screen is linked from the home page in two ways: (1) bottom nav Daily challenges tab, (2) homepage daily challenges card/section click.
- Navigation flows to Active page: (1) bottom nav Active tab, (2) homepage active overview click, (3) detail view redirect after adding a challenge.
- Responsive behavior included; lightweight from-scratch implementation.
- Activity-logging flow: mobile-first, begins on home screen; subsequent screens and interactions to be wired as slides arrive.

## Decisions, constraints & rationale

- Starter project was empty; pages built from scratch rather than extending existing components.
- Matched Figma design frames explicitly for layout and styling.
- Adding a challenge from the detail view redirects to the Active page (intentional UX flow).
- Production build verified successfully with no errors after each feature addition.
- User sends Figma pages one at a time; await each before wiring flows.

## Open questions & assumptions

- Challenge data is static/mock; backend or data-source integration not yet defined.
- Additional Figma frames/screens beyond implemented pages are incoming; full app scope still being revealed.
- Bottom nav destinations beyond Active and Daily challenges not fully specified.
- Routing implementation method (client-side router vs. state-based view switching) not explicitly confirmed.
- Activity-logging flow steps and destinations beyond the home screen not yet specified; awaiting additional slides.