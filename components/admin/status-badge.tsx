import { CheckCircle2, Clock, Loader2, XCircle, AlertTriangle, FileEdit, Ban, ShieldOff, Circle } from "lucide-react"

type StatusTone = "success" | "warning" | "danger" | "info" | "neutral"

const STATUS_MAP: Record<string, { label: string; tone: StatusTone; icon: typeof Circle }> = {
  active: { label: "Active", tone: "success", icon: CheckCircle2 },
  inactive: { label: "Inactive", tone: "neutral", icon: Circle },
  pending: { label: "Pending", tone: "warning", icon: Clock },
  processing: { label: "Processing", tone: "info", icon: Loader2 },
  completed: { label: "Completed", tone: "success", icon: CheckCircle2 },
  success: { label: "Success", tone: "success", icon: CheckCircle2 },
  failed: { label: "Failed", tone: "danger", icon: XCircle },
  error: { label: "Error", tone: "danger", icon: XCircle },
  cancelled: { label: "Cancelled", tone: "neutral", icon: Ban },
  canceled: { label: "Cancelled", tone: "neutral", icon: Ban },
  draft: { label: "Draft", tone: "neutral", icon: FileEdit },
  published: { label: "Published", tone: "success", icon: CheckCircle2 },
  expired: { label: "Expired", tone: "warning", icon: AlertTriangle },
  revoked: { label: "Revoked", tone: "danger", icon: ShieldOff },
  blocked: { label: "Blocked", tone: "danger", icon: ShieldOff },
}

export function StatusBadge({ status, label }: { status: string; label?: string }) {
  const key = status?.toLowerCase?.() ?? ""
  const config = STATUS_MAP[key] ?? { label: label ?? status ?? "Unknown", tone: "neutral" as StatusTone, icon: Circle }
  const Icon = config.icon
  const spinning = key === "processing"
  return (
    <span className={`admin-badge ${config.tone}`}>
      <Icon className={spinning ? "animate-spin" : ""} />
      {label ?? config.label}
    </span>
  )
}
