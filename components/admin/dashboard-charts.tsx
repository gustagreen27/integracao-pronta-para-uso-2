"use client"

import { useState } from "react"
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"
import { BarChart3 } from "lucide-react"
import { EmptyState } from "@/components/admin/empty-state"

type ChartPoint = { date: string; users: number; orders: number; generations: number }

const SERIES = [
  { key: "users" as const, label: "Users", color: "#3b82f6" },
  { key: "orders" as const, label: "Orders", color: "#ff8200" },
  { key: "generations" as const, label: "Generations", color: "#22c55e" },
]

export function DashboardChart({ data }: { data: ChartPoint[] }) {
  const [active, setActive] = useState<Record<string, boolean>>({ users: true, orders: true, generations: true })
  const hasData = data.some((point) => point.users || point.orders || point.generations)

  return (
    <div className="admin-chart">
      <div className="admin-chart__header">
        <h3 className="admin-chart__title">Platform overview</h3>
        <div className="admin-chart__legend">
          {SERIES.map((series) => (
            <button
              key={series.key}
              type="button"
              className={`admin-chart__legend-item${active[series.key] ? "" : " inactive"}`}
              onClick={() => setActive((prev) => ({ ...prev, [series.key]: !prev[series.key] }))}
            >
              <span className="admin-chart__legend-dot" style={{ background: series.color }} />
              {series.label}
            </button>
          ))}
        </div>
      </div>

      {!hasData ? (
        <div style={{ height: "280px", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <EmptyState
            icon={<BarChart3 size={20} />}
            title="No activity in the last 7 days"
            description="Metrics will appear here once users, orders, or generations start coming in."
          />
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={280}>
          <AreaChart data={data} margin={{ left: -8, right: 8 }}>
            <defs>
              {SERIES.map((series) => (
                <linearGradient key={series.key} id={`color-${series.key}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={series.color} stopOpacity={0.3} />
                  <stop offset="95%" stopColor={series.color} stopOpacity={0} />
                </linearGradient>
              ))}
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--admin-border)" vertical={false} />
            <XAxis
              dataKey="date"
              stroke="var(--admin-text-muted)"
              tick={{ fill: "var(--admin-text-muted)", fontSize: 12 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              stroke="var(--admin-text-muted)"
              tick={{ fill: "var(--admin-text-muted)", fontSize: 12 }}
              axisLine={false}
              tickLine={false}
              width={36}
              allowDecimals={false}
            />
            <Tooltip
              contentStyle={{
                background: "var(--admin-surface)",
                border: "1px solid var(--admin-border)",
                borderRadius: "8px",
                color: "var(--admin-text)",
              }}
              labelStyle={{ color: "var(--admin-text)", fontWeight: 600 }}
              itemStyle={{ color: "var(--admin-text-muted)" }}
            />
            {SERIES.map(
              (series) =>
                active[series.key] && (
                  <Area
                    key={series.key}
                    type="monotone"
                    dataKey={series.key}
                    name={series.label}
                    stroke={series.color}
                    strokeWidth={2}
                    fill={`url(#color-${series.key})`}
                  />
                ),
            )}
          </AreaChart>
        </ResponsiveContainer>
      )}
    </div>
  )
}
