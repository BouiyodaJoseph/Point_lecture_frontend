import type { LucideIcon } from "lucide-react"
import { TrendingUp, TrendingDown, Minus } from "lucide-react"
import { Skeleton } from "@/components/ui/skeleton"

interface KpiCardProps {
  title: string
  value: number | string
  icon: LucideIcon
  isLoading?: boolean
  className?: string
  changePercentage?: number
}

export function KpiCard({ title, value, icon: Icon, isLoading, className, changePercentage }: KpiCardProps) {
  if (isLoading) {
    return (
      <div className="bg-card border border-border rounded-lg p-6">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-8 w-16" />
            <Skeleton className="h-4 w-32" />
          </div>
          <Skeleton className="h-10 w-10 rounded-lg" />
        </div>
      </div>
    )
  }

  const getTrendIcon = () => {
    if (changePercentage === undefined || changePercentage === 0) {
      return <Minus className="h-3 w-3" />
    }
    return changePercentage > 0 ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />
  }

  const getTrendColor = () => {
    if (changePercentage === undefined || changePercentage === 0) {
      return "text-muted-foreground"
    }
    return changePercentage > 0 ? "text-green-500" : "text-red-500"
  }

  return (
    <div className={`bg-card border border-border rounded-lg p-6 ${className}`}>
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <p className="text-3xl font-bold text-foreground mt-2">
            {typeof value === "number" ? value.toLocaleString("fr-FR") : value}
          </p>
          {changePercentage !== undefined && (
            <div className={`flex items-center gap-1 mt-2 ${getTrendColor()}`}>
              {getTrendIcon()}
              <span className="text-sm font-medium">
                {changePercentage > 0 ? "+" : ""}
                {changePercentage.toFixed(1)}%
              </span>
              <span className="text-xs text-muted-foreground ml-1">vs. période précédente</span>
            </div>
          )}
        </div>
        <div className="flex items-center justify-center w-12 h-12 bg-lime-500/10 rounded-lg">
          <Icon className="h-6 w-6 text-lime-500" />
        </div>
      </div>
    </div>
  )
}
