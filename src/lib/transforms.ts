import type { JobApplication, TimelineMilestone } from "@/types/application"

export function mapDbAppToJobApp(dbApp: any): JobApplication {
  const notes = dbApp.jdText || ""

  const dateAddedStr = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
  }).format(new Date(dbApp.appliedAt))

  const tl: TimelineMilestone[] = [
    { stage: "Applied", date: dateAddedStr },
  ]

  let mappedStage: JobApplication["stage"] = "wishlist"
  if (dbApp.status === "interview") {
    mappedStage = "interviewing"
  } else if (dbApp.status) {
    mappedStage = dbApp.status as JobApplication["stage"]
  }

  let locationType: JobApplication["locationType"] = "Remote"
  if (dbApp.location && dbApp.location.toLowerCase().includes("hybrid")) locationType = "Hybrid"
  else if (dbApp.location && dbApp.location.toLowerCase().includes("on-site")) locationType = "On-site"

  let salaryStr = "TBD"
  if (dbApp.salaryMin && dbApp.salaryMax) {
    if (dbApp.salaryMin === dbApp.salaryMax) {
      salaryStr = `$${Math.round(dbApp.salaryMin / 1000)}k`
    } else {
      salaryStr = `$${Math.round(dbApp.salaryMin / 1000)}k - $${Math.round(dbApp.salaryMax / 1000)}k`
    }
  }

  return {
    id: dbApp.id,
    company: dbApp.company,
    role: dbApp.role,
    location: dbApp.location || "Remote",
    locationType,
    salary: salaryStr,
    stage: mappedStage,
    addedDate: dateAddedStr,
    notes,
    timeline: tl,
    fitScore: dbApp.fitScore,
    requiredSkills: dbApp.requiredSkills || [],
    missingSkills: dbApp.missingSkills || [],
    redFlags: dbApp.redFlags || [],
    bulletRewrites: dbApp.bulletRewrites || [],
    appliedAt: dbApp.appliedAt,
    lastActivityAt: dbApp.lastActivityAt,
  }
}
