import { createFileRoute } from "@tanstack/react-router"
import { useSuspenseQuery, useQueryClient } from "@tanstack/react-query"
import { applicationsQueryOptions } from "@/lib/query-options"
import { useState, useEffect, useMemo } from "react"
import { toast } from "sonner"
import { PageHeader } from "@/components/PageHeader"
import { mapDbAppToJobApp } from "@/lib/transforms"
import {
  Kanban,
  KanbanBoard,
  KanbanOverlay,
  type KanbanMoveEvent,
} from "@/components/reui/kanban"
import { arrayMove } from "@dnd-kit/sortable"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Plus,
  Search,
  X,
  RefreshCw,
} from "lucide-react"
import { updateApplication } from "@/server/functions/applications"
import type { JobApplication } from "@/types/application"
import { ApplicationCard } from "@/components/ApplicationCard"
import { ApplicationColumn } from "@/components/ApplicationColumn"
import { AddApplicationSheet } from "@/components/AddApplicationSheet"
import { ApplicationDetailSheet } from "@/components/ApplicationDetailSheet"

// Helper utilities imported from transforms

function ApplicationsLoadingSkeleton() {
  return (
    <div className="flex flex-col h-full gap-6 w-full max-w-7xl mx-auto px-4 md:px-0 animate-pulse">
      {/* Top Banner KPI / Navigation Area */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between shrink-0">
        <div>
          <div className="h-9 w-48 bg-muted rounded-xl mb-2" />
          <div className="h-4 w-72 bg-muted/60 rounded-lg" />
        </div>
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <div className="hidden lg:flex items-center gap-4 bg-muted/20 border border-border/40 rounded-2xl p-2.5 px-4 h-12 w-80" />
          <div className="h-9 w-36 bg-muted rounded-xl" />
        </div>
      </div>

      {/* Modern Filter Ribbon */}
      <div className="bg-card/45 border border-border/80 rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 backdrop-blur-md shadow-xs shrink-0">
        <div className="flex flex-wrap items-center gap-3 flex-1 min-w-0">
          <div className="h-9 w-60 bg-muted/40 rounded-xl" />
          <div className="h-8 w-64 bg-muted/40 rounded-xl" />
          <div className="h-8 w-64 bg-muted/40 rounded-xl" />
        </div>
        <div className="h-4 w-28 bg-muted/30 rounded-md shrink-0" />
      </div>

      {/* Kanban Board Horizontal scrollport */}
      <div className="flex-1 overflow-x-auto min-h-[520px] pb-6 scrollbar-thin">
        <div className="flex gap-4 min-w-[1250px] h-full items-start">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="w-[245px] shrink-0 bg-muted/10 border border-border/40 rounded-2xl flex flex-col min-h-[500px]">
              {/* Header */}
              <div className="p-3 border-b border-border/30 flex justify-between items-center bg-card/5 rounded-t-2xl">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-muted" />
                  <div className="h-4 w-16 bg-muted rounded-md" />
                </div>
                <div className="w-6 h-4 bg-muted rounded-md" />
              </div>
              {/* Cards */}
              <div className="flex-1 p-2.5 flex flex-col gap-2.5">
                {[1, 2].map((j) => (
                  <div key={j} className="border border-border/40 bg-card/20 rounded-xl p-3 flex flex-col gap-2.5 h-32">
                    <div className="flex items-start gap-2">
                      <div className="w-9 h-9 rounded-xl bg-muted shrink-0" />
                      <div className="flex-1 space-y-2 mt-0.5">
                        <div className="h-3.5 w-24 bg-muted rounded-md" />
                        <div className="h-3 w-16 bg-muted/60 rounded-md" />
                      </div>
                    </div>
                    <div className="h-3 w-12 bg-muted/40 rounded-md mt-1" />
                    <div className="h-1 bg-muted/40 rounded-full w-full mt-1" />
                    <div className="flex justify-between items-center pt-1.5 border-t border-border/20 mt-1">
                      <div className="h-3 w-12 bg-muted/60 rounded-md" />
                      <div className="h-3 w-10 bg-muted/30 rounded-md" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export const Route = createFileRoute("/_protected/applications")({
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData(applicationsQueryOptions())
  },
  pendingComponent: ApplicationsLoadingSkeleton,
  component: ApplicationsView,
})

function ApplicationsView() {
  const { data: dbApps } = useSuspenseQuery(applicationsQueryOptions())
  const queryClient = useQueryClient()


  const [apps, setApps] = useState<JobApplication[]>(() => {
    if (!dbApps || !Array.isArray(dbApps)) return []
    return dbApps.map(mapDbAppToJobApp)
  })

  // Sync state whenever dbApps loader data changes
  useEffect(() => {
    if (dbApps && Array.isArray(dbApps)) {
      setApps(dbApps.map(mapDbAppToJobApp))
    }
  }, [dbApps])

  const [searchQuery, setSearchQuery] = useState("")
  const [selectedLocationType, setSelectedLocationType] = useState<"all" | "Remote" | "Hybrid" | "On-site">("all")
  const [selectedSalaryTier, setSelectedSalaryTier] = useState<"all" | "100k" | "150k" | "200k">("all")

  // Sheet States
  const [isAddSheetOpen, setIsAddSheetOpen] = useState(false)
  const [isDetailSheetOpen, setIsDetailSheetOpen] = useState(false)
  const [newStage, setNewStage] = useState<JobApplication["stage"]>("wishlist")

  // Edit / Detail State
  const [editingApp, setEditingApp] = useState<JobApplication | null>(null)

  const stages: { key: JobApplication["stage"]; label: string; color: string; border: string; dot: string }[] = [
    { key: "wishlist", label: "Wishlist", color: "bg-slate-500/10 text-slate-600 dark:text-slate-400", border: "border-slate-500/20", dot: "bg-slate-400" },
    { key: "applied", label: "Applied", color: "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400", border: "border-indigo-500/20", dot: "bg-indigo-500" },
    { key: "interviewing", label: "Interviewing", color: "bg-amber-500/10 text-amber-600 dark:text-amber-400", border: "border-amber-500/20", dot: "bg-amber-500" },
    { key: "offer", label: "Offer", color: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400", border: "border-emerald-500/20", dot: "bg-emerald-500" },
    { key: "rejected", label: "Rejected", color: "bg-rose-500/10 text-rose-600 dark:text-rose-400", border: "border-rose-500/20", dot: "bg-rose-500" },
    { key: "declined", label: "Declined/Withdrawn", color: "bg-zinc-500/10 text-zinc-600 dark:text-zinc-400", border: "border-zinc-500/20", dot: "bg-zinc-500" },
  ]

  // Parse salary value to filter numerically
  const parseSalary = (salaryStr: string): number => {
    const matches = salaryStr.match(/\d+/g)
    if (!matches) return 0
    return Math.max(...matches.map(Number))
  }

  // Filter application cards based on search and selected pills
  const filteredApps = apps.filter((app) => {
    const matchesSearch =
      app.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.role.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.location.toLowerCase().includes(searchQuery.toLowerCase())

    const matchesLocationType =
      selectedLocationType === "all" || app.locationType === selectedLocationType

    const matchesSalaryTier =
      selectedSalaryTier === "all" ||
      (selectedSalaryTier === "100k" && parseSalary(app.salary) >= 100) ||
      (selectedSalaryTier === "150k" && parseSalary(app.salary) >= 150) ||
      (selectedSalaryTier === "200k" && parseSalary(app.salary) >= 200)

    return matchesSearch && matchesLocationType && matchesSalaryTier
  })

  const kanbanValue = useMemo(() => {
    const record: Record<string, JobApplication[]> = {
      wishlist: [],
      applied: [],
      interviewing: [],
      offer: [],
      rejected: [],
      declined: [],
    }
    filteredApps.forEach((app) => {
      if (record[app.stage]) {
        record[app.stage].push(app)
      }
    })
    return record
  }, [filteredApps])

  // ReUI Kanban move event handler
  const handleKanbanMove = async ({ activeContainer, overContainer, activeIndex, overIndex, event }: KanbanMoveEvent) => {
    const id = event.active.id as string
    const stageKey = overContainer as JobApplication["stage"]

    if (activeContainer === overContainer) {
      setApps((prev) => {
        const stageApps = prev.filter((a) => a.stage === activeContainer)
        const otherApps = prev.filter((a) => a.stage !== activeContainer)
        const reorderedStageApps = arrayMove(stageApps, activeIndex, overIndex)
        return [...otherApps, ...reorderedStageApps]
      })
      return
    }

    setApps((prev) =>
      prev.map((app) => {
        if (app.id === id) {
          const hasMilestone = app.timeline.some((t) => t.stage === stageKey)
          const updatedTimeline = hasMilestone
            ? app.timeline
            : [
              ...app.timeline,
              {
                stage: stageKey,
                date: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric" }),
              },
            ]
          return { ...app, stage: stageKey, timeline: updatedTimeline }
        }
        return app
      })
    )

    try {
      await updateApplication({
        data: {
          id,
          status: stageKey === "interviewing" ? "interview" : stageKey,
        },
      })
      await queryClient.invalidateQueries({ queryKey: ["applications"] })
      toast.success("Stage updated successfully!")
    } catch (err: any) {
      console.error(err)
      toast.error(err.message || "Failed to update stage.")
      await queryClient.invalidateQueries({ queryKey: ["applications"] })
    }
  }

  // ReUI Kanban real-time reordering and column updating
  const handleKanbanValueChange = (newColumns: Record<string, JobApplication[]>) => {
    setApps((prev) => {
      const newAppIds = new Set(Object.values(newColumns).flatMap((cols) => cols.map((a) => a.id)))
      const remainingApps = prev.filter((app) => !newAppIds.has(app.id))
      const orderedApps: JobApplication[] = []

      Object.entries(newColumns).forEach(([stage, stageApps]) => {
        stageApps.forEach((app) => {
          const originalApp = prev.find((a) => a.id === app.id)
          if (originalApp) {
            orderedApps.push({
              ...originalApp,
              stage: stage as JobApplication["stage"],
            })
          }
        })
      })

      return [...orderedApps, ...remainingApps]
    })
  }

  // Edit / Detail State
  const openDetailSheet = (app: JobApplication) => {
    setEditingApp(app)
    setIsDetailSheetOpen(true)
  }

  const resetAllFilters = () => {
    setSearchQuery("")
    setSelectedLocationType("all")
    setSelectedSalaryTier("all")
  }

  const handleOpenAddSheetForStage = (stageKey: JobApplication["stage"]) => {
    setNewStage(stageKey)
    setIsAddSheetOpen(true)
  }

  return (
    <div className="flex flex-col h-full gap-6 w-full max-w-7xl mx-auto px-4 md:px-0">
      <PageHeader
        title={
          <div className="flex items-center gap-2">
            CareerFlow <span className="text-[11px] font-bold py-1 px-2.5 rounded-full bg-primary/10 text-primary border border-primary/20 tracking-normal leading-none -mt-1 block">Active Board</span>
          </div>
        }
        description="Seamlessly navigate, filter, and organize roles in a snappy high-performance command deck."
        actions={
          <>
            <div className="hidden lg:flex items-center gap-4 bg-muted/30 border border-border/50 rounded-2xl p-2.5 px-4">
              <div className="text-center">
                <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-wider block">Pipeline Size</span>
                <span className="text-sm font-extrabold text-foreground">{apps.length} Roles</span>
              </div>
              <div className="w-px h-6 bg-border" />
              <div className="text-center">
                <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-wider block">Interviews</span>
                <span className="text-sm font-extrabold text-amber-500">
                  {apps.filter((a) => a.stage === "interviewing").length} Scheduled
                </span>
              </div>
              <div className="w-px h-6 bg-border" />
              <div className="text-center">
                <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-wider block">Offers</span>
                <span className="text-sm font-extrabold text-emerald-500">
                  {apps.filter((a) => a.stage === "offer").length} Secured
                </span>
              </div>
            </div>

            <Button
              size="sm"
              className="font-bold gap-1 rounded-xl shadow-xs cursor-pointer"
              onClick={() => {
                setNewStage("wishlist")
                setIsAddSheetOpen(true)
              }}
            >
              <Plus className="h-4 w-4" />
              <span>New Application</span>
            </Button>
          </>
        }
      />

      {/* Modern Filter Ribbon */}
      <div className="bg-card/45 border border-border/80 rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 backdrop-blur-md shadow-xs shrink-0">
        <div className="flex flex-wrap items-center gap-3 flex-1 min-w-0">
          {/* Quick Search */}
          <div className="relative w-full md:w-60">
            <Search className="absolute top-2.5 left-3 h-3.5 w-3.5 text-muted-foreground z-10" />
            <Input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search companies, roles..."
              className="pl-9 pr-8"
            />
            {searchQuery && (
              <Button
                variant="ghost"
                size="icon-xs"
                onClick={() => setSearchQuery("")}
                className="absolute top-1.5 right-1.5 text-muted-foreground hover:text-foreground cursor-pointer z-10 hover:bg-transparent"
              >
                <X className="h-3.5 w-3.5" />
              </Button>
            )}
          </div>

          {/* Work Mode Filter Pills */}
          <div className="flex items-center gap-1 bg-muted/40 p-0.5 rounded-xl border border-border/40">
            {(["all", "Remote", "Hybrid", "On-site"] as const).map((mode) => (
              <Button
                key={mode}
                variant="ghost"
                onClick={() => setSelectedLocationType(mode)}
                className={`px-3 py-1 h-7 text-[10px] font-bold rounded-lg border transition-all duration-150 cursor-pointer ${selectedLocationType === mode
                    ? "bg-card text-foreground shadow-xs border-border/30 hover:bg-card hover:text-foreground"
                    : "border-transparent text-muted-foreground hover:text-foreground hover:bg-transparent"
                  }`}
              >
                {mode === "all" ? "All Modes" : mode}
              </Button>
            ))}
          </div>

          {/* Salary Filter Pills */}
          <div className="flex items-center gap-1 bg-muted/40 p-0.5 rounded-xl border border-border/40">
            {(["all", "100k", "150k", "200k"] as const).map((tier) => (
              <Button
                key={tier}
                variant="ghost"
                onClick={() => setSelectedSalaryTier(tier)}
                className={`px-3 py-1 h-7 text-[10px] font-bold rounded-lg border transition-all duration-150 cursor-pointer ${selectedSalaryTier === tier
                    ? "bg-card text-foreground shadow-xs border-border/30 hover:bg-card hover:text-foreground"
                    : "border-transparent text-muted-foreground hover:text-foreground hover:bg-transparent"
                  }`}
              >
                {tier === "all" ? "All Salaries" : `$${tier.toUpperCase()}+`}
              </Button>
            ))}
          </div>
        </div>

        {/* Counter & Reset Panel */}
        <div className="flex items-center justify-between md:justify-end gap-3 border-t md:border-t-0 border-border/40 pt-3 md:pt-0 shrink-0">
          <span className="text-[10px] font-semibold text-muted-foreground font-mono">
            Showing {filteredApps.length} of {apps.length} roles
          </span>
          {(searchQuery || selectedLocationType !== "all" || selectedSalaryTier !== "all") && (
            <Button
              variant="ghost"
              size="xs"
              className="text-[10px] text-primary font-bold gap-1 rounded-lg hover:bg-primary/5 cursor-pointer"
              onClick={resetAllFilters}
            >
              <RefreshCw className="h-3 w-3" />
              <span>Reset Filters</span>
            </Button>
          )}
        </div>
      </div>

      {/* Kanban Board Horizontal scrollport */}
      <div className="flex-1 overflow-x-auto min-h-[520px] pb-6 scrollbar-thin">
        <Kanban
          value={kanbanValue}
          onValueChange={handleKanbanValueChange}
          getItemValue={(app) => app.id}
          onMove={handleKanbanMove}
        >
          <KanbanBoard className="flex gap-4 min-w-[1250px] h-full items-start">
            {stages.map((stage) => {
              const stageApps = kanbanValue[stage.key] || []

              return (
                <ApplicationColumn
                  key={stage.key}
                  value={stage.key}
                  stage={stage}
                  apps={stageApps}
                  onAddClick={() => handleOpenAddSheetForStage(stage.key)}
                  onCardClick={openDetailSheet}
                />
              )
            })}
          </KanbanBoard>

          {/* Premium Floating Drag Overlay */}
          <KanbanOverlay>
            {({ value, variant }) => {
              if (variant === "item") {
                const app = apps.find((a) => a.id === value)
                if (!app) return null
                return (
                  <ApplicationCard
                    app={app}
                    isOverlay={true}
                    onClick={() => { }}
                  />
                )
              }
              return null
            }}
          </KanbanOverlay>
        </Kanban>
      </div>

      {/* Abstracted Creation Slide-over Drawer Sheet */}
      <AddApplicationSheet
        open={isAddSheetOpen}
        onOpenChange={setIsAddSheetOpen}
        initialStage={newStage}
      />

      {/* Abstracted Details View / Editing Slide-over Drawer Sheet */}
      <ApplicationDetailSheet
        open={isDetailSheetOpen}
        onOpenChange={setIsDetailSheetOpen}
        app={editingApp}
        onDeleted={() => setEditingApp(null)}
      />
    </div>
  )
}
