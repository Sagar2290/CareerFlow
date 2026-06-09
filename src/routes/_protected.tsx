import { createFileRoute, redirect, Outlet, useRouter } from "@tanstack/react-router"
import { getSession } from "@/server/functions/auth"
import { authClient } from "@/lib/auth-client"
import ThemeToggle from "@/components/ThemeToggle"
import { Bell } from "lucide-react"
import { TooltipProvider } from "@/components/ui/tooltip"
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/app-sidebar"
import { Button } from "@/components/ui/button"
import { Toaster } from "@/components/ui/sonner"

export const Route = createFileRoute("/_protected")({
  beforeLoad: async ({ location }) => {
    const session = await getSession()

    if (!session) {
      throw redirect({
        to: "/login",
        search: { redirect: location.href },
      })
    }

    return { user: session.user }
  },
  component: ProtectedLayout,
})

function ProtectedLayout() {
  const router = useRouter()
  const { user } = Route.useRouteContext()

  const handleSignOut = async () => {
    await authClient.signOut({
      fetchOptions: {
        onSuccess: () => {
          void router.invalidate()
        },
      },
    })
  }

  return (
    <TooltipProvider>
      <SidebarProvider>
        <div
          className="flex h-screen w-screen overflow-hidden bg-background"
          style={{
            backgroundImage: `
              radial-gradient(circle at 0% 0%, color-mix(in oklch, var(--primary) 4%, transparent), transparent 45%),
              radial-gradient(circle at 100% 100%, color-mix(in oklch, var(--chart-2) 4%, transparent), transparent 45%)
            `
          }}
        >

          {/* Premium Modern AppSidebar */}
          <AppSidebar user={user} onSignOut={handleSignOut} />

          {/* Sidebar Inset Content */}
          <SidebarInset className="flex-1 flex flex-col h-full overflow-hidden bg-transparent">
            {/* Top Header bar */}
            <header className="flex h-16 items-center justify-between border-b border-border bg-card/10 px-6 backdrop-blur-md">
              <div className="flex items-center gap-4">
                <SidebarTrigger className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-card hover:bg-muted text-foreground transition-all duration-200" />
                <h2 className="text-sm font-bold text-muted-foreground hidden sm:block">
                  Welcome back, {user.name?.split(" ")[0]}!
                </h2>
              </div>

              {/* Right Actions */}
              <div className="flex items-center gap-3">
                {/* Search Bar (Simulated Command Trigger) */}
                {/* <div className="relative hidden sm:block w-48 lg:w-64">
                  <Search className="absolute top-2.5 left-3 h-4 w-4 text-muted-foreground" />
                  <input
                    type="text"
                    readOnly
                    placeholder="Search roles..."
                    className="w-full h-9 rounded-lg border border-border bg-muted/20 pl-9 pr-12 text-xs focus:outline-none focus:ring-1 focus:ring-primary/40 focus:border-primary/40 cursor-pointer transition-all duration-150"
                  />
                  <Kbd className="absolute right-2 top-2 hidden lg:inline-flex">
                    ⌘K
                  </Kbd>
                </div> */}

                {/* Notifications */}
                <Button variant="outline" size="icon" className="relative">
                  <Bell className="h-4 w-4 text-muted-foreground" />
                  <span className="absolute top-2.5 right-2.5 h-1.5 w-1.5 rounded-full bg-primary" />
                </Button>

                {/* Theme Toggle */}
                <ThemeToggle />
              </div>
            </header>

            {/* Viewport content */}
            <main className="flex-1 overflow-y-auto bg-background/30 p-4 md:p-6 lg:p-8">
              <Outlet />
            </main>
          </SidebarInset>
        </div>
        <Toaster />
      </SidebarProvider>
    </TooltipProvider>
  )
}
