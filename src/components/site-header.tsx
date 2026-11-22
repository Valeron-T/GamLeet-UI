import { Separator } from "@/components/ui/separator.tsx"
import { SidebarTrigger } from "@/components/ui/sidebar.tsx"
import { RiCopperCoinFill } from "react-icons/ri"
import { useStats } from "@/contexts/StatsContext"
import { Progress } from "@/components/ui/progress"
import { AlertCircle, Moon, Sun } from "lucide-react"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { useTheme } from "@/components/theme-provider"
import { useNavigate } from "react-router"

export function SiteHeader() {
  const { stats } = useStats()
  const { theme, setTheme } = useTheme()
  const navigate = useNavigate()

  const XP_PER_LEVEL = 100
  const level = stats ? Math.floor(stats.total_xp / XP_PER_LEVEL) + 1 : 1
  const progress = stats ? (stats.total_xp % XP_PER_LEVEL) * (100 / XP_PER_LEVEL) : 0
  const currentXP = stats ? stats.total_xp % XP_PER_LEVEL : 0

  const zerodhaStatus = stats
    ? {
        connected: stats.zerodha_connected,
        error: stats.zerodha_error,
        needsLogin: !stats.zerodha_connected || !!stats.zerodha_error,
      }
    : null

  return (
    <header className="flex h-13 shrink-0 items-center gap-2 border-b border-border bg-card/60 transition-[width,height] ease-linear">
      <div className="flex w-full items-center gap-2 px-4 lg:px-6">
        <SidebarTrigger className="-ml-1" />
        <Separator
          orientation="vertical"
          className="mx-1.5 data-[orientation=vertical]:h-4"
        />
        <div className="flex items-center gap-4 flex-1">
          <div className="flex flex-col gap-1 min-w-[130px] sm:min-w-[190px]">
            <div className="flex items-center justify-between gap-3">
              <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                Level {level}
              </span>
              <span className="font-mono text-[11px] tabular-nums text-muted-foreground">
                {currentXP}/{XP_PER_LEVEL} XP
              </span>
            </div>
            <Progress value={progress} className="h-1 bg-muted rounded-none" />
          </div>
        </div>

        <div className="ml-auto flex items-center gap-2.5">
          {zerodhaStatus?.needsLogin && (
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  onClick={() => navigate("/integrations")}
                  className="flex items-center gap-1.5 px-2.5 py-1 rounded-sm border border-[var(--syntax-danger)]/40 bg-[var(--syntax-danger)]/10 text-[var(--syntax-danger)] hover:bg-[var(--syntax-danger)]/15 transition-colors cursor-pointer"
                >
                  <AlertCircle className="size-3.5 shrink-0" />
                  <span className="font-mono text-[11px] font-medium uppercase tracking-wider hidden sm:inline">
                    Kite Required
                  </span>
                </button>
              </TooltipTrigger>
              <TooltipContent side="bottom" align="end" className="max-w-[220px]">
                {zerodhaStatus.error ||
                  "Zerodha account not linked. Connect to track your daily risk and earn rewards."}
              </TooltipContent>
            </Tooltip>
          )}

          {stats !== null && (
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-sm border border-border bg-background">
              <RiCopperCoinFill className="size-3.5 text-[var(--syntax-warning)]" />
              <span className="font-mono text-xs font-medium tabular-nums text-foreground">
                {stats.gamcoins}
                <span className="text-[10px] text-muted-foreground ml-1">GC</span>
              </span>
            </div>
          )}

          <button
            type="button"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            aria-label="Toggle color theme"
            className="flex size-8 items-center justify-center rounded-sm border border-border bg-background text-muted-foreground hover:text-foreground hover:bg-accent transition-colors cursor-pointer"
          >
            {theme === "dark" ? <Sun className="size-3.5" /> : <Moon className="size-3.5" />}
          </button>
        </div>
      </div>
    </header>
  )
}
