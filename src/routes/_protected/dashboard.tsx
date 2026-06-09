import { createFileRoute, Link } from "@tanstack/react-router"
import { Button } from "@/components/ui/button"
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card"
import {
  Briefcase,
  Calendar,
  Sparkles,
  TrendingUp,
  Building2,
  Clock,
  ArrowRight,
  Plus,
  Send,
  CheckCircle,
  Lightbulb,
} from "lucide-react"
import { applicationsQueryOptions } from "@/lib/query-options"
import { useApplications } from "@/hooks/use-applications"
import { PageHeader } from "@/components/PageHeader"
import { StatCard } from "@/components/StatCard"
import { InsightCard } from "@/components/InsightCard"
import { CircularProgress } from "@/components/CircularProgress"
import { EmptyState } from "@/components/EmptyState"

function DashboardLoadingSkeleton() {
  return (
    <div className="flex flex-col gap-6 max-w-7xl mx-auto w-full animate-pulse">
      {/* Header Banner */}
      <div className="flex flex-col gap-1.5 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="h-9 w-48 bg-muted rounded-xl mb-2" />
          <div className="h-4 w-72 bg-muted/60 rounded-lg" />
        </div>
        <div className="flex items-center gap-3 mt-4 md:mt-0">
          <div className="h-9 w-32 bg-muted rounded-xl" />
          <div className="h-9 w-36 bg-muted rounded-xl" />
        </div>
      </div>

      {/* Hero Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="border border-border/40 bg-card/20 rounded-xl p-4 flex flex-col justify-between h-28 relative overflow-hidden">
            <div className="flex flex-row items-center justify-between">
              <div className="h-3 w-28 bg-muted rounded-md" />
              <div className="h-8 w-8 rounded-lg bg-muted shrink-0" />
            </div>
            <div className="h-7 w-12 bg-muted rounded-md mt-2" />
            <div className="h-3 w-32 bg-muted/60 rounded-md mt-2" />
          </div>
        ))}
      </div>

      {/* Primary Layout Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 flex flex-col gap-6">
          <div className="border border-border/40 bg-card/20 rounded-xl p-5 min-h-[300px] flex flex-col justify-between">
            <div className="space-y-2 border-b border-border/20 pb-4">
              <div className="h-5 w-40 bg-muted rounded-md" />
              <div className="h-3.5 w-60 bg-muted/60 rounded-md" />
            </div>
            <div className="flex-1 mt-4 space-y-4">
              {[1, 2, 3].map((j) => (
                <div key={j} className="flex items-center justify-between py-2 border-b border-border/10">
                  <div className="space-y-1.5 flex-1">
                    <div className="h-4 w-64 bg-muted rounded-md" />
                    <div className="h-3 w-16 bg-muted/50 rounded-md" />
                  </div>
                  <div className="h-6 w-16 bg-muted/40 rounded-full" />
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-6">
          <div className="border border-border/40 bg-card/20 rounded-xl p-5 flex flex-col items-center text-center min-h-[300px]">
            <div className="space-y-2 border-b border-border/20 pb-4 w-full text-left">
              <div className="h-5 w-36 bg-muted rounded-md" />
              <div className="h-3.5 w-56 bg-muted/60 rounded-md" />
            </div>
            <div className="h-32 w-32 rounded-full bg-muted/30 flex items-center justify-center mt-6">
              <div className="h-24 w-24 rounded-full bg-background" />
            </div>
            <div className="h-4 w-36 bg-muted rounded-md mt-6" />
            <div className="h-3.5 w-52 bg-muted/60 rounded-md mt-2" />
          </div>
        </div>
      </div>
    </div>
  )
}

export const Route = createFileRoute("/_protected/dashboard")({
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData(applicationsQueryOptions())
  },
  pendingComponent: DashboardLoadingSkeleton,
  component: DashboardView,
})

function DashboardView() {
  const { user } = Route.useRouteContext()
  const monthlyGoal = (user as any)?.monthlyGoal || 50
  const { stats, upcomingInterviews: rawInterviews, recentActivity } = useApplications(monthlyGoal)

  // Map upcoming interviews dynamically from active interview stages
  const interviews = rawInterviews
    .slice(0, 4)
    .map((a, index) => {
      const activityDate = new Date(a.lastActivityAt || a.appliedAt)
      return {
        id: a.id,
        date: activityDate.toLocaleDateString("en-US", { month: "short", day: "2-digit" }).toUpperCase(),
        role: a.role,
        company: a.company,
        time: "Scheduled Round",
        round: index % 2 === 0 ? "Technical Screen" : "Hiring Manager Interview",
        roundColor: index % 2 === 0
          ? "bg-amber-500/10 text-amber-500 border-amber-500/20"
          : "bg-primary/10 text-primary border-primary/20",
      }
    })

  const activities = recentActivity
    .map((a) => {
      const activityDate = new Date(a.lastActivityAt || a.appliedAt)
      const diffTime = Math.abs(new Date().getTime() - activityDate.getTime())
      const diffHrs = Math.floor(diffTime / (1000 * 60 * 60))

      let relativeTime = "Just now"
      if (diffHrs >= 24) {
        relativeTime = `${Math.floor(diffHrs / 24)}d ago`
      } else if (diffHrs > 0) {
        relativeTime = `${diffHrs}h ago`
      }

      const statusLabels: any = {
        wishlist: "saved to Wishlist",
        applied: "submitted as Applied",
        interview: "moved to Interviewing",
        offer: "secured an Offer 🎉",
        rejected: "marked as Rejected",
        declined: "marked as Declined/Withdrawn",
        interviewing: "moved to Interviewing",
      }

      const statusColors: any = {
        wishlist: "bg-zinc-500",
        applied: "bg-indigo-500",
        interview: "bg-amber-500",
        interviewing: "bg-amber-500",
        offer: "bg-emerald-500",
        rejected: "bg-destructive",
        declined: "bg-zinc-600",
      }

      return {
        id: a.id,
        title: `${a.role} at ${a.company} was ${statusLabels[a.stage] || "updated"}`,
        time: relativeTime,
        type: a.stage,
        color: statusColors[a.stage] || "bg-primary",
      }
    })

  return (
    <div className="flex flex-col gap-6 max-w-7xl mx-auto w-full">
      <PageHeader
        title="Dashboard"
        description="Here is your job search command center overview."
        actions={
          <>
            <Button
              size="sm"
              className="font-medium gap-1.5 bg-primary/15 border border-primary/20 text-primary hover:bg-primary/25 hover:text-primary transition-all duration-200 cursor-pointer"
              nativeButton={false}
              render={<Link to="/resume-tailor" />}
            >
              <Sparkles className="h-4 w-4" />
              <span>Tailor Resume</span>
            </Button>
            <Button
              size="sm"
              className="font-semibold gap-1 cursor-pointer"
              nativeButton={false}
              render={<Link to="/applications" />}
            >
              <Plus className="h-4 w-4" />
              <span>New Application</span>
            </Button>
          </>
        }
      />

      {/* Hero Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Active Applications"
          value={stats.active}
          icon={Briefcase}
          accentColor="text-primary"
          subtitle={
            <>
              <TrendingUp className="h-3.5 w-3.5" />
              <span>Pipeline tracked live</span>
            </>
          }
        />
        <StatCard
          label="Interviews Scheduled"
          value={stats.interviews}
          icon={Calendar}
          accentColor="text-amber-500"
          subtitle={
            <>
              <Clock className="h-3.5 w-3.5" />
              <span>{stats.interviews > 0 ? "Preparation active" : "No upcoming scheduled"}</span>
            </>
          }
        />
        <StatCard
          label="Offers Secured"
          value={stats.offers}
          icon={CheckCircle}
          accentColor="text-emerald-500"
          subtitle={
            <>
              <TrendingUp className="h-3.5 w-3.5" />
              <span>{stats.offers > 0 ? "Negotiations ready" : "Aiming for offers"}</span>
            </>
          }
        />
        <StatCard
          label="Applied This Month"
          value={stats.currentMonthApps}
          icon={Send}
          accentColor="text-primary"
          progress={{ current: stats.currentMonthApps, goal: monthlyGoal }}
          subtitle={
            <span className="w-full text-right ml-auto">
              {Math.round(stats.monthlyGoalPct)}% of monthly goal ({monthlyGoal})
            </span>
          }
        />
      </div>

      {/* Bento Layout Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 flex flex-col gap-6">
          <Card className="hover:border-foreground/10 hover:shadow-md transition-all duration-300">
            <CardHeader className="flex flex-row items-center justify-between border-b border-border/60 pb-4">
              <div>
                <CardTitle className="text-lg font-bold text-foreground">Upcoming Interviews</CardTitle>
                <CardDescription>Scheduled discussions with recruiters and teams</CardDescription>
              </div>
              <Button
                variant="ghost"
                size="sm"
                className="text-primary hover:text-primary/80 font-medium text-xs gap-1 cursor-pointer"
                nativeButton={false}
                render={<Link to="/interviews" />}
              >
                <span>Prep Hub</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </CardHeader>
            <CardContent className="pt-4 flex flex-col gap-3">
              {interviews.length === 0 ? (
                <EmptyState
                  icon={Calendar}
                  title="No interviews scheduled yet"
                  description="Move roles to 'Interviewing' on your Kanban board to start prepping."
                  className="py-6 border-none bg-transparent"
                />
              ) : (
                interviews.map((item) => (
                  <Link
                    to="/applications"
                    search={{ app: item.id }}
                    key={item.id}
                    className="flex items-center justify-between p-4 rounded-xl border border-border bg-card/40 hover:border-primary/30 hover:bg-card/70 hover:shadow-xs hover:-translate-y-0.5 transition-all duration-300 group"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-muted rounded-xl flex flex-col items-center justify-center border border-border/80 shrink-0 text-center">
                        <span className="text-[9px] font-bold text-muted-foreground tracking-wider leading-none">
                          {item.date.split(" ")[0]}
                        </span>
                        <span className="text-lg font-extrabold text-foreground leading-none mt-0.5">
                          {item.date.split(" ")[1]}
                        </span>
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-foreground line-clamp-1 group-hover:text-primary transition-colors">{item.role}</h4>
                        <p className="text-xs text-muted-foreground flex items-center gap-1.5 mt-0.5">
                          <Building2 className="h-3.5 w-3.5" />
                          <span>{item.company}</span>
                        </p>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-xs font-semibold text-foreground">{item.time}</div>
                      <span
                        className={`inline-block mt-1.5 px-2 py-0.5 rounded-md text-[9px] font-bold uppercase tracking-wider border ${item.roundColor}`}
                      >
                        {item.round}
                      </span>
                    </div>
                  </Link>
                ))
              )}
            </CardContent>
          </Card>

          <Card className="hover:border-foreground/10 hover:shadow-md transition-all duration-300">
            <CardHeader className="border-b border-border/60 pb-4">
              <CardTitle className="text-lg font-bold text-foreground">Recent Activity</CardTitle>
              <CardDescription>Latest status adjustments and actions</CardDescription>
            </CardHeader>
            <CardContent className="pt-6">
              {activities.length === 0 ? (
                <EmptyState
                  icon={Briefcase}
                  title="No recent pipeline activity"
                  description="Add some roles to get started!"
                  className="py-6 border-none bg-transparent"
                />
              ) : (
                <div className="relative border-l-2 border-border ml-3 pl-6 flex flex-col gap-6">
                  {activities.map((item) => (
                    <Link to="/applications" search={{ app: item.id }} key={item.id} className="relative group block">
                      <div
                        className={`absolute left-[-31px] top-1 w-3 h-3 rounded-full ${item.color} ring-4 ring-background group-hover:scale-125 transition-transform`}
                      />
                      <p className="text-sm text-foreground font-medium group-hover:text-primary transition-colors">
                        {item.title}
                      </p>
                      <span className="text-[10px] text-muted-foreground block mt-1 font-mono">
                        {item.time}
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="flex flex-col gap-6">
          <Card className="hover:border-primary/20 hover:shadow-md transition-all duration-300 flex flex-col">
            <CardHeader className="border-b border-border/60 pb-4">
              <CardTitle className="text-lg font-bold text-foreground">Monthly Goals</CardTitle>
              <CardDescription>Progress against target output metrics</CardDescription>
            </CardHeader>
            <CardContent className="pt-6 flex-1 flex flex-col justify-center items-center text-center">
              <CircularProgress
                value={stats.currentMonthApps}
                max={monthlyGoal}
                size={140}
                label={`/ ${monthlyGoal} Apps`}
                className="mb-4"
              />

              <h3 className="text-base font-bold text-foreground mt-2">
                {stats.monthlyGoalPct >= 80 ? "Phenomenal Pace!" : stats.monthlyGoalPct >= 40 ? "Steady Progress!" : "Getting Started!"}
              </h3>
              <p className="text-xs text-muted-foreground mt-1 max-w-[200px]">
                {stats.currentMonthApps >= monthlyGoal
                  ? "Congratulations, you reached your monthly tracker target goal!"
                  : `You need ${monthlyGoal - stats.currentMonthApps} more applications to reach your monthly pipeline milestone.`}
              </p>
              <Button
                variant="outline"
                size="sm"
                className="mt-6 w-full text-xs font-semibold hover:border-primary/50 transition-all duration-200 cursor-pointer"
                nativeButton={false}
                render={<Link to="/settings" />}
              >
                Adjust Goals
              </Button>
            </CardContent>
          </Card>

          <InsightCard
            icon={Lightbulb}
            iconColor="text-amber-500"
            title="Smart Insight"
          >
            Your response rate is <span className="text-primary font-bold">25% higher</span> when applying between 8 AM and 10 AM. Consider scheduling your outreach for early mornings.
          </InsightCard>
        </div>
      </div>
    </div>
  )
}
