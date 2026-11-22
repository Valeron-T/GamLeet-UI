import * as React from "react"
import {
  IconChartBar,
  IconDashboard,
  IconSettings,
  IconBuildingStore,
  IconBackpack,
  IconTrophy,
  IconTarget,
  IconPlug,
  IconHelp,
  IconBrandGithub,
  IconBrandDiscord,
  IconWorld,
  IconRocket,
  IconListCheck,
} from "@tabler/icons-react"
import { useStats } from "@/contexts/StatsContext"

import { NavMain } from "@/components/nav-main.tsx"
import { NavUser } from "@/components/nav-user.tsx"
import { NavSource } from "@/components/nav-source.tsx"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarSeparator,
} from "@/components/ui/sidebar.tsx"

const data = {
  navOverview: [
    {
      title: "Dashboard",
      url: "/dashboard",
      icon: IconDashboard,
    },
    {
      title: "Problem Sets",
      url: "/problem-sets",
      icon: IconListCheck,
      id: "sidebar-problem-sets",
    },
    {
      title: "Leaderboard",
      url: "/leaderboard",
      icon: IconTrophy,
      badge: "Soon",
    },
    {
      title: "Analytics",
      url: "/analytics",
      icon: IconChartBar,
      badge: "Soon",
    },
  ],
  navArsenal: [
    {
      title: "Stakes",
      url: "/stakes",
      icon: IconTarget,
    },
    {
      title: "Powerup Store",
      url: "/store",
      icon: IconBuildingStore,
      id: "sidebar-store",
    },
    {
      title: "Inventory",
      url: "/inventory",
      icon: IconBackpack,
    },
  ],
  navSystem: [
    {
      title: "Integrations",
      url: "/integrations",
      icon: IconPlug,
      id: "sidebar-integrations",
    },
    {
      title: "Settings",
      url: "/settings",
      icon: IconSettings,
    },
    {
      title: "Get Help",
      url: "/help",
      icon: IconHelp,
    },
  ],
  navSecondary: [
    {
      title: "GitHub",
      url: "https://github.com/Valeron-T/GamLeet",
      icon: IconBrandGithub,
    },
    {
      title: "Discord",
      url: "https://discord.gg/fJyw5FWep2",
      icon: IconBrandDiscord,
    },
    {
      title: "Website",
      url: "https://valeron.me",
      icon: IconWorld,
    },
    {
      title: "What's Next",
      url: "/whats-next",
      icon: IconRocket,
    },
  ],
}

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const { stats } = useStats()
  const [user, setUser] = React.useState({
    name: "Loading...",
    email: "...",
    avatar: "/avatars/shadcn.jpg",
  })

  React.useEffect(() => {
    if (stats) {
      setUser({
        name: stats.name || "User",
        email: stats.email || "",
        avatar: "", // Rely on initials fallback
      })
    }
  }, [stats])

  return (
    <Sidebar id="sidebar" collapsible="offcanvas" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <div className="flex items-center justify-between px-2 py-1.5">
              <div className="flex items-center gap-2.5">
                <img src="/images/gameleet_icon.png" alt="GamLeet Logo" className="h-6 w-auto" />
                <span className="text-sm font-semibold tracking-tight text-foreground">GamLeet</span>
              </div>
              <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                v1.0
              </span>
            </div>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent className="gap-0 overflow-x-hidden">
        <NavMain items={data.navOverview} label="Overview" />
        <NavMain items={data.navArsenal} label="Arsenal" />
        <NavMain items={data.navSystem} label="System" />
        <div className="mt-auto overflow-hidden">
          <SidebarSeparator />
          <NavSource items={data.navSecondary} />
        </div>
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={user} />
      </SidebarFooter>
    </Sidebar>
  )
}
