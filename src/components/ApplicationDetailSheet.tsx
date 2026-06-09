import * as React from "react"
import { useState, useEffect } from "react"
import { z } from "zod"
import { useQueryClient } from "@tanstack/react-query"
import {
  updateApplication,
  deleteApplication,
  generateFollowupEmail,
} from "@/server/functions/applications"
import { tailorApplicationResume } from "@/server/functions/resume"
import type { JobApplication } from "@/types/application"
import { toast } from "sonner"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetFooter,
} from "@/components/ui/sheet"
import {
  FieldGroup,
  Field,
  FieldLabel,
  FieldError,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { renderCompanyAvatar } from "@/components/ApplicationCard"
import {
  MapPin,
  Trash2,
  AlertTriangle,
  Sparkles,
  Mail,
  Check,
  Copy,
  Layers,
  RefreshCw,
  Send,
} from "lucide-react"
import { cn } from "@/lib/utils"

const editApplicationSchema = z.object({
  company: z.string().min(1, "Company name is required"),
  role: z.string().min(1, "Role title is required"),
  location: z.string().optional(),
  locationType: z.enum(["Remote", "Hybrid", "On-site"]),
  salary: z.string().optional(),
  stage: z.enum(["wishlist", "applied", "interviewing", "offer", "rejected", "declined"]),
  notes: z.string().optional(),
})

type EditApplicationInput = z.infer<typeof editApplicationSchema>



interface ApplicationDetailSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  app: JobApplication | null
  onDeleted?: () => void
}

export function ApplicationDetailSheet({
  open,
  onOpenChange,
  app,
  onDeleted,
}: ApplicationDetailSheetProps) {
  const queryClient = useQueryClient()

  // Local mutable state copy of the application
  const [editingApp, setEditingApp] = useState<JobApplication | null>(null)
  const [activeTab, setActiveTab] = useState<"details" | "analysis" | "followup">("details")
  const [errors, setErrors] = useState<Partial<Record<keyof EditApplicationInput, string>>>({})

  // AI states
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [isGeneratingFollowup, setIsGeneratingFollowup] = useState(false)
  const [followupDraft, setFollowupDraft] = useState<{ subject: string; body: string } | null>(null)
  const [copiedSubject, setCopiedSubject] = useState(false)
  const [copiedBody, setCopiedBody] = useState(false)
  const [isSaving, setIsSaving] = useState(false)

  // Initialize and sync state when app prop changes
  useEffect(() => {
    if (app && open) {
      setEditingApp({ ...app })
      setFollowupDraft(null)
      setActiveTab("details")
      setErrors({})
    }
  }, [app, open])

  if (!editingApp) return null

  const mapDbAppToJobApp = (dbApp: any): JobApplication => {
    const parsedNotes = dbApp.jdText || ""
    const salaryStr = dbApp.salaryMin
      ? `$${dbApp.salaryMin / 1000}k${dbApp.salaryMax ? ` - $${dbApp.salaryMax / 1000}k` : ""}`
      : "N/A"

    const timeline = [
      { stage: "wishlist", date: new Date(dbApp.appliedAt).toLocaleDateString("en-US", { month: "short", day: "numeric" }) }
    ]
    if (dbApp.status !== "wishlist") {
      timeline.push({
        stage: dbApp.status === "interview" ? "interviewing" : dbApp.status,
        date: new Date(dbApp.lastActivityAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })
      })
    }

    return {
      id: dbApp.id,
      company: dbApp.company,
      role: dbApp.role,
      location: dbApp.location || "Remote",
      locationType: (dbApp.location?.toLowerCase().includes("remote") ? "Remote" : "Hybrid") as any,
      salary: salaryStr,
      stage: dbApp.status === "interview" ? "interviewing" : dbApp.status,
      addedDate: new Date(dbApp.appliedAt).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      notes: parsedNotes,

      timeline,
      fitScore: dbApp.fitScore,
      requiredSkills: dbApp.requiredSkills || [],
      missingSkills: dbApp.missingSkills || [],
      redFlags: dbApp.redFlags || [],
      bulletRewrites: dbApp.bulletRewrites || [],
      appliedAt: dbApp.appliedAt,
      lastActivityAt: dbApp.lastActivityAt,
    }
  }

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSaving(true)

    const result = editApplicationSchema.safeParse({
      company: editingApp.company,
      role: editingApp.role,
      location: editingApp.location || undefined,
      locationType: editingApp.locationType,
      salary: editingApp.salary || undefined,
      stage: editingApp.stage,
      notes: editingApp.notes || undefined,
    })

    if (!result.success) {
      const fieldErrors: Partial<Record<keyof EditApplicationInput, string>> = {}
      result.error.issues.forEach((err) => {
        if (err.path[0]) {
          fieldErrors[err.path[0] as keyof EditApplicationInput] = err.message
        }
      })
      setErrors(fieldErrors)
      setIsSaving(false)
      return
    }

    setErrors({})

    const serializedJd = editingApp.notes || ""
    let salaryMin = null
    let salaryMax = null
    if (editingApp.salary) {
      const numbers = editingApp.salary.match(/\d+/g)
      if (numbers && numbers.length > 0) {
        salaryMin = parseInt(numbers[0]) * 1000
        salaryMax = numbers[1] ? parseInt(numbers[1]) * 1000 : salaryMin
      }
    }

    try {
      await updateApplication({
        data: {
          id: editingApp.id,
          company: editingApp.company,
          role: editingApp.role,
          location: editingApp.location,
          status: editingApp.stage === "interviewing" ? "interview" : editingApp.stage,
          jdText: serializedJd,
          salaryMin,
          salaryMax,
        },
      })

      await queryClient.invalidateQueries({ queryKey: ["applications"] })
      toast.success("Application details updated successfully!")
      onOpenChange(false)
    } catch (err: any) {
      console.error(err)
      toast.error(err.message || "Failed to update application details.")
    } finally {
      setIsSaving(false)
    }
  }



  const handleDeleteApp = async () => {
    if (confirm(`Are you sure you want to archive ${editingApp.role} at ${editingApp.company}?`)) {
      try {
        await deleteApplication({ data: editingApp.id })
        await queryClient.invalidateQueries({ queryKey: ["applications"] })
        toast.success("Application archived successfully!")
        onOpenChange(false)
        if (onDeleted) onDeleted()
      } catch (err: any) {
        console.error(err)
        toast.error(err.message || "Failed to archive application.")
      }
    }
  }

  const runAiAnalysis = async () => {
    setIsAnalyzing(true)
    try {
      const serializedJd = editingApp.notes || ""
      const updated = await tailorApplicationResume({
        data: {
          appId: editingApp.id,
          jdText: serializedJd,
        },
      })
      await queryClient.invalidateQueries({ queryKey: ["applications"] })
      setEditingApp(mapDbAppToJobApp(updated))
      toast.success("AI analysis completed successfully!")
    } catch (err: any) {
      console.error(err)
      toast.error(err.message || "Failed to run AI Analysis.")
    } finally {
      setIsAnalyzing(false)
    }
  }

  const triggerFollowupDraft = async () => {
    setIsGeneratingFollowup(true)
    try {
      const draft = await generateFollowupEmail({ data: editingApp.id })
      setFollowupDraft(draft)
      toast.success("Follow-up email generated successfully!")
    } catch (err: any) {
      console.error(err)
      toast.error(err.message || "Failed to generate follow-up email.")
    } finally {
      setIsGeneratingFollowup(false)
    }
  }

  const copyToClipboard = (text: string, type: "subject" | "body") => {
    navigator.clipboard.writeText(text)
    if (type === "subject") {
      setCopiedSubject(true)
      setTimeout(() => setCopiedSubject(false), 2000)
    } else {
      setCopiedBody(true)
      setTimeout(() => setCopiedBody(false), 2000)
    }
  }

  const stages = [
    { key: "wishlist", color: "bg-slate-500/10 text-slate-600 dark:text-slate-400" },
    { key: "applied", color: "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400" },
    { key: "interviewing", color: "bg-amber-500/10 text-amber-600 dark:text-amber-400" },
    { key: "offer", color: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400" },
    { key: "rejected", color: "bg-rose-500/10 text-rose-600 dark:text-rose-400" },
    { key: "declined", color: "bg-zinc-500/10 text-zinc-600 dark:text-zinc-400" },
  ]

  const appliedDate = new Date(editingApp.appliedAt)
  const diffTime = Math.abs(new Date().getTime() - appliedDate.getTime())
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
  const isStale = diffDays >= 7 && editingApp.stage === "applied"

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="sm:max-w-md md:max-w-lg w-full flex flex-col h-full bg-card border-l border-border/70 p-0 shadow-2xl">
        <div className="h-1.5 w-full bg-primary" />
        <SheetHeader className="p-6 border-b border-border/60 pb-4">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              {renderCompanyAvatar(editingApp.company)}
              <div>
                <SheetTitle className="text-lg font-extrabold tracking-tight">
                  {editingApp.role}
                </SheetTitle>
                <p className="text-xs font-semibold text-muted-foreground flex items-center gap-1.5 mt-0.5">
                  <span>{editingApp.company}</span>
                  <span>•</span>
                  <MapPin className="h-3.5 w-3.5 text-muted-foreground" />
                  <span>{editingApp.location}</span>
                </p>
              </div>
            </div>
            <span className={cn("px-2 py-0.5 rounded-full text-[9px] font-bold tracking-wider uppercase border border-border/30",
              stages.find((s) => s.key === editingApp.stage)?.color || "bg-muted"
            )}>
              {editingApp.stage}
            </span>
          </div>
        </SheetHeader>

        {/* Tab Selection Navigation */}
        <div className="flex border-b border-border/60 bg-muted/10 shrink-0">
          <Button
            variant="ghost"
            onClick={() => setActiveTab("details")}
            className={cn("flex-1 py-3 h-auto text-xs font-bold text-center border-b-2 rounded-none cursor-pointer transition-all",
              activeTab === "details"
                ? "border-primary text-primary bg-background/50 hover:bg-background/50 hover:text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            )}
          >
            Outbox & Tracker
          </Button>
          <Button
            variant="ghost"
            onClick={() => setActiveTab("analysis")}
            className={cn("flex-1 py-3 h-auto text-xs font-bold text-center border-b-2 rounded-none cursor-pointer transition-all flex items-center justify-center gap-1",
              activeTab === "analysis"
                ? "border-primary text-primary bg-background/50 hover:bg-background/50 hover:text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            )}
          >
            <Sparkles className="size-3 text-primary animate-pulse" />
            <span>AI Fit analysis</span>
          </Button>
          <Button
            variant="ghost"
            onClick={() => setActiveTab("followup")}
            className={cn("flex-1 py-3 h-auto text-xs font-bold text-center border-b-2 rounded-none cursor-pointer transition-all flex items-center justify-center gap-1",
              activeTab === "followup"
                ? "border-primary text-primary bg-background/50 hover:bg-background/50 hover:text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            )}
          >
            <Mail className="size-3" />
            <span>Outreach Draft</span>
          </Button>
        </div>

        {/* Main Body Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {activeTab === "details" && (
            <>
              {/* Basic Details form using Field controls */}
              <form onSubmit={handleSaveEdit} className="space-y-4">
                <FieldGroup>
                  <div className="grid grid-cols-2 gap-4">
                    <Field data-invalid={!!errors.role}>
                      <FieldLabel htmlFor="editRole" className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                        Role Title *
                      </FieldLabel>
                      <Input
                        id="editRole"
                        type="text"
                        value={editingApp.role}
                        onChange={(e) => {
                          setEditingApp({ ...editingApp, role: e.target.value })
                          if (errors.role) {
                            setErrors((prev) => ({ ...prev, role: undefined }))
                          }
                        }}
                        aria-invalid={!!errors.role}
                      />
                      {errors.role && (
                        <FieldError className="text-[10px] font-bold text-destructive mt-1 flex items-center gap-1">
                          <AlertTriangle className="size-3 shrink-0" />
                          <span>{errors.role}</span>
                        </FieldError>
                      )}
                    </Field>

                    <Field data-invalid={!!errors.company}>
                      <FieldLabel htmlFor="editCompany" className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                        Company Name *
                      </FieldLabel>
                      <Input
                        id="editCompany"
                        type="text"
                        value={editingApp.company}
                        onChange={(e) => {
                          setEditingApp({ ...editingApp, company: e.target.value })
                          if (errors.company) {
                            setErrors((prev) => ({ ...prev, company: undefined }))
                          }
                        }}
                        aria-invalid={!!errors.company}
                      />
                      {errors.company && (
                        <FieldError className="text-[10px] font-bold text-destructive mt-1 flex items-center gap-1">
                          <AlertTriangle className="size-3 shrink-0" />
                          <span>{errors.company}</span>
                        </FieldError>
                      )}
                    </Field>
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <Field className="col-span-2">
                      <FieldLabel htmlFor="editLocation" className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                        Location
                      </FieldLabel>
                      <Input
                        id="editLocation"
                        type="text"
                        value={editingApp.location}
                        onChange={(e) => setEditingApp({ ...editingApp, location: e.target.value })}
                      />
                    </Field>

                    <Field>
                      <FieldLabel htmlFor="editLocationType" className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                        Type
                      </FieldLabel>
                      <Select
                        value={editingApp.locationType}
                        onValueChange={(val) => setEditingApp({ ...editingApp, locationType: val as any })}
                      >
                        <SelectTrigger className="w-full h-9 mt-1">
                          <SelectValue placeholder="Work mode" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Remote">Remote</SelectItem>
                          <SelectItem value="Hybrid">Hybrid</SelectItem>
                          <SelectItem value="On-site">On-site</SelectItem>
                        </SelectContent>
                      </Select>
                    </Field>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <Field>
                      <FieldLabel htmlFor="editSalary" className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                        Salary / Rate
                      </FieldLabel>
                      <Input
                        id="editSalary"
                        type="text"
                        value={editingApp.salary}
                        onChange={(e) => setEditingApp({ ...editingApp, salary: e.target.value })}
                      />
                    </Field>

                    <Field>
                      <FieldLabel htmlFor="editStage" className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                        Pipeline Stage
                      </FieldLabel>
                      <Select
                        value={editingApp.stage}
                        onValueChange={(val) => setEditingApp({ ...editingApp, stage: val as any })}
                      >
                        <SelectTrigger className="w-full h-9 mt-1">
                          <SelectValue placeholder="Pipeline Stage" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="wishlist">Wishlist</SelectItem>
                          <SelectItem value="applied">Applied</SelectItem>
                          <SelectItem value="interviewing">Interviewing</SelectItem>
                          <SelectItem value="offer">Offer</SelectItem>
                          <SelectItem value="rejected">Rejected (by Company)</SelectItem>
                          <SelectItem value="declined">Declined / Withdrawn</SelectItem>
                        </SelectContent>
                      </Select>
                    </Field>
                  </div>

                  <Field>
                    <FieldLabel htmlFor="editNotes" className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                      Job Description / Notes
                    </FieldLabel>
                    <Textarea
                      id="editNotes"
                      value={editingApp.notes || ""}
                      onChange={(e) => setEditingApp({ ...editingApp, notes: e.target.value })}
                      placeholder="Enter specific strategy notes..."
                      className="min-h-24"
                    />
                  </Field>
                </FieldGroup>

                <div className="flex justify-end gap-2 pt-2 border-b border-border/40 pb-4">
                  <Button type="submit" size="xs" disabled={isSaving} className="rounded-lg font-bold gap-1 cursor-pointer">
                    {isSaving ? "Saving..." : "Save Basic Details"}
                  </Button>
                </div>
              </form>



              {/* Milestones history */}
              <div className="bg-muted/20 border border-border/50 rounded-2xl p-4 space-y-3.5">
                <h5 className="text-[10px] font-extrabold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                  <Layers className="h-3.5 w-3.5 text-primary" />
                  <span>Application Milestones History</span>
                </h5>

                <div className="relative pl-4 space-y-3 before:absolute before:top-1.5 before:left-1.5 before:bottom-1.5 before:w-[1.5px] before:bg-border/60">
                  {editingApp.timeline.map((milestone, idx) => (
                    <div key={idx} className="relative flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2.5">
                        <div className="absolute left-[-13.5px] w-2.5 h-2.5 rounded-full border border-card bg-primary shadow-xs" />
                        <span className="font-bold text-foreground capitalize">
                          {milestone.stage}
                        </span>
                      </div>
                      <span className="text-[10px] font-bold text-muted-foreground font-mono">
                        {milestone.date}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {activeTab === "analysis" && (
            <div className="space-y-6">
              {/* ATS AI Match Scanner triggers */}
              <div className="flex items-center justify-between bg-primary/5 border border-primary/10 rounded-2xl p-4">
                <div className="min-w-0 flex-1 pr-3">
                  <h4 className="text-xs font-bold text-foreground">LangGraph ATS Scorer Agent</h4>
                  <p className="text-[10px] text-muted-foreground mt-0.5">
                    Score your resume against this job description, identify keywords gaps, and tailor bullets.
                  </p>
                </div>
                <Button
                  size="xs"
                  onClick={runAiAnalysis}
                  disabled={isAnalyzing}
                  className="font-bold gap-1 cursor-pointer shrink-0"
                >
                  {isAnalyzing ? (
                    <>
                      <RefreshCw className="size-3 animate-spin" />
                      <span>Analyzing...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="size-3" />
                      <span>Score & Tailor</span>
                    </>
                  )}
                </Button>
              </div>

              {editingApp.fitScore !== undefined && editingApp.fitScore !== null ? (
                <>
                  {/* Gauge score indicator */}
                  <div className="flex flex-col items-center justify-center p-6 bg-card border border-border/80 rounded-2xl">
                    <div className="relative size-24 flex items-center justify-center">
                      <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                        <circle className="text-muted/20" cx="50" cy="50" fill="none" r="42" stroke="currentColor" strokeWidth="8" />
                        <circle
                          className="text-primary transition-all duration-1000 ease-out"
                          cx="50"
                          cy="50"
                          fill="none"
                          r="42"
                          stroke="currentColor"
                          strokeDasharray="263.89"
                          strokeDashoffset={263.89 - (263.89 * (editingApp.fitScore || 0)) / 100}
                          strokeWidth="8"
                          strokeLinecap="round"
                        />
                      </svg>
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="text-xl font-black text-foreground">{editingApp.fitScore}%</span>
                      </div>
                    </div>
                    <h4 className="text-xs font-bold text-foreground mt-3 uppercase tracking-wider">ATS Score</h4>
                    <span className={cn("text-[10px] font-bold mt-1",
                      editingApp.fitScore >= 80 ? "text-emerald-500" : "text-amber-500"
                    )}>
                      {editingApp.fitScore >= 80 ? "Excellent Profile Alignment" : "Partial Gaps Identified"}
                    </span>
                  </div>

                  {/* Badges for required and missing skills */}
                  <div className="space-y-4">
                    <div>
                      <FieldLabel className="text-[10px] font-extrabold text-muted-foreground uppercase tracking-wider block mb-1.5">
                        Required Skills ({editingApp.requiredSkills.length})
                      </FieldLabel>
                      <div className="flex flex-wrap gap-1">
                        {editingApp.requiredSkills.length === 0 ? (
                          <span className="text-xs text-muted-foreground">None parsed.</span>
                        ) : (
                          editingApp.requiredSkills.map((s, i) => (
                            <Badge key={i} variant="secondary" className="text-[10px] py-0.5 px-2 rounded-md">
                              {s}
                            </Badge>
                          ))
                        )}
                      </div>
                    </div>

                    <div>
                      <FieldLabel className="text-[10px] font-extrabold text-amber-500 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                        <AlertTriangle className="size-3" />
                        <span>Missing keywords gaps ({editingApp.missingSkills.length})</span>
                      </FieldLabel>
                      <div className="flex flex-wrap gap-1">
                        {editingApp.missingSkills.length === 0 ? (
                          <span className="text-xs text-emerald-500 font-semibold flex items-center gap-1">
                            ✓ Matches 100% of required keywords
                          </span>
                        ) : (
                          editingApp.missingSkills.map((s, i) => (
                            <Badge key={i} variant="outline" className="text-[10px] py-0.5 px-2 rounded-md border-amber-500/20 bg-amber-500/5 text-amber-600 dark:text-amber-400">
                              {s}
                            </Badge>
                          ))
                        )}
                      </div>
                    </div>

                    {editingApp.redFlags.length > 0 && (
                      <div>
                        <FieldLabel className="text-[10px] font-extrabold text-destructive uppercase tracking-wider block mb-1.5">
                          Job Description Red Flags
                        </FieldLabel>
                        <div className="space-y-1.5">
                          {editingApp.redFlags.map((flag, i) => (
                            <div key={i} className="flex items-start gap-2 p-2 bg-destructive/5 border border-destructive/10 rounded-xl text-[10px] text-destructive leading-relaxed">
                              <AlertTriangle className="size-3.5 shrink-0 mt-0.5" />
                              <span>{flag}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Bullet Rewrites */}
                  {editingApp.bulletRewrites.length > 0 && (
                    <div className="space-y-3 pt-2">
                      <FieldLabel className="text-[10px] font-extrabold text-muted-foreground uppercase tracking-wider block">
                        Tailored Resume Bullet Rewrites
                      </FieldLabel>
                      <div className="space-y-3">
                        {editingApp.bulletRewrites.map((rw, i) => {
                          const [copied, setCopied] = useState(false)
                          const copyRewrite = () => {
                            navigator.clipboard.writeText(rw.rewritten)
                            setCopied(true)
                            setTimeout(() => setCopied(false), 2000)
                          }
                          return (
                            <div key={i} className="bg-muted/30 border border-border/50 rounded-xl p-3.5 space-y-2.5 hover:border-primary/20 transition-all">
                              <div>
                                <span className="text-[9px] font-bold text-muted-foreground uppercase block">Original Bullet Point:</span>
                                <p className="text-[10px] text-muted-foreground line-through italic mt-0.5 bg-muted/50 p-1.5 rounded-md leading-relaxed">
                                  "{rw.original}"
                                </p>
                              </div>
                              <div className="relative">
                                <span className="text-[9px] font-bold text-primary uppercase block">Tailored AI suggestion:</span>
                                <p className="text-[10.5px] text-foreground font-semibold leading-relaxed bg-primary/5 border border-primary/10 p-2 pr-8 rounded-lg mt-0.5 relative">
                                  "{rw.rewritten}"
                                  <Button
                                    variant="ghost"
                                    size="icon-xs"
                                    onClick={copyRewrite}
                                    className="absolute right-1.5 top-1.5 text-muted-foreground hover:text-primary p-1 bg-card/60 shadow-xs border border-border/40 cursor-pointer"
                                    title="Copy rewrite to clipboard"
                                  >
                                    {copied ? <Check className="size-3.5 text-emerald-500" /> : <Copy className="size-3.5" />}
                                  </Button>
                                </p>
                              </div>
                              <div className="text-[9.5px] text-muted-foreground leading-normal flex items-start gap-1 bg-background/40 p-1.5 rounded border border-border/40">
                                <span className="font-bold text-foreground">Reason:</span>
                                <span>{rw.reason}</span>
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <div className="text-center p-8 border border-dashed border-border/60 rounded-2xl bg-muted/5">
                  <Sparkles className="size-8 text-primary/40 mx-auto animate-bounce" />
                  <h4 className="text-xs font-bold text-foreground mt-3">No Resume Analysis Available</h4>
                  <p className="text-[10px] text-muted-foreground mt-1 max-w-[240px] mx-auto leading-relaxed">
                    Click the "Score & Tailor" button above to run our LangGraph agent on your resume and this JD.
                  </p>
                </div>
              )}
            </div>
          )}

          {activeTab === "followup" && (
            <div className="space-y-6">
              {/* Outreach generator info */}
              <div className="bg-linear-to-br from-indigo-500/5 to-purple-500/5 border border-indigo-500/10 rounded-2xl p-4 flex gap-3">
                <div className="flex size-9 items-center justify-center bg-indigo-500/10 text-indigo-500 rounded-xl shrink-0">
                  <Mail className="size-5 shrink-0" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-foreground">AI Smart Follow-up Outreach Agent</h4>
                  <p className="text-[10px] text-muted-foreground mt-0.5 leading-relaxed">
                    Drafts warm, personalized outreach emails to recruiters when roles are stuck in Applied.
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between p-3.5 bg-muted/20 border border-border/50 rounded-xl text-xs">
                  <div>
                    <span className="text-[9px] font-bold text-muted-foreground uppercase block">Outbox Outreach Status</span>
                    <span className="font-semibold text-foreground mt-0.5 block">
                      {isStale ? `${diffDays} days in "Applied" (Follow-up Recommended)` : `${diffDays} days active in pipeline`}
                    </span>
                  </div>
                  <Badge className={cn("text-[9px] font-bold px-2 py-0.5",
                    isStale ? "bg-amber-500/10 text-amber-500 border border-amber-500/20" : "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20"
                  )}>
                    {isStale ? "Follow-up due" : "Active"}
                  </Badge>
                </div>

                <div className="flex justify-center">
                  <Button
                    onClick={triggerFollowupDraft}
                    disabled={isGeneratingFollowup}
                    className="w-full font-bold gap-1.5 cursor-pointer bg-linear-to-r from-primary to-indigo-600 hover:from-primary/90 hover:to-indigo-600/90 text-primary-foreground shadow-md py-4.5 rounded-xl text-xs h-auto"
                  >
                    {isGeneratingFollowup ? (
                      <>
                        <RefreshCw className="size-4 animate-spin" />
                        <span>Drafting Follow-up Email...</span>
                      </>
                    ) : (
                      <>
                        <Send className="size-3.5 shrink-0" />
                        <span>Auto-Draft Follow-up Outreach</span>
                      </>
                    )}
                  </Button>
                </div>

                {/* Email Draft View */}
                {followupDraft && (
                  <div className="space-y-4 border border-border/60 rounded-2xl p-4 bg-card/60 backdrop-blur-md mt-4 transition-all duration-300">
                    <Field className="space-y-1">
                      <div className="flex items-center justify-between">
                        <FieldLabel className="text-[9px] font-bold text-muted-foreground uppercase">Outreach Subject Line:</FieldLabel>
                        <Button
                          variant="ghost"
                          size="xs"
                          onClick={() => copyToClipboard(followupDraft.subject, "subject")}
                          className="text-muted-foreground hover:text-primary flex items-center gap-1 text-[10px] font-bold border border-border bg-card/50 px-2 py-0.5 rounded-sm h-6 cursor-pointer"
                        >
                          {copiedSubject ? (
                            <>
                              <Check className="size-3 text-emerald-500 shrink-0" />
                              <span className="text-emerald-500">Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="size-3 shrink-0" />
                              <span>Copy</span>
                            </>
                          )}
                        </Button>
                      </div>
                      <Input
                        type="text"
                        readOnly
                        value={followupDraft.subject}
                        className="w-full font-semibold focus-visible:ring-0 focus-visible:border-border"
                      />
                    </Field>

                    <Field className="space-y-1">
                      <div className="flex items-center justify-between">
                        <FieldLabel className="text-[9px] font-bold text-muted-foreground uppercase">Outreach Body Text:</FieldLabel>
                        <Button
                          variant="ghost"
                          size="xs"
                          onClick={() => copyToClipboard(followupDraft.body, "body")}
                          className="text-muted-foreground hover:text-primary flex items-center gap-1 text-[10px] font-bold border border-border bg-card/50 px-2 py-0.5 rounded-sm h-6 cursor-pointer"
                        >
                          {copiedBody ? (
                            <>
                              <Check className="size-3 text-emerald-500 shrink-0" />
                              <span className="text-emerald-500">Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="size-3 shrink-0" />
                              <span>Copy</span>
                            </>
                          )}
                        </Button>
                      </div>
                      <Textarea
                        readOnly
                        value={followupDraft.body}
                        className="w-full h-64 focus-visible:ring-0 focus-visible:border-border resize-none"
                      />
                    </Field>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Drawer footer */}
        <SheetFooter className="p-6 border-t border-border/60 bg-muted/10">
          <div className="flex justify-between items-center w-full">
            <Button
              variant="destructive"
              size="sm"
              className="gap-1 font-bold rounded-xl cursor-pointer"
              onClick={handleDeleteApp}
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Archive Role</span>
            </Button>
            <Button
              variant="outline"
              className="rounded-xl font-bold cursor-pointer"
              onClick={() => onOpenChange(false)}
            >
              Close Drawer
            </Button>
          </div>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
