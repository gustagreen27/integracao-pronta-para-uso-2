"use client"

import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"

const chartData = [
  { date: "Mon", users: 120, orders: 45, generations: 165 },
  { date: "Tue", users: 132, orders: 52, generations: 178 },
  { date: "Wed", users: 101, orders: 38, generations: 155 },
  { date: "Thu", users: 144, orders: 61, generations: 189 },
  { date: "Fri", users: 166, orders: 73, generations: 202 },
  { date: "Sat", users: 145, orders: 55, generations: 188 },
  { date: "Sun", users: 194, orders: 82, generations: 221 },
]

const recentActivities = [
  { id: 1, user: "john@example.com", action: "Generated document", detail: "US Passport", time: "2 min ago", status: "success" },
  { id: 2, user: "sarah@example.com", action: "Purchased credits", detail: "500 credits", time: "5 min ago", status: "success" },
  { id: 3, user: "mike@example.com", action: "Generated document", detail: "Driver License", time: "12 min ago", status: "success" },
  { id: 4, user: "emma@example.com", action: "New registration", detail: "Email verified", time: "1 hour ago", status: "success" },
  { id: 5, user: "alex@example.com", action: "Generation failed", detail: "Timeout error", time: "2 hours ago", status: "error" },
]

export function DashboardChart() {
  return (
    <div className="admin-chart" style={{ marginBottom: "24px" }}>
      <div className="admin-chart__header">
        <h3 className="admin-chart__title">Platform Overview</h3>
        <div className="admin-chart__legend">
          <div className="admin-chart__legend-item">
            <span className="admin-chart__legend-dot" style={{ background: "#3b82f6" }} />
            Users
          </div>
          <div className="admin-chart__legend-item">
            <span className="admin-chart__legend-dot" style={{ background: "#ff8200" }} />
            Orders
          </div>
          <div className="admin-chart__legend-item">
            <span className="admin-chart__legend-dot" style={{ background: "#22c55e" }} />
            Generations
          </div>
        </div>
      </div>
      <ResponsiveContainer width="100%" height={300}>
        <AreaChart data={chartData}>
          <defs>
            <linearGradient id="colorUsers" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="colorOrders" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#ff8200" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#ff8200" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="colorGenerations" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--admin-border)" vertical={false} />
          <XAxis dataKey="date" stroke="var(--admin-text-muted)" tick={{ fill: "var(--admin-text-muted)", fontSize: 12 }} axisLine={false} tickLine={false} />
          <YAxis stroke="var(--admin-text-muted)" tick={{ fill: "var(--admin-text-muted)", fontSize: 12 }} axisLine={false} tickLine={false} />
          <Tooltip
            contentStyle={{ background: "var(--admin-surface)", border: "1px solid var(--admin-border)", borderRadius: "8px", color: "var(--admin-text)" }}
            labelStyle={{ color: "var(--admin-text)", fontWeight: 600 }}
            itemStyle={{ color: "var(--admin-text-muted)" }}
          />
          <Area type="monotone" dataKey="users" stroke="#3b82f6" strokeWidth={2} fill="url(#colorUsers)" />
          <Area type="monotone" dataKey="orders" stroke="#ff8200" strokeWidth={2} fill="url(#colorOrders)" />
          <Area type="monotone" dataKey="generations" stroke="#22c55e" strokeWidth={2} fill="url(#colorGenerations)" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}

export function RecentActivities() {
  return (
    <div className="admin-card">
      <div className="admin-card__header">
        <h3 className="admin-card__title">Recent Activities</h3>
        <button className="admin-btn secondary small">View All</button>
      </div>
      <div className="admin-card__body" style={{ padding: 0 }}>
        <table className="admin-table">
          <thead>
            <tr>
              <th>User</th>
              <th>Action</th>
              <th>Details</th>
              <th>Time</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {recentActivities.map((activity) => (
              <tr key={activity.id}>
                <td style={{ fontWeight: 500 }}>{activity.user}</td>
                <td>{activity.action}</td>
                <td style={{ color: "var(--admin-text-muted)" }}>{activity.detail}</td>
                <td style={{ color: "var(--admin-text-muted)" }}>{activity.time}</td>
                <td>
                  <span className={`admin-badge ${activity.status === "success" ? "success" : "danger"}`}>
                    {activity.status === "success" ? "Success" : "Failed"}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
