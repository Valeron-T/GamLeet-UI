import { AppSidebar } from "@/components/app-sidebar.tsx"
import { SiteHeader } from "@/components/site-header.tsx"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar.tsx"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import {
  IconMail,
  IconBrandDiscord,
  IconBrandSlack,
  IconBrandWhatsapp,
  IconSettings,
  IconBrandLeetcode,
  IconRefresh,
  IconExternalLink,
  IconClock,
  IconCurrencyRupee,
} from "@tabler/icons-react"
import { useStats } from "@/contexts/StatsContext.tsx"
import { useState, useEffect, useCallback } from "react"

interface IntegrationItem {
  id: string
  name: string
  type: string
  description: string
  details: string
  icon: React.ReactNode
  status?: string
}
import { format } from "date-fns"
import { LeetCodeModal } from "@/components/LeetCodeModal.tsx"
import { ZerodhaModal } from "@/components/ZerodhaModal.tsx"
import { disconnectZerodha, disconnectLeetCode, updateEmailPreferences } from "@/api/dashboard"
import {
  syncLeetCodeHistory,
  syncLeetCodeSubmissions,
  fetchLeetCodeSubmissions,
  LeetCodeSubmission,
} from "@/api/problems"
import { toast } from "sonner"

export default function Integrations() {
  const { stats, refreshStats } = useStats()
  const [isLeetCodeModalOpen, setIsLeetCodeModalOpen] = useState(false)
  const [isZerodhaModalOpen, setIsZerodhaModalOpen] = useState(false)
  const [isSyncing, setIsSyncing] = useState(false)
  const [isLoadingSubmissions, setIsLoadingSubmissions] = useState(false)
  const [leetcodeSubmissions, setLeetcodeSubmissions] = useState<LeetCodeSubmission[]>([])

  const loadLeetCodeSubmissions = useCallback(async () => {
    if (!stats?.leetcode_connected) {
      setLeetcodeSubmissions([])
      return
    }

    setIsLoadingSubmissions(true)
    try {
      try {
        await syncLeetCodeSubmissions()
      } catch (syncError) {
        console.warn("Submission sync failed, using cached records", syncError)
      }

      const result = await fetchLeetCodeSubmissions(100, format(new Date(), "yyyy-MM"))
      setLeetcodeSubmissions(result.submissions || [])
    } catch (e) {
      console.error(e)
      toast.error("Failed to load LeetCode submissions")
    } finally {
      setIsLoadingSubmissions(false)
    }
  }, [stats?.leetcode_connected, stats?.leetcode_username])

  const handleSyncHistory = async () => {
    setIsSyncing(true)
    try {
      const result = await syncLeetCodeHistory()
      if (result.synced > 0) {
        toast.success(`Synced ${result.synced} problems`, {
          description:
            result.skipped > 0
              ? `${result.skipped} already tracked, ${result.unmatched} not in database`
              : undefined,
        })
        await refreshStats()
      } else if (result.skipped > 0) {
        toast.info("All problems already synced", {
          description: `${result.skipped} problems were already tracked`,
        })
      } else {
        toast.info("No solved problems found on LeetCode")
      }

      await loadLeetCodeSubmissions()
    } catch (e) {
      toast.error("Failed to sync LeetCode history")
      console.error(e)
    } finally {
      setIsSyncing(false)
    }
  }

  useEffect(() => {
    loadLeetCodeSubmissions()
  }, [loadLeetCodeSubmissions])

  const handleToggle = async (id: string, checked: boolean) => {
    try {
      if (id === "resend") {
        await updateEmailPreferences(checked)
        toast.success(`Email notifications ${checked ? "enabled" : "disabled"}`)
      } else if (id === "leetcode" && !checked) {
        await disconnectLeetCode()
        toast.success("LeetCode disconnected")
      } else if (id === "zerodha" && !checked) {
        await disconnectZerodha()
        toast.success("Zerodha disconnected")
      }
      await refreshStats()
    } catch (e) {
      toast.error("Failed to update settings")
      console.error(e)
    }
  }

  const communicationIntegrations = [
    {
      id: "resend",
      name: "Resend",
      description: "Email notifications and system alerts.",
      icon: <IconMail className="size-4 text-[var(--syntax-info)]" />,
      status: stats?.email_notifications !== false ? "connected" : "disconnected",
      type: "Active",
      details: "Sends penalty reports and streak reminders via secure SMTP.",
    },
    {
      id: "discord",
      name: "Discord",
      description: "Real-time updates in your server.",
      icon: <IconBrandDiscord className="size-4 text-[var(--syntax-coin)]" />,
      status: "coming-soon",
      type: "Nudger",
      details: "Webhooks for daily status and public accountability.",
    },
    {
      id: "slack",
      name: "Slack",
      description: "Professional nudges for workspace teams.",
      icon: <IconBrandSlack className="size-4 text-[var(--syntax-danger)]" />,
      status: "coming-soon",
      type: "Nudger",
      details: "Direct messages and channel alerts for team-based DSA cycles.",
    },
    {
      id: "whatsapp",
      name: "WhatsApp",
      description: "Direct notifications to your phone.",
      icon: <IconBrandWhatsapp className="size-4 text-[var(--syntax-success)]" />,
      status: "coming-soon",
      type: "Priority",
      details: "High-priority alerts for impending penalties.",
    },
  ]

  const codePlatformIntegrations = [
    {
      id: "leetcode",
      name: "LeetCode",
      description: stats?.leetcode_username || "Core problem tracking system.",
      icon: <IconBrandLeetcode className="size-4 text-[var(--syntax-warning)]" />,
      status: stats?.leetcode_connected ? "connected" : "disconnected",
      type: "Source",
      details: "Syncs your daily solves and contest performance directly from your profile.",
    },
  ]

  const tradingPlatformIntegrations = [
    {
      id: "zerodha",
      name: "Zerodha",
      description: stats?.zerodha_connected ? "Kite Connect Configured" : "Penalty Execution Hub",
      icon: <IconCurrencyRupee className="size-4 text-[var(--syntax-info)]" />,
      status: stats?.zerodha_connected ? "connected" : "disconnected",
      type: "Penalty",
      details:
        "Executes automated stock purchases as penalties for missed goals. Required for Hardcore/God modes.",
    },
  ]

  return (
    <SidebarProvider>
      <AppSidebar variant="inset" />
      <SidebarInset>
        <SiteHeader />
        <div className="flex flex-1 flex-col gap-8 p-4 md:p-6 max-w-6xl mx-auto w-full">
          <div className="border-b border-border pb-4">
            <h1 className="text-xl font-semibold tracking-tight text-foreground">
              Integrations
            </h1>
            <p className="text-sm text-muted-foreground mt-0.5">
              Connect LeetCode, Zerodha Kite, and notification channels.
            </p>
          </div>

          {/* Code & Trading Platforms */}
          <div className="space-y-4">
            <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
              Core Platforms
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {codePlatformIntegrations.map((item) => (
                <IntegrationCard
                  key={item.id}
                  item={item}
                  onConfigure={() => setIsLeetCodeModalOpen(true)}
                  onSync={stats?.leetcode_connected ? handleSyncHistory : undefined}
                  isSyncing={isSyncing}
                  onToggle={(checked) => handleToggle(item.id, checked)}
                />
              ))}
              {tradingPlatformIntegrations.map((item) => (
                <IntegrationCard
                  key={item.id}
                  item={item}
                  onConfigure={() => setIsZerodhaModalOpen(true)}
                  onLogin={async () => {
                    if (!stats?.zerodha_connected) {
                      toast.error("Please configure your API credentials first")
                      setIsZerodhaModalOpen(true)
                      return
                    }
                    const baseUrl = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000"
                    window.location.href = `${baseUrl}/user/login`
                  }}
                  onToggle={(checked) => handleToggle(item.id, checked)}
                />
              ))}
            </div>
          </div>

          {/* LeetCode Submissions */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                LeetCode Submissions
              </span>
              <Button
                variant="outline"
                size="sm"
                className="h-7 px-2.5 text-xs font-medium rounded-sm cursor-pointer"
                onClick={loadLeetCodeSubmissions}
                disabled={isLoadingSubmissions || !stats?.leetcode_connected}
              >
                {isLoadingSubmissions ? "Refreshing..." : "Refresh"}
              </Button>
            </div>

            <div className="border border-border rounded-md bg-card divide-y divide-border">
              <div className="px-5 py-3.5">
                <div className="text-sm font-medium text-foreground">
                  Recent solves pulled from LeetCode
                </div>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Shows raw submissions directly from LeetCode, including problems outside GamLeet's curated set.
                </p>
              </div>

              {!stats?.leetcode_connected ? (
                <div className="p-5 text-xs text-muted-foreground">
                  Connect LeetCode to see your recent submissions here.
                </div>
              ) : isLoadingSubmissions ? (
                <div className="p-5 space-y-3">
                  {[0, 1, 2].map((idx) => (
                    <div key={idx} className="h-10 rounded-sm bg-muted/40" />
                  ))}
                </div>
              ) : leetcodeSubmissions.length ? (
                <div className="divide-y divide-border">
                  {leetcodeSubmissions.map((submission) => {
                    const when = submission.timestamp
                      ? new Date(submission.timestamp * 1000).toLocaleString(undefined, {
                          month: "short",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })
                      : "Just now"
                    const isAccepted = (submission.status || "").toLowerCase() === "accepted"

                    return (
                      <div
                        key={submission.id || `${submission.slug}-${submission.timestamp}`}
                        className="px-5 py-3.5 flex flex-col gap-2 md:flex-row md:items-center md:justify-between hover:bg-accent/30 transition-colors"
                      >
                        <div className="space-y-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-medium text-foreground">
                              {submission.title || submission.slug || "Untitled problem"}
                            </span>
                            <span
                              className={`font-mono text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded-sm border ${
                                isAccepted
                                  ? "text-[var(--syntax-success)] border-[var(--syntax-success)]/30 bg-[var(--syntax-success)]/10"
                                  : "text-[var(--syntax-warning)] border-[var(--syntax-warning)]/30 bg-[var(--syntax-warning)]/10"
                              }`}
                            >
                              {submission.status || "Unknown"}
                            </span>
                            {submission.gamleet_synced ? (
                              <span className="font-mono text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded-sm border border-[var(--syntax-info)]/30 bg-[var(--syntax-info)]/10 text-[var(--syntax-info)]">
                                Synced{submission.sync_source ? ` · ${submission.sync_source}` : ""}
                              </span>
                            ) : (
                              <span className="font-mono text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded-sm border border-border text-muted-foreground">
                                Direct
                              </span>
                            )}
                            {!submission.in_database && (
                              <span className="font-mono text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded-sm border border-dashed border-border text-muted-foreground">
                                Outside DB
                              </span>
                            )}
                          </div>
                          <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] text-muted-foreground">
                            <span className="inline-flex items-center gap-1">
                              <IconClock className="size-3" />
                              {when}
                            </span>
                            {submission.slug && <span>/{submission.slug}</span>}
                          </div>
                        </div>

                        {submission.url && (
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-7 px-2.5 text-xs font-medium rounded-sm shrink-0 cursor-pointer"
                            onClick={() => window.open(submission.url || undefined, "_blank")}
                          >
                            Open <IconExternalLink className="size-3 ml-1" />
                          </Button>
                        )}
                      </div>
                    )
                  })}
                </div>
              ) : (
                <div className="p-5 text-xs text-muted-foreground">
                  No recent submissions found on LeetCode.
                </div>
              )}
            </div>
          </div>

          {/* Communication Hubs */}
          <div className="space-y-4">
            <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
              Communication Hubs
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {communicationIntegrations.map((item) => (
                <IntegrationCard
                  key={item.id}
                  item={item}
                  onToggle={(checked) => handleToggle(item.id, checked)}
                />
              ))}
            </div>
          </div>

          <LeetCodeModal
            isOpen={isLeetCodeModalOpen}
            onClose={() => setIsLeetCodeModalOpen(false)}
            onSuccess={() => refreshStats()}
            currentUsername={stats?.leetcode_username}
            currentAllowPaid={stats?.allow_paid}
          />

          <ZerodhaModal
            isOpen={isZerodhaModalOpen}
            onClose={() => setIsZerodhaModalOpen(false)}
            onSuccess={() => refreshStats()}
          />

          <div className="border border-border rounded-md bg-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-0.5">
              <div className="text-sm font-medium text-foreground">Request an integration</div>
              <p className="text-xs text-muted-foreground">
                Suggest a new coding platform or notification webhook on Discord.
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="h-8 px-3 text-xs font-medium rounded-sm shrink-0 cursor-pointer"
              onClick={() => window.open("https://discord.gg/fJyw5FWep2", "_blank")}
            >
              Submit Suggestion
            </Button>
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}

function IntegrationCard({
  item,
  onConfigure,
  onLogin,
  onSync,
  isSyncing,
  onToggle,
}: {
  item: IntegrationItem
  onConfigure?: () => void
  onLogin?: () => void
  onSync?: () => void
  isSyncing?: boolean
  onToggle?: (checked: boolean) => void
}) {
  const isConnected = item.status === "connected"
  const [localChecked, setLocalChecked] = useState(isConnected)
  const [isPending, setIsPending] = useState(false)

  useEffect(() => {
    if (!isPending) {
      setLocalChecked(isConnected)
    }
  }, [isConnected, isPending])

  const handleSwitchChange = async (checked: boolean) => {
    if (!onToggle) return
    setLocalChecked(checked)
    setIsPending(true)
    try {
      await onToggle(checked)
    } catch {
      setLocalChecked(!checked)
    } finally {
      setIsPending(false)
    }
  }

  return (
    <div className="border border-border rounded-md bg-card flex flex-col justify-between">
      <div className="p-5 space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="size-9 rounded-sm border border-border bg-background flex items-center justify-center shrink-0">
              {item.icon}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-foreground">{item.name}</span>
                <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground border border-border px-1.5 py-0.5 rounded-sm">
                  {item.type}
                </span>
              </div>
              <div className="text-xs text-muted-foreground">{item.description}</div>
            </div>
          </div>
        </div>

        <p className="text-xs text-muted-foreground leading-relaxed">{item.details}</p>
      </div>

      <div className="px-5 py-3 border-t border-border flex items-center justify-between gap-3">
        {isConnected ? (
          <>
            <div className="flex items-center gap-2">
              <span className="size-1.5 rounded-full bg-[var(--syntax-success)]" />
              <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--syntax-success)]">
                Active
              </span>
            </div>
            <div className="flex items-center gap-2">
              {onSync && (
                <Button
                  variant="outline"
                  size="sm"
                  className="h-7 px-2.5 text-xs font-medium rounded-sm cursor-pointer"
                  onClick={onSync}
                  disabled={isSyncing}
                >
                  <IconRefresh className={`size-3 mr-1.5 ${isSyncing ? "animate-spin" : ""}`} />
                  {isSyncing ? "Syncing..." : "Sync History"}
                </Button>
              )}
              {onConfigure && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-7 rounded-sm cursor-pointer"
                  onClick={onConfigure}
                >
                  <IconSettings className="size-3.5" />
                </Button>
              )}
              {item.id === "zerodha" && onLogin && (
                <Button
                  variant="outline"
                  size="sm"
                  className="h-7 px-2.5 text-xs font-medium rounded-sm border-[var(--syntax-success)]/40 text-[var(--syntax-success)] hover:bg-[var(--syntax-success)]/10 cursor-pointer"
                  onClick={onLogin}
                >
                  Login
                </Button>
              )}
              <Switch
                checked={localChecked}
                disabled={isPending}
                onCheckedChange={(checked) => {
                  if (item.id !== "resend" && checked) return
                  handleSwitchChange(checked)
                }}
              />
            </div>
          </>
        ) : item.status === "disconnected" ? (
          <>
            <div className="flex items-center gap-2">
              <span className="size-1.5 rounded-full bg-[var(--syntax-warning)]" />
              <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--syntax-warning)]">
                Not Linked
              </span>
            </div>
            {item.id === "resend" ? (
              <Switch
                checked={localChecked}
                disabled={isPending}
                onCheckedChange={handleSwitchChange}
              />
            ) : (
              <Button
                variant="outline"
                size="sm"
                className="h-7 px-2.5 text-xs font-medium rounded-sm cursor-pointer"
                onClick={onConfigure}
              >
                Configure
              </Button>
            )}
          </>
        ) : (
          <>
            <div className="flex items-center gap-2 opacity-60">
              <span className="size-1.5 rounded-full bg-muted-foreground" />
              <span className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                Planned
              </span>
            </div>
            <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
              Soon
            </span>
          </>
        )}
      </div>
    </div>
  )
}
