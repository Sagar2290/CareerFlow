import * as React from "react"
import { Link, useLocation } from "@tanstack/react-router"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar"
import { Button } from "@/components/ui/button"
import { useApplications } from "@/hooks/use-applications"
import {
  LayoutDashboard,
  Briefcase,
  Calendar,
  Sparkles,
  TrendingUp,
  Settings,
  LogOut,
  User,
  Zap,
  Target,
} from "lucide-react"

interface AppSidebarProps extends React.ComponentProps<typeof Sidebar> {
  user: {
    name?: string | null
    email?: string | null
    image?: string | null
  }
  onSignOut: () => Promise<void>
}

export function AppSidebar({ user, onSignOut, ...props }: AppSidebarProps) {
  const location = useLocation()
  const { stats } = useApplications((user as any).monthlyGoal || 50)
  const { setOpenMobile } = useSidebar()

  const navItems = [
    { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { label: "Applications", href: "/applications", icon: Briefcase },
    { label: "AI Resume Tailor", href: "/resume-tailor", icon: Sparkles },
    { label: "Interviews", href: "/interviews", icon: Calendar },
    { label: "Offer Analysis", href: "/offers", icon: TrendingUp },
    { label: "Settings", href: "/settings", icon: Settings },
  ]

  return (
    <Sidebar collapsible="icon" className="border-r border-sidebar-border bg-sidebar" {...props}>
      {/* Sidebar Header - Workspace Branding */}
      <SidebarHeader className="flex h-16 flex-row items-center gap-3 px-4 border-b border-sidebar-border select-none">
        <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-linear-to-tr from-primary to-chart-2 shadow-sm">
          <Zap className="size-5 text-primary-foreground" />
        </div>
        <div className="flex flex-col min-w-0 group-data-[collapsible=icon]:hidden">
          <span className="font-heading text-sm font-extrabold tracking-tight bg-linear-to-r from-primary to-chart-2 bg-clip-text text-transparent leading-none">
            CareerFlow
          </span>
          <span className="text-[9px] font-mono text-muted-foreground mt-1.5 tracking-wider uppercase">
            Command Deck
          </span>
        </div>
      </SidebarHeader>

      {/* Sidebar Content - Main Navigation */}
      <SidebarContent className="p-3 gap-6">
        <SidebarMenu className="gap-1">
          {navItems.map((item) => {
            const isCurrentlyActive = location.pathname.startsWith(item.href)
            return (
              <SidebarMenuItem key={item.href}>
                <SidebarMenuButton
                  tooltip={item.label}
                  isActive={isCurrentlyActive}
                  onClick={() => setOpenMobile(false)}
                  className="transition-colors duration-150 rounded-lg hover:bg-sidebar-accent hover:text-sidebar-accent-foreground data-active:bg-primary/10 data-active:text-primary data-active:font-semibold"
                  render={
                    <Link to={item.href} />
                  }
                >
                  <item.icon className="size-4.5 shrink-0" />
                  <span>{item.label}</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            )
          })}
        </SidebarMenu>

        {/* Minimalist Floating Target Widget */}
        <Link to="/dashboard" onClick={() => setOpenMobile(false)} className="mt-auto mx-1 px-3 py-3.5 rounded-xl border border-sidebar-border bg-sidebar-accent/30 group-data-[collapsible=icon]:hidden hover:bg-sidebar-accent/50 transition-all duration-300">
          <div className="flex items-center gap-2 text-xs font-bold text-foreground">
            <Target className="size-3.5 text-primary shrink-0" />
            <span>Monthly Target</span>
          </div>
          <div className="w-full bg-muted rounded-full h-1 mt-2.5 overflow-hidden">
            <div className="bg-primary h-1 rounded-full transition-all duration-700" style={{ width: `${stats.monthlyGoalPct}%` }} />
          </div>
          <p className="text-[9px] text-muted-foreground mt-2 font-semibold text-right leading-none">
            {Math.round(stats.monthlyGoalPct)}% Achieved
          </p>
        </Link>
      </SidebarContent>

      {/* Sidebar Footer - Profile Info & Actions */}
      <SidebarFooter className="p-3 border-t border-sidebar-border bg-sidebar-accent/10">
        <div className="flex items-center gap-2.5 mb-2.5 group-data-[collapsible=icon]:justify-center min-w-0">
          {user.image ? (
            <img
              src={user.image}
              alt={user.name || "User"}
              className="size-8 rounded-full border border-sidebar-border object-cover shrink-0"
            />
          ) : (
            <div className="flex size-8 shrink-0 items-center justify-center rounded-full border border-sidebar-border bg-primary/10 text-primary">
              <User className="size-4" />
            </div>
          )}
          <div className="min-w-0 flex-1 group-data-[collapsible=icon]:hidden">
            <p className="text-xs font-bold text-foreground truncate leading-tight">
              {user.name}
            </p>
            <p className="text-[9px] text-muted-foreground truncate mt-0.5 leading-tight">
              {user.email}
            </p>
          </div>
        </div>
        <Button
          variant="ghost"
          onClick={onSignOut}
          className="w-full flex items-center justify-center gap-2 rounded-lg border border-sidebar-border bg-sidebar px-2.5 py-2.5 text-xs font-semibold text-destructive hover:bg-destructive/10 hover:text-destructive transition-colors duration-150 group-data-[collapsible=icon]:p-2"
          title="Sign Out"
        >
          <LogOut className="size-3.5 shrink-0" />
          <span className="group-data-[collapsible=icon]:hidden">Sign Out</span>
        </Button>
      </SidebarFooter>
    </Sidebar>
  )
}
