import { useSuspenseQuery } from "@tanstack/react-query"
import { applicationsQueryOptions } from "@/lib/query-options"
import { mapDbAppToJobApp } from "@/lib/transforms"

export function useApplications(monthlyGoal: number = 50) {
  const { data } = useSuspenseQuery(applicationsQueryOptions())
  const rawApps = Array.isArray(data) ? data : []
  
  const apps = rawApps.map(mapDbAppToJobApp)
  
  const total = apps.length
  const active = apps.filter(a => a.stage !== 'rejected' && a.stage !== 'declined').length
  const interviews = apps.filter(a => a.stage === 'interviewing').length
  const offers = apps.filter(a => a.stage === 'offer').length
  
  const now = new Date()
  const currentMonthApps = apps.filter(a => {
    const d = new Date(a.appliedAt)
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()
  }).length
  
  const monthlyGoalPct = Math.min(100, Math.max(0, (currentMonthApps / monthlyGoal) * 100))
  
  const recentActivity = [...apps].sort((a, b) => 
    new Date(b.lastActivityAt).getTime() - new Date(a.lastActivityAt).getTime()
  ).slice(0, 5)
  
  const upcomingInterviews = apps
    .filter(a => a.stage === 'interviewing')
    .sort((a, b) => new Date(a.appliedAt).getTime() - new Date(b.appliedAt).getTime())
  
  return {
    raw: rawApps,
    apps,
    stats: {
      total,
      active,
      interviews,
      offers,
      currentMonthApps,
      monthlyGoalPct,
    },
    recentActivity,
    upcomingInterviews,
  }
}
