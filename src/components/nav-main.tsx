import { Link, useLocation } from "react-router"
import { type Icon } from "@tabler/icons-react"

import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"

export function NavMain({
  items,
  label,
  className,
}: {
  items: {
    title: string
    url: string
    icon?: Icon
    badge?: string
    id?: string
  }[]
  label?: string
  className?: string
}) {
  const location = useLocation()

  return (
    <SidebarGroup className={className}>
      {label && (
        <SidebarGroupLabel className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
          {label}
        </SidebarGroupLabel>
      )}
      <SidebarGroupContent>
        <SidebarMenu>
          {items.map((item) => {
            const isExternal = item.url.startsWith("http")
            const isActive = !isExternal && location.pathname === item.url

            return (
              <SidebarMenuItem key={item.title}>
                <SidebarMenuButton
                  asChild
                  tooltip={item.title}
                  id={item.id}
                  isActive={isActive}
                  className={
                    isActive
                      ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium border border-border/80"
                      : "text-muted-foreground hover:text-foreground border border-transparent"
                  }
                >
                  {isExternal ? (
                    <a href={item.url} target="_blank" rel="noopener noreferrer">
                      {item.icon && <item.icon className="size-4" />}
                      <span className="text-[13px]">{item.title}</span>
                    </a>
                  ) : (
                    <Link to={item.url}>
                      {item.icon && (
                        <item.icon
                          className={`size-4 ${isActive ? "text-primary" : ""}`}
                        />
                      )}
                      <span className="text-[13px]">{item.title}</span>
                      {item.badge && (
                        <span className="ml-auto font-mono text-[10px] uppercase tracking-wider text-muted-foreground border border-border px-1.5 py-0.5 rounded-sm">
                          {item.badge}
                        </span>
                      )}
                    </Link>
                  )}
                </SidebarMenuButton>
              </SidebarMenuItem>
            )
          })}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  )
}
