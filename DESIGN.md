# Design System — GamLeet

## Visual World
**Dark-First Developer Console** (`digital-design-canon-dark-first-developer-console`): a precision, hairline-divided operational workbench for software engineers tracking daily DSA quotas against live Zerodha stakes.

## Color & Surface Tokens (`src/index.css`)
- **Dark Mode (Default `.dark`)**
  - Ground: `#0d1117` (`--background`)
  - Sidebar Rail: `#0a0d12` (`--sidebar`)
  - Panel Surface: `#151a22` (`--card`)
  - Elevated Surface: `#1b212b` (`--secondary` / `--popover`)
  - Hairline Border: `#262c36` (`--border`)
  - Primary Ink: `#e6edf3` (`--foreground`)
  - Muted Ink: `#8b949e` (`--muted-foreground`)
- **Light Mode (`:root`)**
  - Ground: `#f6f8fa` (`--background`)
  - Sidebar Rail: `#f0f2f5` (`--sidebar`)
  - Panel Surface: `#ffffff` (`--card`)
  - Hairline Border: `#d0d7de` (`--border`)
  - Primary Ink: `#1f2328` (`--foreground`)
  - Muted Ink: `#57606a` (`--muted-foreground`)
- **Syntax-Derived State Accents**
  - Primary Action: `#f97316` (dark) / `#ea580c` (light) (`--primary`)
  - Info / Live Telemetry: `#79c0ff` (dark) / `#0969da` (light) (`--syntax-info`)
  - Success / Cleared / Easy: `#56d364` (dark) / `#1a7f37` (light) (`--syntax-success`)
  - Warning / Pending / Medium: `#e3b341` (dark) / `#9a6700` (light) (`--syntax-warning`)
  - Danger / Loss / Hard: `#f85149` (dark) / `#cf222e` (light) (`--syntax-danger`)
  - GamCoins / Special: `#c678dd` (dark) / `#8250df` (light) (`--syntax-coin`)

## Typography
- **UI Sans:** `Inter` (`--font-sans`)
- **Tabular & Code Mono:** `JetBrains Mono` (`--font-mono`) with `tabular-nums` for rupee balances, countdown timers (`15:30 IST`), XP/GC counters, and problem IDs.
- **Section Headers:** `11px`, `font-semibold`, `uppercase`, `tracking-[0.08em]`, `--muted-foreground`.

## Component & Layout Rules
- **Hairline Separation over Shadows:** Panels use `1px` `border-border` seams (`rounded-md`, `--radius: 0.375rem`) and `divide-y` / `divide-x` grids rather than heavy drop shadows or gradient fills.
- **In-Place State:** Completed problems dim quietly (`opacity-55`) with an inline `Cleared` status tag rather than shifting layout.
- **Isolated Destructive Actions:** Destructive controls (e.g. `Disconnect Zerodha` in Settings) sit in a dashed-border danger zone and remain outline-only until hovered or focused.
