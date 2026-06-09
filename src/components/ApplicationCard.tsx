import * as React from "react"
import { KanbanItem, KanbanItemHandle } from "@/components/reui/kanban"
import { cn } from "@/lib/utils"
import { Card, CardHeader, CardContent } from "@/components/ui/card"
import { MapPin, DollarSign, Sparkles } from "lucide-react"
import type { JobApplication } from "@/types/application"

// Dynamic vibrant company initials color gradient avatar generator
const getCompanyGradient = (companyName: string) => {
  const lower = companyName.toLowerCase().trim()
  if (lower.includes("google")) return "from-blue-500 via-rose-500 to-amber-500 text-white"
  if (lower.includes("stripe")) return "from-violet-600 to-indigo-600 text-white"
  if (lower.includes("vercel")) return "from-zinc-900 to-zinc-950 text-zinc-50 border border-zinc-800"
  if (lower.includes("netflix")) return "from-red-600 via-neutral-900 to-black text-red-100"
  if (lower.includes("figma")) return "from-orange-500 via-pink-500 to-indigo-600 text-white"

  const hash = Array.from(lower).reduce((acc, char) => acc + char.charCodeAt(0), 0)
  const gradients = [
    "from-cyan-500 to-blue-600 text-white",
    "from-emerald-500 to-teal-600 text-white",
    "from-amber-400 to-orange-500 text-white",
    "from-fuchsia-500 to-pink-600 text-white",
    "from-violet-500 to-purple-700 text-white",
  ]
  return gradients[hash % gradients.length]
}

export const renderCompanyAvatar = (company: string) => {
  const gradient = getCompanyGradient(company)
  const initial = company.trim().charAt(0).toUpperCase()
  return (
    <div className={`w-9 h-9 rounded-xl bg-linear-to-tr ${gradient} flex items-center justify-center font-bold text-sm shadow-xs shrink-0 select-none uppercase transition-all duration-300`}>
      {initial}
    </div>
  )
}

interface ApplicationCardProps extends Omit<
  React.ComponentProps<typeof KanbanItem>,
  "value" | "children"
> {
  app: JobApplication
  asHandle?: boolean
  isOverlay?: boolean
  onClick?: () => void
}

export function ApplicationCard({ app, asHandle, isOverlay, onClick, ...props }: ApplicationCardProps) {


  const cardContent = (
    <Card
      onClick={onClick}
      className={cn(
        "group/item relative border-border bg-card/40 hover:bg-card/75 cursor-grab active:cursor-grabbing shadow-xs w-full",
        isOverlay
          ? "border-primary opacity-90 scale-102 shadow-lg"
          : "hover:border-primary/30 hover:shadow-md transition-all duration-300 hover:-translate-y-0.5 animate-in fade-in zoom-in-95 group-data-[dragging=true]/item-wrapper:transition-none group-data-[dragging=true]/item-wrapper:hover:translate-y-0 group-data-[dragging=true]/item-wrapper:translate-y-0 group-data-[dragging=true]/item-wrapper:shadow-none group-data-[dragging=true]/item-wrapper:bg-muted/10 group-data-[dragging=true]/item-wrapper:border-2 group-data-[dragging=true]/item-wrapper:border-dashed group-data-[dragging=true]/item-wrapper:border-muted-foreground/30 group-data-[dragging=true]/item-wrapper:opacity-100"
      )}
    >
      <div className={cn(
        "flex flex-col h-full w-full",
        !isOverlay && "group-data-[dragging=true]/item-wrapper:opacity-0 group-data-[dragging=true]/item-wrapper:pointer-events-none transition-opacity duration-150"
      )}>
        <CardHeader className="p-3 pb-1 flex flex-col gap-1">
          <div className="flex items-start justify-between gap-1">
            <div className="flex items-start gap-2 min-w-0 flex-1">
              {renderCompanyAvatar(app.company)}
              <div className="min-w-0 flex-1">
                <h4 className="text-xs font-bold text-foreground line-clamp-1 group-hover/item:text-primary transition-colors flex items-center gap-1">
                  {app.role}
                  {app.fitScore && app.fitScore >= 80 && (
                    <Sparkles className="size-3 text-primary animate-pulse shrink-0" />
                  )}
                </h4>
                <p className="text-[10px] text-muted-foreground font-semibold flex items-center gap-1.5 mt-0.5">
                  <span>{app.company}</span>
                  {app.fitScore && (
                    <span className="text-[9px] px-1 rounded-sm bg-primary/10 text-primary border border-primary/20">
                      {app.fitScore}% Fit
                    </span>
                  )}
                </p>
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-3 pt-1.5 flex flex-col gap-2">
          {/* Tags Grid */}
          <div className="flex flex-wrap items-center gap-1">
            {/* Location Badge */}
            <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-md border flex items-center gap-1 bg-muted/60 text-muted-foreground border-border/30">
              <MapPin className="h-2.5 w-2.5 shrink-0" />
              <span className="truncate max-w-[70px]">{app.location}</span>
            </span>

            {/* Work mode indicator badge */}
            {app.locationType === "Remote" && (
              <span className="text-[8px] font-bold px-1 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                Remote
              </span>
            )}
            {app.locationType === "Hybrid" && (
              <span className="text-[8px] font-bold px-1 rounded-md bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20">
                Hybrid
              </span>
            )}
            {app.locationType === "On-site" && (
              <span className="text-[8px] font-bold px-1 rounded-md bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                On-site
              </span>
            )}
          </div>


          {/* Footer stats */}
          <div className="flex items-center justify-between gap-1 pt-1.5 border-t border-border/40">
            <span className="text-[9px] font-extrabold text-foreground flex items-center">
              <DollarSign className="h-3 w-3 text-emerald-500 shrink-0" />
              <span className="font-mono">{app.salary}</span>
            </span>
            <span className="text-[8px] font-bold text-muted-foreground/60 font-mono">
              {app.addedDate}
            </span>
          </div>
        </CardContent>
      </div>
    </Card>
  )

  return (
    <KanbanItem value={app.id} className="group/item-wrapper" {...props}>
      {asHandle && !isOverlay ? (
        <KanbanItemHandle className="h-full w-full">{cardContent}</KanbanItemHandle>
      ) : (
        cardContent
      )}
    </KanbanItem>
  )
}
