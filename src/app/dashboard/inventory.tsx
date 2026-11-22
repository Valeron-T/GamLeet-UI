import { AppSidebar } from "@/components/app-sidebar.tsx"
import { SiteHeader } from "@/components/site-header.tsx"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar.tsx"
import { Skeleton } from "@/components/ui/skeleton"
import {
  IconSnowflake,
  IconShieldLock,
  IconBolt,
  IconFlame,
  IconInfinity,
  IconLock,
  IconTrophy,
} from "@tabler/icons-react"
import { useState, useEffect } from "react"
import { fetchUserInventory, fetchUserAchievements, InventoryItem, Achievement } from "@/api/dashboard"

const POWERUP_INFO: Record<string, { name: string; icon: React.ReactNode; color: string }> = {
  "streak-freeze": {
    name: "Streak Freeze",
    icon: <IconSnowflake className="size-5" />,
    color: "text-[var(--syntax-info)] border-[var(--syntax-info)]/30 bg-[var(--syntax-info)]/10",
  },
  "penalty-shield": {
    name: "Penalty Shield",
    icon: <IconShieldLock className="size-5" />,
    color: "text-[var(--syntax-coin)] border-[var(--syntax-coin)]/30 bg-[var(--syntax-coin)]/10",
  },
  "daily-double": {
    name: "Daily Double",
    icon: <IconBolt className="size-5" />,
    color: "text-[var(--syntax-warning)] border-[var(--syntax-warning)]/30 bg-[var(--syntax-warning)]/10",
  },
  "streak-doubler": {
    name: "Streak Doubler",
    icon: <IconFlame className="size-5" />,
    color: "text-primary border-primary/30 bg-primary/10",
  },
  immortality: {
    name: "Market Immortality",
    icon: <IconInfinity className="size-5" />,
    color: "text-[var(--syntax-success)] border-[var(--syntax-success)]/30 bg-[var(--syntax-success)]/10",
  },
}

const RARITY_BADGE_STYLES: Record<string, string> = {
  common: "text-muted-foreground border-border",
  rare: "text-[var(--syntax-info)] border-[var(--syntax-info)]/30 bg-[var(--syntax-info)]/10",
  epic: "text-[var(--syntax-coin)] border-[var(--syntax-coin)]/30 bg-[var(--syntax-coin)]/10",
  legendary: "text-[var(--syntax-warning)] border-[var(--syntax-warning)]/30 bg-[var(--syntax-warning)]/10",
}

export default function Inventory() {
  const [inventory, setInventory] = useState<InventoryItem[]>([])
  const [achievements, setAchievements] = useState<Achievement[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([fetchUserInventory(), fetchUserAchievements()])
      .then(([inv, ach]) => {
        setInventory(inv.items)
        setAchievements(ach.achievements)
      })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  const unlockedCount = achievements.filter((a) => a.unlocked).length

  if (loading) {
    return (
      <SidebarProvider>
        <AppSidebar variant="inset" />
        <SidebarInset>
          <SiteHeader />
          <div className="flex flex-1 flex-col gap-6 p-4 md:p-6 max-w-6xl mx-auto w-full">
            <Skeleton className="h-8 w-48" />
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[1, 2, 3, 4].map((i) => (
                <Skeleton key={i} className="h-24 rounded-md" />
              ))}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <Skeleton key={i} className="h-24 rounded-md" />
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
                Inventory &amp; Achievements
              </h1>
              <p className="text-sm text-muted-foreground mt-0.5">
                Your active powerups and unlocked milestones.
              </p>
            </div>
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-sm border border-border bg-card">
              <IconTrophy className="size-4 text-[var(--syntax-warning)]" />
              <span className="font-mono text-xs font-medium tabular-nums">
                {unlockedCount}/{achievements.length} unlocked
              </span>
            </div>
          </div>

          <section className="border border-border rounded-md bg-card">
            <div className="px-5 py-3.5 border-b border-border flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                Owned Powerups
              </span>
              <span className="font-mono text-xs tabular-nums text-muted-foreground">
                {inventory.length} {inventory.length === 1 ? "type" : "types"}
              </span>
            </div>

            <div className="p-5">
              {inventory.length === 0 ? (
                <div className="py-6 text-sm text-muted-foreground">
                  No powerups in your inventory yet. Visit the Powerup Store to acquire Streak Freezes or Penalty Shields.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                  {inventory.map((item) => {
                    const info = POWERUP_INFO[item.item_id] || {
                      name: item.item_id,
                      icon: <IconBolt className="size-5" />,
                      color: "text-muted-foreground border-border bg-muted/30",
                    }
                    return (
                      <div
                        key={item.item_id}
                        className="p-4 rounded-sm border border-border bg-background flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className={`size-9 rounded-sm border flex items-center justify-center shrink-0 ${info.color}`}>
                            {info.icon}
                          </div>
                          <span className="text-sm font-medium text-foreground truncate">
                            {info.name}
                          </span>
                        </div>
                        <span className="font-mono text-xs font-semibold tabular-nums px-2 py-0.5 rounded-sm border border-border bg-card">
                          x{item.quantity}
                        </span>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </section>

          <section className="border border-border rounded-md bg-card">
            <div className="px-5 py-3.5 border-b border-border">
              <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                Milestones
              </span>
            </div>

            <div className="p-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {achievements.map((ach) => (
                <div
                  key={ach.id}
                  className={`p-4 rounded-sm border transition-colors ${
                    ach.unlocked
                      ? "border-border bg-background"
                      : "border-border/60 bg-muted/20 opacity-55"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className={`text-2xl leading-none ${ach.unlocked ? "" : "grayscale"}`}>
                      {ach.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-medium text-foreground truncate">
                          {ach.name}
                        </span>
                        <span
                          className={`font-mono text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded-sm border shrink-0 ${
                            RARITY_BADGE_STYLES[ach.rarity] || RARITY_BADGE_STYLES.common
                          }`}
                        >
                          {ach.rarity}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                        {ach.description}
                      </p>
                      {ach.unlocked && ach.unlocked_at ? (
                        <div className="mt-2 font-mono text-[10px] text-muted-foreground">
                          Unlocked {new Date(ach.unlocked_at).toLocaleDateString()}
                        </div>
                      ) : (
                        <div className="mt-2 flex items-center gap-1 font-mono text-[10px] text-muted-foreground">
                          <IconLock className="size-3" /> Locked
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
