import type { LucideIcon } from "lucide-react"
import { ArrowUpRight, ArrowDownRight, Minus, Info } from "lucide-react"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"

interface MetricCardProps {
  label: string
  value: string
  change: { label: string; positive: boolean | null }
  icon: LucideIcon
  iconClass: string
  tooltip?: string
}

export function MetricCard({ label, value, change, icon: Icon, iconClass, tooltip }: MetricCardProps) {
  const tone = change.positive === null ? "neutral" : change.positive ? "positive" : "negative"
  const ChangeIcon = change.positive === null ? Minus : change.positive ? ArrowUpRight : ArrowDownRight

  return (
    <div className="admin-stat">
      <div className="admin-stat__top">
        <div className="admin-stat__label-row">
          <p className="admin-stat__label">{label}</p>
          {tooltip && (
            <Tooltip>
              <TooltipTrigger asChild>
                <span style={{ display: "inline-flex", color: "var(--admin-text-subtle)", cursor: "help" }}>
                  <Info size={12} />
                </span>
              </TooltipTrigger>
              <TooltipContent side="top">{tooltip}</TooltipContent>
            </Tooltip>
          )}
        </div>
        <div className={`admin-stat__icon ${iconClass}`}>
          <Icon size={18} />
        </div>
      </div>
      <p className="admin-stat__value">{value}</p>
      <span className={`admin-stat__change ${tone}`}>
        <ChangeIcon size={13} />
        {change.label}
      </span>
    </div>
  )
}
