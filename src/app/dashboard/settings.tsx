import { AppSidebar } from "@/components/app-sidebar.tsx"
import { SiteHeader } from "@/components/site-header.tsx"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar.tsx"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { useTheme } from "@/components/theme-provider"
import { Button } from "@/components/ui/button"
import { disconnectZerodha } from "@/api/dashboard"
import { toast } from "sonner"
import { AlertTriangle, Trash2 } from "lucide-react"
import { useEffect, useState } from "react"

export default function Settings() {
  const { theme, setTheme } = useTheme()
  const [evaluationTime, setEvaluationTime] = useState(() => {
    return localStorage.getItem("problem-evaluation-time") || "15:30"
  })
  const [isPrivateMode, setIsPrivateMode] = useState(() => {
    return localStorage.getItem("private-mode") === "true"
  })

  useEffect(() => {
    localStorage.setItem("problem-evaluation-time", evaluationTime)
  }, [evaluationTime])

  useEffect(() => {
    localStorage.setItem("private-mode", String(isPrivateMode))
  }, [isPrivateMode])

  return (
    <SidebarProvider>
      <AppSidebar variant="inset" />
      <SidebarInset>
        <SiteHeader />
        <div className="flex flex-1 flex-col p-4 md:p-6">
          <div className="max-w-2xl mx-auto w-full space-y-6">
            <div className="border-b border-border pb-4">
              <h1 className="text-xl font-semibold tracking-tight text-foreground">
                Settings
              </h1>
              <p className="text-sm text-muted-foreground mt-0.5">
                Appearance, evaluation cutoff, and account controls.
              </p>
            </div>

            <section className="border border-border rounded-md bg-card divide-y divide-border">
              <div className="px-5 py-3">
                <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                  Appearance
                </span>
              </div>
              <div className="p-5 flex items-center justify-between gap-4">
                <div className="space-y-0.5">
                  <Label className="text-sm font-medium text-foreground">Dark Mode</Label>
                  <p className="text-xs text-muted-foreground">
                    Switch between dark console and light paper themes.
                  </p>
                </div>
                <Switch
                  checked={theme === "dark"}
                  onCheckedChange={(checked) => setTheme(checked ? "dark" : "light")}
                />
              </div>
            </section>

            <section className="border border-border rounded-md bg-card divide-y divide-border">
              <div className="px-5 py-3">
                <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                  System Preferences
                </span>
              </div>
              <div className="p-5 flex items-center justify-between gap-4">
                <div className="space-y-0.5">
                  <Label className="text-sm font-medium text-foreground">
                    Problem Evaluation Time
                  </Label>
                  <p className="text-xs text-muted-foreground">
                    Daily time when your problem solving quota is evaluated.
                  </p>
                </div>
                <input
                  type="time"
                  value={evaluationTime}
                  onChange={(e) => setEvaluationTime(e.target.value)}
                  className="flex h-8 w-28 rounded-sm border border-input bg-background px-2.5 py-1 font-mono text-xs tabular-nums focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                />
              </div>

              <div className="p-5 flex items-center justify-between gap-4">
                <div className="space-y-0.5">
                  <Label className="text-sm font-medium text-foreground">Private Mode</Label>
                  <p className="text-xs text-muted-foreground">
                    Hide your activity from other users and public leaderboards.
                  </p>
                </div>
                <Switch checked={isPrivateMode} onCheckedChange={setIsPrivateMode} />
              </div>
            </section>

            {/* Deliberately isolated Danger Zone */}
            <section className="mt-8 border border-dashed border-[var(--syntax-danger)]/45 rounded-md bg-card divide-y divide-[var(--syntax-danger)]/20">
              <div className="px-5 py-3 flex items-center gap-2 text-[var(--syntax-danger)]">
                <AlertTriangle className="size-3.5" />
                <span className="text-[11px] font-semibold uppercase tracking-[0.08em]">
                  Danger Zone
                </span>
              </div>
              <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-0.5">
                  <div className="text-sm font-medium text-foreground">
                    Disconnect Zerodha
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Instantly removes all linked brokerage data. This action cannot be undone.
                  </p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={async () => {
                    try {
                      await disconnectZerodha()
                      toast.success("Unified account disconnected.")
                      window.location.reload()
                    } catch {
                      toast.error("Failed to disconnect.")
                    }
                  }}
                  className="h-8 px-3 text-xs font-medium rounded-sm border-[var(--syntax-danger)]/50 text-[var(--syntax-danger)] hover:bg-[var(--syntax-danger)] hover:text-white transition-colors shrink-0 cursor-pointer"
                >
                  <Trash2 className="size-3.5 mr-1.5" />
                  Disconnect Instantly
                </Button>
              </div>
            </section>
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
