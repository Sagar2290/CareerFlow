import * as React from "react"
import type { LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Card, CardHeader, CardContent } from "@/components/ui/card"

interface InsightCardProps extends React.HTMLAttributes<HTMLDivElement> {
  icon: LucideIcon
  iconColor?: string
  title: string
  children: React.ReactNode
}

export function InsightCard({
  icon: Icon,
  iconColor = "text-primary",
  title,
  children,
  className,
  ...props
}: InsightCardProps) {
  return (
    <Card
      className={cn(
        "bg-linear-to-br from-primary/10 via-primary/5 to-transparent border-primary/20 relative overflow-hidden group/insight hover:border-primary/40 transition-colors duration-300",
        className
      )}
      {...props}
    >
      <div className="absolute top-0 right-0 p-32 bg-primary/5 blur-[80px] rounded-full mix-blend-screen pointer-events-none transition-transform duration-700 group-hover/insight:scale-110" />
      <CardHeader className="p-4 md:p-5 pb-2 relative">
        <div className="flex items-center gap-2">
          <Icon className={cn("h-4 w-4", iconColor)} />
          <h3 className="text-sm font-bold text-foreground">{title}</h3>
        </div>
      </CardHeader>
      <CardContent className="p-4 md:p-5 pt-0 relative">
        <div className="text-xs md:text-sm text-muted-foreground font-medium leading-relaxed">
          {children}
        </div>
      </CardContent>
    </Card>
  )
}
