import { AppSidebar } from "@/components/app-sidebar.tsx"
import { SiteHeader } from "@/components/site-header.tsx"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar.tsx"
import { Button } from "@/components/ui/button"
import { ExternalLink, Flame, Heart, Lock, Unlock } from "lucide-react"
import { Progress } from "@/components/ui/progress"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { useState, useEffect } from "react"
import { fetchUserMargins, updateDifficulty } from "@/api/dashboard"
import { toast } from "sonner"
import { useStats } from "@/contexts/StatsContext"

const DIFFICULTY_OPTIONS = [
  {
    id: "sandbox",
    name: "Sandbox",
    badge: "Relaxed",
    badgeClass: "text-muted-foreground border-border",
    description:
      "No monetary penalties. Purely educational. Perfect for beginners or rest periods.",
  },
  {
    id: "normal",
    name: "Normal",
    badge: "Recommended",
    badgeClass:
      "text-[var(--syntax-info)] border-[var(--syntax-info)]/30 bg-[var(--syntax-info)]/10",
    description:
      "You have 3 lives. Miss a challenge, lose a life. Run out of lives, and the automated stock purchases begin.",
  },
  {
    id: "hardcore",
    name: "Hardcore",
    badge: "Challenging",
    badgeClass:
      "text-[var(--syntax-danger)] border-[var(--syntax-danger)]/30 bg-[var(--syntax-danger)]/10",
    description:
      "Zero room for error. Missed challenge triggers a purchase. For the disciplined.",
  },
  {
    id: "god",
    name: "God Mode",
    badge: "Ruthless",
    badgeClass: "text-primary border-primary/30 bg-primary/10",
    description:
      "No lives. No powerups. Every failure is a direct penalty. The ultimate elite discipline.",
  },
] as const

export default function RiskParameters() {
  const { stats, refreshStats } = useStats()
  const [difficulty, setDifficulty] = useState("")
  interface KiteMargins {
  equity?: { available?: { live_balance?: number } }
}

const [margins, setMargins] = useState<KiteMargins | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const [riskAmount, setRiskAmount] = useState<string>("50")
  const [locked, setLocked] = useState(false)

  useEffect(() => {
    async function loadInitialData() {
      try {
        const marginData = await fetchUserMargins()
        setMargins(marginData)
        if (stats) {
          if (stats.difficulty_mode) setDifficulty(stats.difficulty_mode)
          if (stats.daily_risk_amount) setRiskAmount(stats.daily_risk_amount.toString())
          setLocked(!!stats.risk_locked)
        }
      } catch (error) {
        console.error("Failed to fetch margins:", error)
      } finally {
        setLoading(false)
      }
    }
    loadInitialData()
  }, [stats])

  const handleSave = async () => {
    setSaving(true)
    try {
      await updateDifficulty(difficulty, parseInt(riskAmount) || 50, locked)
      await refreshStats()
      toast.success("Accountability settings updated!")
    } catch (error) {
      console.error("Failed to update difficulty:", error)
      toast.error("Failed to save settings")
    } finally {
      setSaving(false)
    }
  }

  const availableMargin = margins?.equity?.available?.live_balance ?? 0

  return (
    <SidebarProvider>
      <AppSidebar variant="inset" />
      <SidebarInset>
        <SiteHeader />
        <div className="flex flex-1 flex-col gap-6 p-4 md:p-6 max-w-6xl mx-auto w-full">
          <div className="border-b border-border pb-4">
            <h1 className="text-xl font-semibold tracking-tight text-foreground">
              The Stakes
            </h1>
            <p className="text-sm text-muted-foreground mt-0.5">
              Configure your accountability mode and daily financial exposure.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
            {/* Left: Difficulty Selection */}
            <section className="lg:col-span-3 border border-border rounded-md bg-card flex flex-col">
              <div className="px-5 py-3.5 border-b border-border flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                  Difficulty Mode
                </span>
                <span className="text-xs text-muted-foreground">
                  How much pain on failure
                </span>
              </div>

              <div className="divide-y divide-border">
                {DIFFICULTY_OPTIONS.map((opt) => {
                  const selected = difficulty === opt.id
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={locked}
                      onClick={() => !locked && setDifficulty(opt.id)}
                      className={`w-full text-left px-5 py-4 flex items-start gap-3.5 transition-colors ${
                        selected ? "bg-accent/60" : "hover:bg-accent/30"
                      } ${locked ? "opacity-55 cursor-not-allowed" : "cursor-pointer"}`}
                    >
                      <div
                        className={`mt-1 size-3.5 rounded-full border flex items-center justify-center shrink-0 ${
                          selected ? "border-primary bg-primary" : "border-muted-foreground"
                        }`}
                      >
                        {selected && <div className="size-1.5 rounded-full bg-primary-foreground" />}
                      </div>

                      <div className="flex-1 min-w-0 space-y-1">
                        <div className="flex items-center gap-2">
                          {opt.id === "god" && <Flame className="size-3.5 text-primary" />}
                          <span className="text-sm font-semibold text-foreground">{opt.name}</span>
                          <span
                            className={`font-mono text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded-sm border ${opt.badgeClass}`}
                          >
                            {opt.badge}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground leading-relaxed">
                          {opt.description}
                        </p>
                      </div>
                    </button>
                  )
                })}
              </div>
            </section>

            {/* Right: Zerodha & Accountability Telemetry */}
            <div className="lg:col-span-2 flex flex-col gap-6">
              <section className="border border-border rounded-md bg-card divide-y divide-border">
                <div className="px-5 py-3.5 flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                    Financial Integration
                  </span>
                  <span
                    className={`font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-sm border ${
                      loading
                        ? "text-muted-foreground border-border"
                        : margins
                          ? "text-[var(--syntax-success)] border-[var(--syntax-success)]/30 bg-[var(--syntax-success)]/10"
                          : "text-[var(--syntax-warning)] border-[var(--syntax-warning)]/30 bg-[var(--syntax-warning)]/10"
                    }`}
                  >
                    {loading ? "Syncing..." : margins ? "Kite Linked" : "Not Linked"}
                  </span>
                </div>

                <div className="p-5 space-y-4">
                  <div>
                    <div className="text-xs text-muted-foreground">Kite Wallet Balance</div>
                    <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[var(--syntax-success)]">
                      {loading ? "Rs --" : `Rs ${availableMargin.toLocaleString("en-IN")}`}
                    </div>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    className="w-full h-8 text-xs font-medium rounded-sm cursor-pointer"
                    onClick={() => window.open("https://kite.zerodha.com/funds", "_blank")}
                  >
                    Add Funds on Kite
                    <ExternalLink className="size-3.5 ml-1.5 text-muted-foreground" />
                  </Button>
                </div>
              </section>

              <section className="border border-border rounded-md bg-card divide-y divide-border">
                <div className="px-5 py-3.5">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                    Accountability Stats
                  </span>
                </div>

                <div className="p-5 grid grid-cols-2 gap-4">
                  <div className="space-y-2.5">
                    <div className="flex items-end justify-between">
                      <div>
                        <div className="text-xs text-muted-foreground">Active Lives</div>
                        <div className="font-mono text-2xl font-semibold tabular-nums">
                          {loading ? "--" : (stats?.lives ?? 0)}
                        </div>
                      </div>
                      <div className="flex gap-0.5 pb-1">
                        {[...Array(stats?.difficulty_mode === "normal" ? 5 : 1)].map((_, i) => (
                          <Heart
                            key={i}
                            className={`size-3 ${
                              i < (stats?.lives ?? 0)
                                ? "fill-[var(--syntax-danger)] text-[var(--syntax-danger)]"
                                : "text-muted-foreground/30"
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                    <div className="space-y-1">
                      <div className="flex justify-between font-mono text-[10px] text-muted-foreground">
                        <span>Recovery</span>
                        <span>{stats?.problems_since_last_life ?? 0}/7</span>
                      </div>
                      <Progress
                        value={((stats?.problems_since_last_life ?? 0) / 7) * 100}
                        className="h-1 bg-muted rounded-none"
                      />
                    </div>
                  </div>

                  <div className="space-y-2.5 border-l border-border pl-4">
                    <div>
                      <div className="text-xs text-muted-foreground">Powerups Today</div>
                      <div className="font-mono text-2xl font-semibold tabular-nums">
                        {loading ? "--" : (stats?.powerups_used_today ?? 0)}
                      </div>
                    </div>
                    <div className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                      {difficulty === "hardcore" ? "Limit: 1 / 24h" : "Uncapped"}
                    </div>
                  </div>
                </div>
              </section>
            </div>
          </div>

          {/* Bottom: Risk Amount & Lock */}
          <section className="border border-border rounded-md bg-card divide-y divide-border">
            <div className="px-5 py-3.5 flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                Daily Risk Configuration
              </span>
              <span className="text-xs text-muted-foreground">
                Stock selection is randomized by backend on failure
              </span>
            </div>

            <div className="p-5 grid gap-6 md:grid-cols-2 items-center">
              <div className="space-y-1.5">
                <Label htmlFor="risk-amount" className="text-xs font-medium text-muted-foreground">
                  Max Risk Per Day (₹)
                </Label>
                <Input
                  id="risk-amount"
                  placeholder="50"
                  type="number"
                  min="0"
                  value={riskAmount}
                  onChange={(e) => setRiskAmount(e.target.value)}
                  disabled={locked || loading}
                  className="font-mono h-9 bg-background"
                />
                <p className="font-mono text-[11px] text-muted-foreground">
                  ≈ {Math.floor((parseInt(riskAmount) || 0) / 45)} SUZLON or{" "}
                  {Math.floor((parseInt(riskAmount) || 0) / 13)} IDEA shares
                </p>
              </div>

              <div className="flex items-center justify-between gap-4 p-4 rounded-sm border border-border bg-background">
                <div className="space-y-0.5">
                  <Label htmlFor="lock-mode" className="flex items-center gap-1.5 text-sm font-medium">
                    {locked ? (
                      <Lock className="size-3.5 text-[var(--syntax-warning)]" />
                    ) : (
                      <Unlock className="size-3.5 text-muted-foreground" />
                    )}
                    Lock In Configuration
                  </Label>
                  <p className="text-xs text-muted-foreground">
                    {stats?.risk_locked
                      ? "Configuration is locked for today."
                      : "Once locked and saved, settings cannot be changed today."}
                  </p>
                </div>
                <Switch
                  id="lock-mode"
                  checked={locked}
                  onCheckedChange={setLocked}
                  disabled={!!stats?.risk_locked}
                />
              </div>
            </div>

            <div className="px-5 py-4 bg-muted/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="text-xs text-muted-foreground">
                Active policy: buying{" "}
                <span className="text-foreground font-medium">random penny stocks</span> up to{" "}
                <span className="font-mono font-semibold text-foreground">₹{riskAmount}</span> on
                failure.
              </div>
              <Button
                size="sm"
                className="h-8 px-4 text-xs font-medium rounded-sm cursor-pointer shrink-0"
                onClick={handleSave}
                disabled={saving || (locked && !!stats?.risk_locked)}
              >
                {saving ? "Saving..." : "Save Configuration"}
              </Button>
            </div>
          </section>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
