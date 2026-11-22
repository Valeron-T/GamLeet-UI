import { AppSidebar } from "@/components/app-sidebar.tsx"
import { SectionCards } from "@/components/section-cards.tsx"
import SimpleTimer from "@/components/simple-timer"
import { SiteHeader } from "@/components/site-header.tsx"
import TaskQuestion from "@/components/task-question"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar.tsx"
import { Progress } from "@/components/ui/progress"
import { Button } from "@/components/ui/button"
import { Calendar, RefreshCcw, Share2, Store as StoreIcon, ArrowUpRight } from "lucide-react"
import { useEffect, useState } from "react"
import { fetchDailyQuestions, DailyQuestionsResponse, syncUserProgress } from "@/api/dashboard"
import { Skeleton } from "@/components/ui/skeleton.tsx"
import { toast } from "sonner"
import { useStats } from "@/contexts/StatsContext"
import { useAuth } from "@/contexts/AuthContext"
import { useNavigate } from "react-router"
import { TourGuide } from "@/components/walkthrough/tour-guide"
import { ActivityGraphModal } from "@/components/ActivityGraphModal"

function TaskQuestionSkeleton() {
  return (
    <div className="flex items-center justify-between px-5 py-4 border-b border-border last:border-b-0">
      <div className="flex flex-col gap-2 w-full">
        <Skeleton className="h-4 w-2/3" />
        <div className="flex gap-2">
          <Skeleton className="h-3 w-16" />
          <Skeleton className="h-3 w-20" />
        </div>
      </div>
      <Skeleton className="h-8 w-20 rounded-sm" />
    </div>
  )
}

export default function Home() {
  const now = new Date()
  const targetTime = new Date()
  targetTime.setHours(15, 30, 0, 0)

  let remainingTimeInSeconds = Math.floor((targetTime.getTime() - now.getTime()) / 1000)
  if (remainingTimeInSeconds < 0) {
    remainingTimeInSeconds += 24 * 60 * 60
  }

  const { stats, refreshStats } = useStats()
  const { isLoading: authLoading, isAuthenticated } = useAuth()
  const navigate = useNavigate()
  const totalDuration = 3600 * 8
  const [dailyData, setDailyData] = useState<DailyQuestionsResponse | null>(null)
  const [syncing, setSyncing] = useState(false)
  const [isShareModalOpen, setIsShareModalOpen] = useState(false)

  useEffect(() => {
    if (authLoading) return
    if (!isAuthenticated) {
      setDailyData(null)
      return
    }

    let cancelled = false

    fetchDailyQuestions()
      .then((data) => {
        if (!cancelled) setDailyData(data)
      })
      .catch((error) => {
        if (!cancelled) console.error(error)
      })

    return () => {
      cancelled = true
    }
  }, [authLoading, isAuthenticated])

  const handleSync = async () => {
    setSyncing(true)
    try {
      await syncUserProgress()
      const [, newData] = await Promise.all([refreshStats(), fetchDailyQuestions()])
      setDailyData(newData)
      toast.success("Progress synchronized with LeetCode!")
    } catch (error) {
      console.error("Sync failed:", error)
      toast.error("Failed to sync with LeetCode. Try again later.")
    } finally {
      setSyncing(false)
    }
  }

  const solvedCount = dailyData
    ? (dailyData.problems.easy.status === "completed" ? 1 : 0) +
      (dailyData.problems.medium.status === "completed" ? 1 : 0) +
      (dailyData.problems.hard.status === "completed" ? 1 : 0)
    : 0
  const progressValue = Math.round((solvedCount / 3) * 100)
  const dailyDone = dailyData?.daily_problem?.status === "completed"

  return (
    <SidebarProvider>
      <TourGuide />
      <AppSidebar variant="inset" />
      <SidebarInset>
        <SiteHeader />
        <div className="flex flex-1 flex-col">
          <div className="@container/main flex flex-1 flex-col gap-6 py-5">
            <SectionCards />

            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 px-4 lg:px-6">
              {/* Left Pane: Daily Quota */}
              <div className="lg:col-span-3 border border-border rounded-md bg-card flex flex-col">
                <div className="px-5 py-4 border-b border-border flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h1 className="text-base font-semibold tracking-tight text-foreground">
                      Daily Quota
                    </h1>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Solve at least 1 problem before 15:30 IST to hold your streak.
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xs tabular-nums text-muted-foreground">
                      {solvedCount} / 3 cleared
                    </span>
                    <Button
                      size="sm"
                      onClick={handleSync}
                      disabled={syncing}
                      className="h-8 px-3 text-xs font-medium rounded-sm cursor-pointer"
                    >
                      <RefreshCcw className={`size-3.5 mr-1.5 ${syncing ? "animate-spin" : ""}`} />
                      {syncing ? "Syncing..." : "Sync LeetCode"}
                    </Button>
                  </div>
                </div>

                <div className="flex-1">
                  {stats && !stats.leetcode_connected ? (
                    <div className="flex flex-col items-start justify-center p-8 gap-4">
                      <div className="space-y-1">
                        <h3 className="text-sm font-semibold text-foreground">
                          LeetCode account not connected
                        </h3>
                        <p className="text-xs text-muted-foreground max-w-md">
                          Link your LeetCode username to pull daily problems, verify submissions, and earn GamCoins and XP.
                        </p>
                      </div>
                      <Button
                        size="sm"
                        onClick={() => navigate("/integrations")}
                        className="h-8 px-3 text-xs font-medium rounded-sm cursor-pointer"
                      >
                        Connect LeetCode
                        <ArrowUpRight className="size-3.5 ml-1" />
                      </Button>
                    </div>
                  ) : dailyData ? (
                    <div>
                      <TaskQuestion
                        title={dailyData.problems.easy.title}
                        tags={dailyData.problems.easy.topics?.split(", ") || []}
                        state={dailyData.problems.easy.status}
                        difficulty={
                          dailyData.problems.easy.difficulty.toLowerCase().startsWith("h")
                            ? "hard"
                            : dailyData.problems.easy.difficulty.toLowerCase().startsWith("m")
                              ? "med"
                              : "easy"
                        }
                        slug={dailyData.problems.easy.slug}
                      />
                      <TaskQuestion
                        title={dailyData.problems.medium.title}
                        tags={dailyData.problems.medium.topics?.split(", ") || []}
                        state={dailyData.problems.medium.status}
                        difficulty={
                          dailyData.problems.medium.difficulty.toLowerCase().startsWith("h")
                            ? "hard"
                            : dailyData.problems.medium.difficulty.toLowerCase().startsWith("m")
                              ? "med"
                              : "easy"
                        }
                        slug={dailyData.problems.medium.slug}
                      />
                      <TaskQuestion
                        title={dailyData.problems.hard.title}
                        tags={dailyData.problems.hard.topics?.split(", ") || []}
                        state={dailyData.problems.hard.status}
                        difficulty={
                          dailyData.problems.hard.difficulty.toLowerCase().startsWith("h")
                            ? "hard"
                            : dailyData.problems.hard.difficulty.toLowerCase().startsWith("m")
                              ? "med"
                              : "easy"
                        }
                        slug={dailyData.problems.hard.slug}
                      />
                    </div>
                  ) : (
                    <div>
                      {[1, 2, 3].map((i) => (
                        <TaskQuestionSkeleton key={i} />
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Right Pane: Cutoff Clock & Quick Operations */}
              <div className="lg:col-span-2 flex flex-col gap-6">
                <div className="border border-border rounded-md bg-card p-5 flex flex-col gap-5">
                  <div className="flex items-start justify-between gap-4">
                    <SimpleTimer
                      totalDuration={totalDuration}
                      initialRemainingTime={remainingTimeInSeconds}
                      onComplete={() => console.log("Timer done")}
                    />
                    <span className="font-mono text-[11px] uppercase tracking-wider px-2 py-0.5 rounded-sm border border-[var(--syntax-info)]/30 bg-[var(--syntax-info)]/10 text-[var(--syntax-info)]">
                      {stats?.difficulty_mode || "Armed"}
                    </span>
                  </div>

                  <div className="space-y-2 pt-2 border-t border-border">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">Daily Progress</span>
                      <span
                        className={`font-mono font-medium tabular-nums ${
                          progressValue === 100
                            ? "text-[var(--syntax-success)]"
                            : "text-foreground"
                        }`}
                      >
                        {progressValue}%
                      </span>
                    </div>
                    <Progress value={progressValue} className="h-1.5 bg-muted rounded-none" />
                  </div>
                </div>

                <div className="border border-border rounded-md bg-card divide-y divide-border">
                  <div className="px-5 py-3">
                    <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                      Quick Actions
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => navigate("/store")}
                    className="w-full px-5 py-3.5 flex items-center justify-between text-left hover:bg-accent/40 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <StoreIcon className="size-4 text-primary" />
                      <div>
                        <div className="text-sm font-medium text-foreground">Powerup Store</div>
                        <div className="text-xs text-muted-foreground">
                          Buy Streak Freezes &amp; Penalty Shields
                        </div>
                      </div>
                    </div>
                    <ArrowUpRight className="size-4 text-muted-foreground" />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      const link =
                        dailyData?.daily_link ||
                        (dailyData?.daily_problem?.slug
                          ? `https://leetcode.com/problems/${dailyData.daily_problem.slug}`
                          : null)

                      if (link) {
                        window.open(link, "_blank")
                      } else {
                        toast.info("Daily problem link not available yet")
                      }
                    }}
                    className="w-full px-5 py-3.5 flex items-center justify-between text-left hover:bg-accent/40 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <Calendar
                        className={`size-4 ${
                          dailyDone ? "text-[var(--syntax-success)]" : "text-[var(--syntax-warning)]"
                        }`}
                      />
                      <div>
                        <div className="text-sm font-medium text-foreground">
                          LeetCode Daily Challenge
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {dailyDone ? "Completed today" : "Bonus +30 GC on completion"}
                        </div>
                      </div>
                    </div>
                    <span
                      className={`font-mono text-[11px] uppercase tracking-wider ${
                        dailyDone ? "text-[var(--syntax-success)]" : "text-muted-foreground"
                      }`}
                    >
                      {dailyDone ? "Done" : "+30 GC"}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsShareModalOpen(true)}
                    className="w-full px-5 py-3.5 flex items-center justify-between text-left hover:bg-accent/40 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <Share2 className="size-4 text-[var(--syntax-info)]" />
                      <div>
                        <div className="text-sm font-medium text-foreground">
                          Share Activity Card
                        </div>
                        <div className="text-xs text-muted-foreground">
                          Export your streak &amp; submission heatmap
                        </div>
                      </div>
                    </div>
                    <ArrowUpRight className="size-4 text-muted-foreground" />
                  </button>
                </div>
              </div>
            </div>

            <ActivityGraphModal
              isOpen={isShareModalOpen}
              onClose={() => setIsShareModalOpen(false)}
            />
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
