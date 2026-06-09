import { useState, useEffect } from "react"
import { createFileRoute } from "@tanstack/react-router"
import { Button } from "@/components/ui/button"
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import {
  Sparkles,
  FileText,
  Brain,
  Save,
  Check,
  AlertTriangle,
  Copy,
  Edit3,
  RefreshCw,
} from "lucide-react"
import { PageHeader } from "@/components/PageHeader"
import { cn } from "@/lib/utils"
import { updateUserResume, tailorApplicationResume } from "@/server/functions/resume"
import { useSuspenseQueries, useQueryClient } from "@tanstack/react-query"
import { applicationsQueryOptions, resumeQueryOptions } from "@/lib/query-options"
import type { BulletRewrite } from "@/db/types"
import { toast } from "sonner"

function ResumeTailorLoadingSkeleton() {
  return (
    <div className="flex flex-col gap-8 max-w-[1600px] mx-auto w-full h-full xl:overflow-hidden p-4 xl:p-6">
      <div className="shrink-0">
        <PageHeader
          title="AI Resume Tailor"
          description="Optimize your resume for ATS systems using AI-powered keyword matching and intelligent bullet rewriting."
        />
      </div>
      <div className="flex flex-col xl:flex-row h-auto xl:h-[calc(100vh-220px)] gap-6 w-full overflow-y-auto xl:overflow-hidden shrink-0 pb-10 xl:pb-0">
        {/* Left Input Pane: Job Selection & Job Description */}
        <div className="w-full xl:w-[420px] shrink-0 flex flex-col gap-6 xl:h-full xl:min-h-0">
          <Card className="flex flex-col h-auto border-border/40 bg-card/95 p-5 shrink-0 gap-4 shadow-lg shadow-black/5 rounded-2xl relative overflow-hidden">
            <Skeleton className="h-4 w-28 rounded-md" />
            <Skeleton className="h-12 w-full rounded-xl mt-2" />
          </Card>

          <Card className="flex-1 flex flex-col h-auto min-h-[350px] xl:min-h-0 xl:h-full border-border/40 bg-card/95 shadow-lg shadow-black/5 rounded-2xl overflow-hidden relative">
            <CardHeader className="border-b border-border/30 pb-4 bg-muted/10 flex flex-row items-center justify-between px-5 pt-5">
              <Skeleton className="h-5 w-36 rounded-md" />
            </CardHeader>
            <CardContent className="flex-1 p-5 flex flex-col gap-4">
              <Skeleton className="flex-1 w-full rounded-xl" />
              <Skeleton className="h-12 w-full rounded-xl" />
            </CardContent>
          </Card>
        </div>

        {/* Center Preview Pane: Resume Builder */}
        <div className="w-full xl:flex-2 xl:min-w-0 flex flex-col gap-6 xl:h-full xl:min-h-0">
          <Card className="flex flex-col h-auto min-h-[600px] xl:min-h-0 xl:h-full border-border/40 bg-card/95 shadow-xl shadow-black/5 rounded-2xl overflow-hidden relative">
            <CardHeader className="border-b border-border/30 py-4 px-6 bg-linear-to-r from-muted/20 via-muted/10 to-transparent flex flex-row items-center justify-between">
              <Skeleton className="h-5 w-48 rounded-md" />
              <Skeleton className="h-8 w-28 rounded-lg" />
            </CardHeader>
            <CardContent className="flex-1 p-4 md:p-8 bg-black/5 dark:bg-white/5 flex justify-center items-start">
              <Skeleton className="w-full max-w-[850px] h-full rounded-xl" />
            </CardContent>
          </Card>
        </div>

        {/* Right Action Sidebar Pane */}
        <div className="w-full xl:w-[380px] shrink-0 flex flex-col gap-6 xl:h-full xl:min-h-0">
          <Card className="border-border/40 bg-card/95 shadow-lg shadow-black/5 rounded-2xl relative overflow-hidden flex flex-col items-center justify-center pt-8 pb-6">
            <Skeleton className="h-3 w-32 rounded-md mb-6" />
            <Skeleton className="w-36 h-36 rounded-full" />
          </Card>

          <Card className="flex-1 border-border/40 bg-card/95 shadow-lg shadow-black/5 rounded-2xl flex flex-col overflow-hidden min-h-[400px] xl:min-h-0">
            <CardHeader className="border-b border-border/30 pb-4 pt-5 px-5 bg-muted/10">
              <Skeleton className="h-5 w-36 rounded-md" />
            </CardHeader>
            <CardContent className="p-4 flex-1 flex flex-col gap-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="bg-background/50 border border-border/50 rounded-xl p-4 flex flex-col gap-3">
                  <Skeleton className="h-3 w-1/3 rounded" />
                  <Skeleton className="h-12 w-full rounded" />
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

export const Route = createFileRoute("/_protected/resume-tailor")({
  loader: async ({ context }) => {
    await Promise.all([
      context.queryClient.ensureQueryData(resumeQueryOptions()),
      context.queryClient.ensureQueryData(applicationsQueryOptions()),
    ])
  },
  pendingComponent: ResumeTailorLoadingSkeleton,
  component: ResumeTailorView,
})

function ResumeTailorView() {
  const [{ data: resume }, { data: rawApps }] = useSuspenseQueries({
    queries: [resumeQueryOptions(), applicationsQueryOptions()],
  })
  const apps = Array.isArray(rawApps) ? rawApps : []
  const queryClient = useQueryClient()


  const [resumeText, setResumeText] = useState(resume.resumeText || "")
  const [showMobileResume, setShowMobileResume] = useState(false)
  const [isEditingResume, setIsEditingResume] = useState(false)
  const [isSavingResume, setIsSavingResume] = useState(false)
  const [saveSuccess, setSaveSuccess] = useState(false)

  // Selection state
  const [selectedAppId, setSelectedAppId] = useState<string>("")
  const [jobDescription, setJobDescription] = useState("")

  // Tailored details state
  const [score, setScore] = useState<number | null>(null)
  const [missingSkills, setMissingSkills] = useState<string[]>([])
  const [bulletRewrites, setBulletRewrites] = useState<BulletRewrite[]>([])
  const [redFlags, setRedFlags] = useState<string[]>([])

  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null)

  useEffect(() => {
    if (!selectedAppId) {
      setJobDescription("")
      setScore(null)
      setMissingSkills([])
      setBulletRewrites([])
      setRedFlags([])
      return
    }

    const app = apps.find((a) => a.id === selectedAppId)
    if (app) {
      setJobDescription((app.jdText || "").trim())
      setScore(app.fitScore)
      setMissingSkills((app.missingSkills as string[]) || [])
      setBulletRewrites((app.bulletRewrites as any[]) || [])
      setRedFlags((app.redFlags as string[]) || [])
    }
  }, [selectedAppId, apps])

  // Save Resume Text to Database
  const handleSaveResume = async () => {
    setIsSavingResume(true)
    try {
      await updateUserResume({
        data: {
          resumeText,
        },
      })
      setSaveSuccess(true)
      setTimeout(() => setSaveSuccess(false), 3000)
      setIsEditingResume(false)
      await queryClient.invalidateQueries({ queryKey: ['user-resume'] })
      toast.success("Resume saved successfully!")
    } catch (err: any) {
      console.error(err)
      toast.error(err.message || "Failed to save resume.")
    } finally {
      setIsSavingResume(false)
    }
  }

  // Trigger LangGraph analysis for selected application
  const handleAnalyzeAndTailor = async () => {
    if (!selectedAppId) return
    setIsAnalyzing(true)
    try {
      const updated = await tailorApplicationResume({
        data: {
          appId: selectedAppId,
          jdText: jobDescription,
        },
      })

      console.log("updated", updated);

      await queryClient.invalidateQueries({ queryKey: ['applications'] })
      setScore(updated.fitScore)
      setMissingSkills((updated.missingSkills as string[]) || [])
      setBulletRewrites((updated.bulletRewrites as any[]) || [])
      setRedFlags((updated.redFlags as string[]) || [])
      toast.success("Resume analysis completed successfully!")
    } catch (err: any) {
      console.error(err)
      toast.error(err.message || "Failed to analyze resume.")
    } finally {
      setIsAnalyzing(false)
    }
  }

  const copyRewrite = (text: string, idx: number) => {
    navigator.clipboard.writeText(text)
    setCopiedIndex(idx)
    setTimeout(() => setCopiedIndex(null), 2000)
  }

  return (
    <div className="flex flex-col gap-8 max-w-[1600px] mx-auto w-full h-full p-4 xl:p-6">
      <div className="shrink-0">
        <PageHeader
          title="AI Resume Tailor"
          description="Optimize your resume for ATS systems using AI-powered keyword matching and intelligent bullet rewriting."
        />
      </div>

      <div className="flex flex-col xl:flex-row h-auto xl:h-[calc(100vh-160px)] gap-6 w-full shrink-0 pb-10 xl:pb-0">

        {/* Left Input Pane: Job Selection & Job Description */}
        <div className="w-full xl:w-[420px] shrink-0 flex flex-col gap-6 xl:h-full xl:min-h-0">
          <Card className="flex flex-col h-auto border-border/40 bg-card/95 p-5 shrink-0 gap-4 shadow-lg shadow-black/5 hover:border-border/80 transition-colors duration-200 rounded-2xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-32 bg-primary/5 blur-[80px] rounded-full group-hover:bg-primary/10 transition-colors duration-500 -z-10" />
            <Label className="text-[11px] font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-primary animate-pulse shadow-[0_0_8px_rgba(var(--primary),0.8)]" />
              Target Active Role
            </Label>
            <Select
              value={selectedAppId}
              onValueChange={(val) => setSelectedAppId(val || "")}
            >
              <SelectTrigger className="w-full h-12 bg-background/50 border-border/50 focus:ring-primary/20 rounded-xl transition-all">
                <SelectValue placeholder="Choose an active application..." />
              </SelectTrigger>
              <SelectContent className="rounded-xl border-border/50 shadow-xl backdrop-blur-xl bg-card/95">
                {apps.map((app) => (
                  <SelectItem key={app.id} value={app.id} className="rounded-lg cursor-pointer">
                    {app.role} <span className="text-muted-foreground">at</span> <span className="font-semibold">{app.company}</span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {selectedAppId && (
              <p className="text-[11px] text-muted-foreground/80 leading-relaxed bg-muted/30 p-3 rounded-lg border border-border/30">
                Selecting this role pulls its job description and matches it against your stored resume.
              </p>
            )}
            <div className="flex items-center gap-4 pt-2 opacity-50">
              <div className="h-px bg-border flex-1" />
              <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">OR PASTE CUSTOM JD</span>
              <div className="h-px bg-border flex-1" />
            </div>
          </Card>

          <Card className="flex-1 flex flex-col h-auto min-h-[350px] xl:min-h-0 xl:h-fit border-border/40 bg-card/95 shadow-lg shadow-black/5 hover:border-border/80 transition-colors duration-200 rounded-2xl overflow-hidden relative shrink-0">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-[13px] font-bold text-foreground uppercase tracking-wider flex items-center gap-2">
                <div className="p-1.5 bg-primary/10 rounded-md">
                  <FileText className="h-4 w-4 text-primary" />
                </div>
                <span>Job Description</span>
              </CardTitle>
              {jobDescription && (
                <Button
                  variant="ghost"
                  size="xs"
                  onClick={() => setJobDescription("")}
                  className="text-[11px] text-muted-foreground hover:text-destructive hover:bg-destructive/10 h-7 px-2 rounded-md transition-colors cursor-pointer"
                >
                  Clear
                </Button>
              )}
            </CardHeader>
            <CardContent className="flex-1 overflow-y-auto flex flex-col gap-4 relative z-10">
              <Textarea
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Paste a custom job description here..."
                className="w-full flex-1  xl:min-h-0 text-[13px] font-sans leading-relaxed bg-background/40 border-border/50 focus:border-primary/50 focus:ring-primary/20 rounded-xl resize-none shadow-inner"
              />
            </CardContent>
            <CardFooter className="p-5 pt-0 shrink-0">
              <Button
                onClick={handleAnalyzeAndTailor}
                disabled={isAnalyzing || !jobDescription}
                className="w-full h-12 font-bold gap-2 shadow-lg shadow-primary/20 bg-linear-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 transition-all duration-300 rounded-xl group relative overflow-hidden cursor-pointer"
              >
                <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-in-out" />
                {isAnalyzing ? (
                  <>
                    <RefreshCw className="size-4.5 animate-spin relative z-10" />
                    <span className="relative z-10 tracking-wide">Analyzing Alignment...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="size-4.5 group-hover:scale-110 transition-transform duration-300 relative z-10" />
                    <span className="relative z-10 tracking-wide">Scan & Tailor Resume</span>
                  </>
                )}
              </Button>
            </CardFooter>
          </Card>
        </div>

        {/* Mobile Toggle for Resume */}
        {resumeText && (
          <div className="xl:hidden w-full shrink-0">
            <Button
              variant="outline"
              className="w-full font-bold shadow-sm h-12 border-border/50 bg-card/50 backdrop-blur-sm"
              onClick={() => setShowMobileResume(!showMobileResume)}
            >
              {showMobileResume ? "Hide Resume Preview" : "View / Edit Resume"}
            </Button>
          </div>
        )}

        {/* Center Preview Pane: Resume Builder */}
        <div className={cn(
          "w-full xl:flex-2 xl:min-w-0 flex-col gap-6 font-sans shrink-0  ",
          !showMobileResume && resumeText ? "hidden xl:flex" : "flex"
        )}>
          <Card className="flex flex-col h-auto min-h-[600px] xl:min-h-0 xl:h-fit border-border/40 bg-card/95 shadow-xl shadow-black/5 transition-colors duration-200 rounded-2xl overflow-hidden relative group">
            <CardHeader className="border-b border-border/30 py-4 px-6 bg-linear-to-r from-muted/20 via-muted/10 to-transparent flex flex-row items-center justify-between">
              <CardTitle className="text-[13px] font-bold text-foreground uppercase tracking-wider flex items-center gap-2">
                <div className="p-1.5 bg-primary/10 rounded-md">
                  <Brain className="h-4 w-4 text-primary" />
                </div>
                <span>Your Saved Resume</span>
              </CardTitle>
              <div className="flex items-center gap-2">
                {isEditingResume ? (
                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => setIsEditingResume(false)}
                      className="font-bold cursor-pointer hover:bg-muted rounded-lg h-8"
                    >
                      Cancel
                    </Button>
                    <Button
                      size="sm"
                      onClick={handleSaveResume}
                      disabled={isSavingResume}
                      className="font-bold gap-1.5 cursor-pointer rounded-lg h-8 bg-primary hover:bg-primary/90 shadow-md shadow-primary/20"
                    >
                      {isSavingResume ? (
                        <RefreshCw className="size-3.5 animate-spin" />
                      ) : (
                        <Save className="size-3.5" />
                      )}
                      <span>{isSavingResume ? "Saving..." : "Save Resume"}</span>
                    </Button>
                  </div>
                ) : (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setIsEditingResume(true)}
                    className="font-bold gap-1.5 cursor-pointer rounded-lg h-8 border-border/50 hover:bg-muted/50 hover:border-primary/30 transition-all shadow-sm"
                  >
                    <Edit3 className="size-3.5" />
                    <span>Edit Raw Text</span>
                  </Button>
                )}
              </div>
            </CardHeader>

            <CardContent className="flex-1 overflow-y-auto flex justify-center items-start">
              {isEditingResume ? (
                <div className="w-full h-full flex flex-col gap-4 max-w-[850px]">
                  <Label className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider pl-1">
                    Resume Markdown / Text Editor
                  </Label>
                  <Textarea
                    value={resumeText}
                    onChange={(e) => setResumeText(e.target.value)}
                    placeholder="Paste your raw resume text or markdown here..."
                    className="w-full flex-1 min-h-[500px] xl:min-h-0 p-6 text-[13px] font-mono leading-relaxed bg-background/80 backdrop-blur-md border-border/50 focus:border-primary/50 focus:ring-primary/20 rounded-xl shadow-inner resize-none"
                  />
                </div>
              ) : (
                <div className="bg-background border border-border/30 shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgb(255,255,255,0.02)] w-full max-w-[850px] min-h-[800px] p-10 md:p-14 text-[13px] text-foreground rounded-xl relative font-sans leading-relaxed">
                  {saveSuccess && (
                    <div className="absolute top-6 right-6 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-2 animate-in fade-in slide-in-from-top-4 duration-300 shadow-lg shadow-emerald-500/10">
                      <Check className="size-4" />
                      <span>Changes Saved Successfully</span>
                    </div>
                  )}
                  {resumeText ? (
                    <pre className="whitespace-pre-wrap font-sans text-[13px] text-foreground/90 leading-loose selection:bg-primary/20">
                      {resumeText}
                    </pre>
                  ) : (
                    <div className="flex flex-col items-center justify-center py-16 text-center h-full opacity-80 hover:opacity-100 transition-opacity duration-300">
                      <div className="p-4 bg-muted/30 border border-border/50 rounded-2xl mb-5 shadow-sm">
                        <FileText className="size-10 text-muted-foreground" />
                      </div>
                      <h3 className="text-lg font-bold text-foreground">No Resume Stored</h3>
                      <p className="text-sm text-muted-foreground mt-2 max-w-[280px] leading-relaxed">
                        Your resume text helps the AI identify missing keywords. Paste your resume to get started.
                      </p>
                      <Button
                        variant="default"
                        className="mt-6 gap-2 rounded-xl font-bold shadow-md"
                        onClick={() => setIsEditingResume(true)}
                      >
                        <Edit3 className="size-4" />
                        Paste Resume
                      </Button>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Action Sidebar Pane */}
        <div className="w-full xl:w-[380px] shrink-0 flex flex-col gap-6 xl:h-full xl:min-h-0">
          {/* Match Score Card */}
          <Card className="border-border/40 bg-card/95 shadow-lg shadow-black/5 hover:border-border/80 transition-colors duration-200 rounded-2xl relative overflow-hidden group">
            <div className={`absolute inset-0 opacity-[0.03] dark:opacity-10 transition-colors duration-1000 ${score !== null && score >= 80 ? 'bg-emerald-500' : score !== null ? 'bg-amber-500' : 'bg-primary'}`} />
            <CardContent className="pt-8 pb-6 flex flex-col items-center justify-center text-center relative z-10">
              <h3 className="text-[11px] font-bold text-muted-foreground uppercase tracking-widest mb-6">
                ATS Match Score
              </h3>
              {score !== null ? (
                <>
                  <div className="relative w-36 h-36 flex items-center justify-center mb-5">
                    {/* Glow effect */}
                    <div className={`absolute inset-0 blur-3xl rounded-full opacity-20 ${score >= 80 ? 'bg-emerald-500' : 'bg-amber-500'}`} />

                    <svg className="w-full h-full transform -rotate-90 relative z-10 drop-shadow-md" viewBox="0 0 100 100">
                      <circle
                        className="text-muted/30"
                        cx="50"
                        cy="50"
                        fill="none"
                        r="42"
                        stroke="currentColor"
                        strokeWidth="8"
                      />
                      <circle
                        className={`transition-all duration-1000 ease-out ${score >= 80 ? 'text-emerald-500' : 'text-amber-500'}`}
                        cx="50"
                        cy="50"
                        fill="none"
                        r="42"
                        stroke="currentColor"
                        strokeDasharray="263.89"
                        strokeDashoffset={263.89 - (263.89 * score) / 100}
                        strokeWidth="8"
                        strokeLinecap="round"
                      />
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center flex-col">
                      <span className={`text-4xl font-black tracking-tighter ${score >= 80 ? 'text-emerald-500 dark:text-emerald-400' : 'text-amber-500 dark:text-amber-400'}`}>
                        {score}<span className="text-xl opacity-70">%</span>
                      </span>
                    </div>
                  </div>
                  <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold border ${score >= 80 ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20" : "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20"}`}>
                    {score >= 80 ? <Check className="size-3" /> : <AlertTriangle className="size-3" />}
                    {score >= 80 ? "High Alignment" : "Partial Match"}
                  </div>
                  <p className="text-[11px] text-muted-foreground mt-3 max-w-[240px] leading-relaxed">
                    Based on keyword density, formatting, and semantic matching with the job description.
                  </p>
                </>
              ) : (
                <div className="py-4 flex flex-col items-center gap-4 w-full">
                  <div className="relative w-36 h-36 flex items-center justify-center mb-5">
                    <svg className="w-full h-full transform -rotate-90 relative z-10 opacity-20" viewBox="0 0 100 100">
                      <circle cx="50" cy="50" fill="none" r="42" stroke="currentColor" strokeWidth="2" strokeDasharray="6 6" />
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Sparkles className="size-8 text-muted-foreground/40" />
                    </div>
                  </div>
                  <span className="text-[11px] text-muted-foreground/80 font-medium max-w-[180px]">Paste a job description and click "Scan & Tailor"</span>
                </div>
              )}
            </CardContent>
          </Card>

          {/* AI Recommendations & Keyword Matches Card */}
          {score !== null && (
            <Card className="border-border/40 bg-card/95 shadow-lg shadow-black/5 hover:border-border/80 transition-colors duration-200 rounded-2xl flex flex-col p-5 gap-5">
              <div>
                <Label className="text-[11px] font-bold text-amber-600 dark:text-amber-500 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                  <div className="p-1 bg-amber-500/10 rounded">
                    <AlertTriangle className="size-3.5" />
                  </div>
                  <span>Missing Keywords ({missingSkills.length})</span>
                </Label>
                <div className="flex flex-wrap gap-1.5">
                  {missingSkills.length === 0 ? (
                    <div className="flex items-center gap-2 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 p-2 rounded-lg border border-emerald-500/20 w-full">
                      <Check className="size-4" />
                      <span className="text-[11px] font-semibold">Perfect! No major keywords missing.</span>
                    </div>
                  ) : (
                    missingSkills.map((s, i) => (
                      <Badge key={i} variant="outline" className="text-[11px] py-1 px-2.5 rounded-lg bg-amber-500/5 hover:bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/30 transition-colors shadow-sm cursor-default">
                        {s}
                      </Badge>
                    ))
                  )}
                </div>
              </div>

              {redFlags.length > 0 && (
                <div className="pt-4 border-t border-border/30">
                  <Label className="text-[11px] font-bold text-destructive uppercase tracking-wider mb-3 flex items-center gap-1.5">
                    <div className="p-1 bg-destructive/10 rounded">
                      <AlertTriangle className="size-3.5" />
                    </div>
                    <span>Job Spec Red Flags</span>
                  </Label>
                  <div className="space-y-2">
                    {redFlags.map((flag, i) => (
                      <div key={i} className="flex items-start gap-2 text-[11px] leading-relaxed text-destructive bg-destructive/5 hover:bg-destructive/10 p-2.5 rounded-xl border border-destructive/15 transition-colors">
                        <AlertTriangle className="size-3.5 shrink-0 mt-0.5" />
                        <span>{flag}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </Card>
          )}

          {/* AI Suggestions Bullet Tailoring Card */}
          <Card className="flex-1 border-border/40 bg-card/95 shadow-lg shadow-black/5 hover:border-border/80 transition-colors duration-200 rounded-2xl flex flex-col overflow-hidden min-h-[400px] xl:min-h-0 shrink-0">
            <CardHeader className="border-b border-border/30 pb-4 pt-5 px-5 bg-muted/10">
              <CardTitle className="text-[13px] font-bold text-foreground uppercase tracking-wider flex items-center gap-2">
                <div className="p-1.5 bg-primary/10 rounded-md">
                  <Sparkles className="size-4 text-primary" />
                </div>
                <span>Tailored Bullets</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 flex-1 overflow-y-auto max-h-[calc(100vh-450px)] flex flex-col gap-4">
              {bulletRewrites.length > 0 ? (
                bulletRewrites.map((s, i) => (
                  <div
                    key={i}
                    className="bg-background border border-border/50 hover:border-primary/40 rounded-xl p-4 text-[12px] flex flex-col gap-3 transition-colors duration-300 hover:shadow-md hover:shadow-primary/5 group"
                  >
                    <div className="bg-destructive/5 border border-destructive/10 p-3 rounded-lg">
                      <span className="text-[9px] font-bold text-destructive/80 uppercase tracking-widest block mb-1">Original</span>
                      <p className="text-[11px] text-muted-foreground line-through leading-relaxed decoration-destructive/30">"{s.original}"</p>
                    </div>
                    <div className="relative mt-1 bg-emerald-500/5 border border-emerald-500/10 p-3 rounded-lg">
                      <span className="text-[9px] font-bold text-emerald-600 dark:text-emerald-500 uppercase tracking-widest block mb-2">Tailored suggestion</span>
                      <div className="relative">
                        <p className="text-[12px] text-foreground font-medium leading-relaxed pr-10">
                          "{s.rewritten}"
                        </p>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          onClick={() => copyRewrite(s.rewritten, i)}
                          className={`absolute right-1 top-0 h-7 w-7 rounded-md transition-all ${copiedIndex === i ? 'bg-emerald-500/20 text-emerald-500' : 'bg-background shadow-sm border border-border/50 text-muted-foreground hover:text-primary cursor-pointer'}`}
                          title="Copy tailored rewrite"
                        >
                          {copiedIndex === i ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
                        </Button>
                      </div>
                    </div>
                    <div className="text-[11px] text-muted-foreground/90 bg-muted/30 p-2.5 rounded-lg border border-border/40 leading-relaxed mt-1">
                      <span className="font-bold text-foreground">Why:</span> {s.reason}
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-16 flex flex-col items-center gap-3 h-full justify-center">
                  <div className="p-4 bg-primary/5 rounded-full mb-2">
                    <Sparkles className="size-8 text-primary/40" />
                  </div>
                  <h4 className="text-[13px] font-bold text-foreground">No Recommendations Yet</h4>
                  <p className="text-[11px] text-muted-foreground max-w-[220px] leading-relaxed">
                    Select an active role and click "Scan & Tailor" to populate custom bullet rewrites.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
