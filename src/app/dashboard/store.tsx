import { AppSidebar } from "@/components/app-sidebar.tsx"
import { SiteHeader } from "@/components/site-header.tsx"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar.tsx"
import { Button } from "@/components/ui/button"
import { RiCopperCoinFill } from "react-icons/ri"
import { IconFlame, IconShieldLock, IconBolt, IconInfinity, IconSnowflake } from "@tabler/icons-react"
import { useState } from "react"
import { Skeleton } from "@/components/ui/skeleton.tsx"
import { useStats } from "@/contexts/StatsContext"
import { purchasePowerup } from "@/api/dashboard"
import { toast } from "sonner"

interface Powerup {
  id: string
  name: string
  description: string
  cost: number
  icon: React.ReactNode
  accentColor: string
  category: string
  comingSoon?: boolean
}

const powerups: Powerup[] = [
  {
    id: "streak-freeze",
    name: "Streak Freeze",
    description: "Equip this to protect your streak from breaking for one day if you miss your goal.",
    cost: 150,
    icon: <IconSnowflake className="size-5" />,
    accentColor: "text-[var(--syntax-info)] border-[var(--syntax-info)]/30 bg-[var(--syntax-info)]/10",
    category: "Protection",
  },
  {
    id: "penalty-shield",
    name: "Penalty Shield",
    description: "Avoid one automation-triggered penny stock purchase. Stay safe from the market!",
    cost: 250,
    icon: <IconShieldLock className="size-5" />,
    accentColor: "text-[var(--syntax-coin)] border-[var(--syntax-coin)]/30 bg-[var(--syntax-coin)]/10",
    category: "Financial",
  },
  {
    id: "daily-double",
    name: "Daily Double",
    description: "Double the GamCoins you earn for the next 24 hours. Grind harder, earn more.",
    cost: 400,
    icon: <IconBolt className="size-5" />,
    accentColor: "text-[var(--syntax-warning)] border-[var(--syntax-warning)]/30 bg-[var(--syntax-warning)]/10",
    category: "Boost",
    comingSoon: true,
  },
  {
    id: "streak-doubler",
    name: "Streak Doubler",
    description: "Adds a permanent +1 bonus to your daily streak count progression for 3 days.",
    cost: 600,
    icon: <IconFlame className="size-5" />,
    accentColor: "text-primary border-primary/30 bg-primary/10",
    category: "Boost",
    comingSoon: true,
  },
  {
    id: "immortality",
    name: "Market Immortality",
    description: "Full immunity from penny stock penalties for the next 3 failures. Limited time only.",
    cost: 1200,
    icon: <IconInfinity className="size-5" />,
    accentColor: "text-[var(--syntax-success)] border-[var(--syntax-success)]/30 bg-[var(--syntax-success)]/10",
    category: "Elite",
    comingSoon: true,
  },
]

export default function Store() {
  const { stats, refreshStats } = useStats()
  const [isPurchasing, setIsPurchasing] = useState<string | null>(null)

  const coins = stats?.gamcoins || 0

  const handlePurchase = async (powerup: Powerup) => {
    if (powerup.comingSoon) return

    setIsPurchasing(powerup.id)
    try {
      await purchasePowerup(powerup.id)
      await refreshStats()
      toast.success(`Successfully acquired ${powerup.name}! Check your inventory.`)
    } catch (error) {
      toast.error("Failed to acquire powerup. Please try again.")
      console.error(error)
    } finally {
      setIsPurchasing(null)
    }
  }

  if (!stats) {
    return (
      <SidebarProvider>
        <AppSidebar variant="inset" />
        <SidebarInset>
          <SiteHeader />
          <div className="flex flex-1 flex-col gap-6 p-4 md:p-6 max-w-6xl mx-auto w-full">
            <div className="space-y-2">
              <Skeleton className="h-7 w-44" />
              <Skeleton className="h-4 w-72" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[1, 2, 3, 4, 5].map((i) => (
                <Skeleton key={i} className="h-56 rounded-md" />
              ))}
            </div>
          </div>
        </SidebarInset>
      </SidebarProvider>
    )
  }

  return (
    <SidebarProvider>
      <AppSidebar variant="inset" />
      <SidebarInset>
        <SiteHeader />
        <div className="flex flex-1 flex-col gap-6 p-4 md:p-6 max-w-6xl mx-auto w-full">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-4">
            <div>
              <h1 className="text-xl font-semibold tracking-tight text-foreground">
                Powerup Store
              </h1>
              <p className="text-sm text-muted-foreground mt-0.5">
                Spend GamCoins earned from consistency to shield your streak and wallet.
              </p>
            </div>
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-sm border border-border bg-card">
              <RiCopperCoinFill className="size-4 text-[var(--syntax-warning)]" />
              <span className="font-mono text-sm font-semibold tabular-nums">
                {coins} <span className="text-xs font-normal text-muted-foreground">GC available</span>
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {powerups.map((powerup) => {
              const canAfford = coins >= powerup.cost
              const buying = isPurchasing === powerup.id

              return (
                <div
                  key={powerup.id}
                  className={`border border-border rounded-md bg-card p-5 flex flex-col justify-between gap-5 transition-colors ${
                    powerup.comingSoon ? "opacity-60" : "hover:border-foreground/25"
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div
                        className={`size-9 rounded-sm border flex items-center justify-center ${powerup.accentColor}`}
                      >
                        {powerup.icon}
                      </div>
                      <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground border border-border px-2 py-0.5 rounded-sm">
                        {powerup.comingSoon ? "Coming Soon" : powerup.category}
                      </span>
                    </div>

                    <div>
                      <h2 className="text-base font-semibold text-foreground">{powerup.name}</h2>
                      <p className="text-xs text-muted-foreground leading-relaxed mt-1">
                        {powerup.description}
                      </p>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-border flex items-center justify-between gap-3">
                    <div className="flex items-center gap-1.5">
                      <RiCopperCoinFill className="size-4 text-[var(--syntax-warning)]" />
                      <span className="font-mono text-base font-semibold tabular-nums">
                        {powerup.cost}
                      </span>
                      <span className="font-mono text-[11px] text-muted-foreground">GC</span>
                    </div>

                    <Button
                      size="sm"
                      variant={powerup.comingSoon || !canAfford ? "outline" : "default"}
                      className="h-8 px-3 text-xs font-medium rounded-sm cursor-pointer"
                      disabled={powerup.comingSoon || !canAfford || buying}
                      onClick={() => handlePurchase(powerup)}
                    >
                      {powerup.comingSoon
                        ? "Unavailable"
                        : buying
                          ? "Acquiring..."
                          : !canAfford
                            ? "Insufficient GC"
                            : "Acquire"}
                    </Button>
                  </div>
                </div>
              )
            })}
          </div>

          <div className="border border-border rounded-md bg-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--syntax-info)]">
                Rewards Logic
              </div>
              <p className="text-sm text-muted-foreground">
                Solve Hard problems on LeetCode to earn 50 GamCoins per submission, Medium for 25 GC, and Easy for 10 GC.
              </p>
            </div>
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
