import * as React from "react"
import type { LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Card, CardContent } from "@/components/ui/card"

interface StatCardProps extends React.HTMLAttributes<HTMLDivElement> {
  label: string
  value: React.ReactNode
  icon: LucideIcon
  accentColor?: string
  subtitle?: React.ReactNode
  progress?: { current: number; goal: number }
}

export function StatCard({
  label,
  value,
  icon: Icon,
  accentColor = "text-primary",
  subtitle,
  progress,
  className,
  ...props
}: StatCardProps) {
  // We use string replacement for colors to support Tailwind classes
  // e.g., accentColor = "text-emerald-500 bg-emerald-500/10 border-emerald-500/20" 
  // or a preset color. We'll stick to a simpler approach: passing explicit classes
  // or standard color names if they align with the theme.

  return (
    <Card
      className={cn(
        "relative overflow-hidden group/stat border-border/60 bg-card/40 backdrop-blur-md shadow-xs hover:border-primary/30 hover:shadow-md transition-all duration-300 hover:-translate-y-0.5",
        className
      )}
      {...props}
    >
      <div
        className={cn(
          "absolute -inset-1 bg-linear-to-br opacity-0 group-hover/stat:opacity-15 blur-xl transition-opacity duration-500 rounded-[2rem]",
          accentColor.replace('text-', 'from-').replace(' ', ' to-transparent ')
        )}
      />
      <CardContent className="p-5 relative">
        <div className="flex justify-between items-start">
          <div className="space-y-1">
            <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
              {label}
            </p>
            <p className="text-3xl font-extrabold tracking-tighter text-foreground">
              {value}
            </p>
          </div>
          <div
            className={cn(
              "p-2.5 rounded-xl shadow-xs border bg-muted/50 border-border/50",
              accentColor
            )}
          >
            <Icon className="h-5 w-5" />
          </div>
        </div>
        {subtitle && (
          <div className="mt-4 flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
            {subtitle}
          </div>
        )}
        {progress && (
          <div className="mt-4">
            <div className="h-1.5 w-full bg-muted/60 rounded-full overflow-hidden">
              <div
                className={cn("h-full rounded-full transition-all duration-700 bg-primary")}
                style={{ width: `${Math.min(100, Math.max(0, (progress.current / progress.goal) * 100))}%` }}
              />
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
