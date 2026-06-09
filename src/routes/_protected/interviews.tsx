import { useState, useEffect } from "react"
import { createFileRoute } from "@tanstack/react-router"
import { Button } from "@/components/ui/button"
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card"
import {
  Calendar,
  Clock,
  Play,
  Pause,
  RotateCcw,
  BookOpen,
  Lightbulb,
  Building2,
} from "lucide-react"
import { useApplications } from "@/hooks/use-applications"
import { PageHeader } from "@/components/PageHeader"
import { EmptyState } from "@/components/EmptyState"

export const Route = createFileRoute("/_protected/interviews")({
  component: InterviewsView,
})

interface Question {
  id: string
  text: string
  category: string
  tips: string
  prepared: boolean
}

function InterviewsView() {
  const { upcomingInterviews } = useApplications()
  const nextInterview = upcomingInterviews[0]

  const [timerSeconds, setTimerSeconds] = useState(0)
  const [isTimerRunning, setIsTimerRunning] = useState(false)
  const [questions, setQuestions] = useState<Question[]>([
    {
      id: "1",
      text: "Tell me about a time you handled a difficult engineering trade-off.",
      category: "Behavioral",
      tips: "Use the STAR methodology. Focus on the impact and your objective analysis.",
      prepared: true,
    },
    {
      id: "2",
      text: "How do you optimize React performance in data-heavy analytics dashboards?",
      category: "Technical",
      tips: "Discuss virtualization, memoization, profiling tools, and state architectures.",
      prepared: false,
    },
    {
      id: "3",
      text: "Why do you want to join this company?",
      category: "Culture",
      tips: "Align your personal career goals with the company's philosophy and vision.",
      prepared: false,
    },
  ])

  // Simple interval for practice timer
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null
    if (isTimerRunning) {
      interval = setInterval(() => {
        setTimerSeconds((prev) => prev + 1)
      }, 1000)
    } else {
      if (interval) clearInterval(interval)
    }
    return () => {
      if (interval) clearInterval(interval)
    }
  }, [isTimerRunning])

  const toggleTimer = () => setIsTimerRunning(!isTimerRunning)
  const resetTimer = () => {
    setIsTimerRunning(false)
    setTimerSeconds(0)
  }

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60).toString().padStart(2, "0")
    const s = (secs % 60).toString().padStart(2, "0")
    return `${m}:${s}`
  }

  const togglePrepared = (id: string) => {
    setQuestions((prev) =>
      prev.map((q) => (q.id === id ? { ...q, prepared: !q.prepared } : q))
    )
  }

  return (
    <div className="flex flex-col gap-6 max-w-7xl mx-auto w-full">
      <PageHeader
        title="Interview Prep Hub"
        description="Practice standard behavioral prompts, run mock timers, and prepare core research for your upcoming rounds."
      />

      {/* Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Upcoming Interview & Research Notes */}
        <div className="flex flex-col gap-6">
          {nextInterview ? (
            <Card className="border-border/80">
              <CardHeader className="border-b border-border/50 pb-4 bg-muted/10">
                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block mb-1">
                  Upcoming Round
                </span>
                <CardTitle className="text-base font-bold text-foreground flex items-center gap-2">
                  <Building2 className="h-4.5 w-4.5 text-primary" />
                  <span>{nextInterview.company} — {nextInterview.role}</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-4 space-y-4">
                <div className="flex items-center gap-2.5 text-xs text-muted-foreground">
                  <Calendar className="h-4 w-4 text-primary" />
                  <span>Added: {nextInterview.addedDate}</span>
                </div>
                <div className="flex items-center gap-2.5 text-xs text-muted-foreground">
                  <Clock className="h-4 w-4 text-primary" />
                  <span>Status: {nextInterview.stage.toUpperCase()}</span>
                </div>
                <div className="border-t border-border/60 pt-3">
                  <h4 className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-1.5">
                    Focus Areas (Based on Required Skills)
                  </h4>
                  <div className="flex flex-wrap gap-1.5">
                    {nextInterview.requiredSkills && nextInterview.requiredSkills.length > 0 ? (
                      nextInterview.requiredSkills.slice(0, 4).map((skill, i) => (
                        <span key={i} className="bg-primary/10 text-primary text-[10px] font-bold px-2.5 py-0.5 rounded-md border border-primary/20">
                          {skill}
                        </span>
                      ))
                    ) : (
                      <span className="text-xs text-muted-foreground">No specific skills listed.</span>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ) : (
            <EmptyState
              icon={Calendar}
              title="No Upcoming Interviews"
              description="Move an application to the 'Interviewing' stage to see it here."
            />
          )}

          {/* Company Research Card */}
          {nextInterview && (
            <Card className="hover:border-foreground/10 transition-all duration-300">
              <CardHeader className="border-b border-border/50 pb-4">
                <CardTitle className="text-sm font-bold text-foreground uppercase tracking-wider flex items-center gap-1.5">
                  <BookOpen className="h-4.5 w-4.5 text-primary" />
                  <span>Research Notes: {nextInterview.company}</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-4 space-y-3 text-xs leading-relaxed text-muted-foreground">
                <div className="bg-muted/30 border border-border/40 p-3 rounded-xl">
                  {nextInterview.notes ? (
                    <div className="line-clamp-6">{nextInterview.notes}</div>
                  ) : (
                    <p className="italic">No research notes added yet. Edit the application to add some notes about the company culture and tech stack.</p>
                  )}
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Center Column: Question Bank & Timer */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          {/* Mock Timer Practice Workspace */}
          <Card className="bg-linear-to-br from-primary/5 to-chart-2/5 border border-primary/10 relative overflow-hidden group">
            <CardContent className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-6">
              <div className="space-y-1">
                <h3 className="text-base font-bold text-foreground flex items-center gap-1.5">
                  <Play className="h-4 w-4 text-primary fill-primary/15" />
                  <span>Practice Work Session</span>
                </h3>
                <p className="text-xs text-muted-foreground max-w-sm">
                  Run a practice timer to pace yourself while explaining your answers and diagrams out loud.
                </p>
              </div>
              <div className="flex items-center gap-4 shrink-0 bg-card border border-border px-5 py-3 rounded-2xl shadow-xs">
                <span className="font-mono text-2xl font-bold text-foreground">
                  {formatTime(timerSeconds)}
                </span>
                <div className="flex items-center gap-1.5">
                  <Button
                    size="icon"
                    onClick={toggleTimer}
                    variant="outline"
                    className="h-8 w-8"
                  >
                    {isTimerRunning ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                  </Button>
                  <Button
                    size="icon"
                    onClick={resetTimer}
                    variant="outline"
                    className="h-8 w-8"
                  >
                    <RotateCcw className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Question Bank Card */}
          <Card className="hover:border-foreground/10 transition-all duration-300">
            <CardHeader className="border-b border-border/60 pb-4">
              <CardTitle className="text-lg font-bold text-foreground">Behavioral Question Bank</CardTitle>
              <CardDescription>Practice these critical concepts and toggle your prep status.</CardDescription>
            </CardHeader>
            <CardContent className="pt-4 flex flex-col gap-4">
              {questions.map((q) => (
                <div
                  key={q.id}
                  className="p-4 border border-border rounded-xl bg-card/40 hover:bg-card/70 transition-all duration-200"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-1">
                      <span className="bg-primary/10 text-primary border border-primary/20 text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md">
                        {q.category}
                      </span>
                      <h4 className="text-sm font-bold text-foreground leading-snug mt-1.5">{q.text}</h4>
                    </div>
                    <button
                      onClick={() => togglePrepared(q.id)}
                      className={`h-6 px-3 rounded-full border text-[10px] font-bold uppercase tracking-wide transition-all shrink-0 ${q.prepared
                          ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20"
                          : "border-border text-muted-foreground hover:border-primary/50 hover:text-primary"
                        }`}
                    >
                      {q.prepared ? "Prepared" : "Mark Prepared"}
                    </button>
                  </div>
                  <div className="mt-3.5 bg-muted/40 border border-border/40 p-3 rounded-lg flex gap-2">
                    <Lightbulb className="h-4.5 w-4.5 text-amber-500 shrink-0 mt-0.5" />
                    <p className="text-[11px] text-muted-foreground leading-normal">
                      <span className="font-semibold text-foreground">Prep Tip:</span> {q.tips}
                    </p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
