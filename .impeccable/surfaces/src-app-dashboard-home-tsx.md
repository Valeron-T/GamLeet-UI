---
version: 1
slug: "src-app-dashboard-home-tsx"
primary_target: "src/app/dashboard/home.tsx"
related_targets: ["src/App.tsx"]
---

# GamLeet Web Application — Surface Brief

- **Mode:** Operate
- **Scope:** Full app revamp — shell, login, dashboard, and all active pages (`src/app/dashboard/*`, `src/components/*`, `src/index.css`).
- **Audience & Job:** Software engineers and CS students prepping for coding interviews with real financial stakes (LeetCode + Zerodha). They check daily quota status, time left to 3:30 PM IST, financial exposure, and configure stakes or power-ups.
- **Preserved Constraints:** Sarcastic/irreverent copy tone in loss/streak commentary; existing brand assets (`/images/gameleet.png`, `/images/gameleet_icon.png`, `/images/zerodha.png`); dark and light theme support; all existing API contracts and routes intact.

## Direction contract

- **THESIS:** Replace generic rounded SaaS cards, heavy drop shadows, and gradient fills with a dark-first developer console of hairline-divided graphite panels, syntax-derived state accents, and deliberate isolation around destructive actions.
- **OWN-WORLD:** Deep graphite ground (`#111215`) with elevated panel surface (`#16181d`) and 1px hairline seams (`#23262e`), plus a crisp light-mode counterpart (`#f6f6f4` ground, `#ffffff` panels, `#e2e4e9` hairlines). Compact sans (`Inter`) paired with tabular monospace (`JetBrains Mono`) for countdowns, rupee balances, and problem slugs. Syntax-derived state accents only: emerald (`#4ade80`) for cleared/easy, amber (`#fbbf24`) for pending/medium, coral-red (`#f87171`) for hard/loss/armed risk, sky (`#38bdf8`) for live telemetry, and signal orange (`#f97316`) for primary action.
- **STORY:** Within two seconds of landing, the user sees the 3:30 PM IST cutoff countdown, today's 3-problem quota status, and their live financial exposure—then clicks directly into LeetCode, syncs submissions, or manages stakes/power-ups without visual noise.
- **FIRST VIEWPORT:** Left navigation rail (`228px`) with grouped workspace/arsenal/system sections and live connection status (`LC` / `Zerodha`); top `52px` operational bar with live `15:30 IST` countdown and primary `Sync LeetCode` action; split hairline-divided workspace below—left pane (`1.45fr`) listing today's 3-problem quota (`Easy` / `Medium` / `Hard`) with cleared items dimmed in place, right pane (`1fr`) stacking `Lifetime Loss`, `Current Streak`, `Zerodha Available Margin` with sarcastic commentary, and an isolated bottom action/share zone.
- **FORM:** Dark-First Developer Console (`digital-design-canon-dark-first-developer-console`), chosen challenger (0-based position: challenger, `seed:dc3b0086096b172a`). Signature interaction: inline hairline state transitions where completed problems dim quietly in place and destructive/lock actions remain outline-only until deliberately focused.
- **FINISH:** unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
