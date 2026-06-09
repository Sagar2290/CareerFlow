import type { ApplicationStatus, BulletRewrite } from "@/db/types"

export type ApplicationStage = Exclude<ApplicationStatus, "interview"> | "interviewing"


export interface TimelineMilestone {
  stage: string
  date: string
}

export interface JobApplication {
  id: string
  company: string
  role: string
  location: string
  locationType: "Remote" | "Hybrid" | "On-site"
  salary: string
  stage: ApplicationStage
  addedDate: string
  notes?: string
  timeline: TimelineMilestone[]
  fitScore?: number | null
  requiredSkills: string[]
  missingSkills: string[]
  redFlags: string[]
  bulletRewrites: BulletRewrite[]
  appliedAt: Date | string
  lastActivityAt: Date | string
}
