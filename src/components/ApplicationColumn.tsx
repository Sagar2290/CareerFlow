import * as React from "react"
import { KanbanColumn, KanbanColumnContent } from "@/components/reui/kanban"
import { Plus } from "lucide-react"
import type { JobApplication } from "@/types/application"
import { ApplicationCard } from "@/components/ApplicationCard"

interface ApplicationColumnProps extends Omit<
  React.ComponentProps<typeof KanbanColumn>,
  "children"
> {
  stage: { key: JobApplication["stage"]; label: string; color: string; border: string; dot: string }
  apps: JobApplication[]
  isOverlay?: boolean
  onAddClick: () => void
  onCardClick: (app: JobApplication) => void
}

export function ApplicationColumn({
  value,
  stage,
  apps,
  isOverlay,
  onAddClick,
  onCardClick,
  ...props
}: ApplicationColumnProps) {
  return (
    <KanbanColumn
      value={value}
      className="w-[245px] shrink-0 bg-muted/20 border border-border/60 rounded-2xl flex flex-col md:max-h-[calc(100vh-215px)] h-auto shadow-xs transition-all duration-300 data-dragging:border-primary data-dragging:ring-2 data-dragging:ring-primary/10 data-dragging:bg-primary/1.5 data-dragging:transition-none data-[dragging=true]:transition-none"
      {...props}
    >
      {/* Column Header */}
      <div className="p-3 border-b border-border/50 flex justify-between items-center bg-card/5 backdrop-blur-xs rounded-t-2xl">
        <div className="flex items-center gap-2">
          <span className={`w-2 h-2 rounded-full ${stage.dot} animate-pulse`} />
          <span className="text-xs font-extrabold text-foreground">{stage.label}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="bg-muted/80 px-2 py-0.5 rounded-md text-[9px] font-bold text-muted-foreground border border-border/30">
            {apps.length}
          </span>
          <button
            onClick={onAddClick}
            className="p-1 rounded-md text-muted-foreground hover:text-primary hover:bg-muted transition-colors cursor-pointer"
            title={`Add role to ${stage.label}`}
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Column Items Container */}
      <KanbanColumnContent
        value={value}
        className="flex-1 overflow-y-auto p-2.5 flex flex-col gap-2.5 md:max-h-[calc(100vh-275px)] h-auto min-h-[300px]"
      >
        {apps.length === 0 ? (
          <div className="h-24 border border-dashed border-border/60 rounded-xl flex flex-col items-center justify-center text-center p-4 transition-all duration-200">
            <p className="text-[10px] text-muted-foreground/60 font-semibold uppercase tracking-wider">Drag here</p>
          </div>
        ) : (
          apps.map((app) => (
            <ApplicationCard
              key={app.id}
              app={app}
              asHandle={!isOverlay}
              isOverlay={isOverlay}
              onClick={() => onCardClick(app)}
            />
          ))
        )}
      </KanbanColumnContent>
    </KanbanColumn>
  )
}
