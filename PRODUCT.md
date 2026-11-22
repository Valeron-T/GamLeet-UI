# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
Software engineers and CS students preparing for coding interviews who need hard accountability to stay consistent with daily DSA practice, using real financial stakes (LeetCode + Zerodha) rather than soft habit trackers.

## Product Purpose
GamLeet turns daily LeetCode practice into a financial-stakes commitment system. Users connect their LeetCode account to verify daily problem quotas (Easy/Medium/Hard) before the 3:30 PM IST market cutoff, and connect Zerodha to enforce real financial penalties on missed days while earning GamCoins for consistency to spend on protective power-ups.

## Positioning
Unlike passive streak trackers or gamified badges with zero consequence, GamLeet pairs algorithmic interview prep with live brokerage stakes—making skipped days cost real money while rewarding discipline with in-app survival tools.

## Operating Context
- Daily practice loop anchored to a 3:30 PM IST deadline (`SimpleTimer` countdown).
- Core metrics: `Lifetime Loss` (Rs), `Current Streak`, `Available Balance` / `GamCoins`, and daily 3-problem quota (`Easy`, `Medium`, `Hard`).
- Active routes: `/` (Login), `/dashboard` (Home), `/problem-sets`, `/stakes` (Risk Parameters), `/store` (Powerup Store), `/inventory`, `/integrations` (LeetCode & Zerodha), `/settings`, `/help`, `/whats-next`, plus upcoming `/leaderboard` and `/analytics`.
- Interactive onboarding walkthrough via `driver.js` (`TourGuide`).

## Capabilities and Constraints
- React 19 + Vite + TypeScript + Tailwind CSS v4 + Radix UI / Shadcn primitives + React Router v7.
- Preserve all existing API contracts (`src/api/*`), auth/stats contexts (`AuthContext`, `StatsContext`), and routes without backend changes.
- Support both dark and light themes via `ThemeProvider`.
- Full app revamp scope: shell, login, dashboard, and all active pages.

## Brand Commitments
- Preserve the sarcastic, irreverent, self-aware copy tone (e.g., lifetime loss roasts and streak commentary).
- Preserve existing brand assets: `/images/gameleet.png`, `/images/gameleet_icon.png`, and `/images/zerodha.png`.

## Evidence on Hand
- Existing frontend codebase in `src/` with working API clients, contexts, walkthrough tour, activity calendar, and countdown timer.
- Brand assets in `public/images/`.

## Product Principles
1. **Consequence first:** Financial exposure, daily quota status, and time remaining to 3:30 PM IST should read immediately without hunting.
2. **Sharp wit, serious numbers:** Keep the dry, sarcastic voice in commentary while presenting balances, losses, and problem statuses with precision.
3. **Zero friction to act:** Syncing LeetCode, launching a problem, adjusting stakes, or activating a power-up should feel direct and decisive.
4. **Cohesive system across every route:** Login, shell, and every operational page should share one intentional visual language rather than generic template cards.
