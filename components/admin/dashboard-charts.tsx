"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"

const chartData = [
  { date: "1 Jan", usuarios: 120, creditos: 240, geracoes: 65 },
  { date: "2 Jan", usuarios: 132, creditos: 221, geracoes: 78 },
  { date: "3 Jan", usuarios: 101, creditos: 229, geracoes: 55 },
  { date: "4 Jan", usuarios: 144, creditos: 200, geracoes: 89 },
  { date: "5 Jan", usuarios: 166, creditos: 249, geracoes: 102 },
  { date: "6 Jan", usuarios: 145, creditos: 263, geracoes: 88 },
  { date: "7 Jan", usuarios: 194, creditos: 301, geracoes: 121 },
]

const recentActivities = [
  { id: 1, user: "User 1", action: "Usou creditos", detail: "10 geracoes", time: "2 minutos", status: "success" },
  { id: 2, user: "User 2", action: "Comprou creditos", detail: "$10", time: "5 minutos", status: "success" },
  { id: 3, user: "User 3", action: "Gerou imagem", detail: "Template: Business Card", time: "12 minutos", status: "success" },
  { id: 4, user: "User 4", action: "Criou template", detail: "Social Media Banner", time: "1 hora", status: "success" },
  { id: 5, user: "User 5", action: "Erro na geracao", detail: "Timeout", time: "2 horas", status: "error" },
]

export function DashboardChart() {
  return (
    <Card className="border-border bg-card">
      <CardHeader>
        <CardTitle>Uso da Plataforma</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
            <XAxis dataKey="date" stroke="var(--muted-foreground)" />
            <YAxis stroke="var(--muted-foreground)" />
            <Tooltip
              contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: "8px" }}
              labelStyle={{ color: "var(--foreground)" }}
            />
            <Line type="monotone" dataKey="usuarios" stroke="#3b82f6" strokeWidth={2} dot={false} name="Usuarios" />
            <Line type="monotone" dataKey="creditos" stroke="#f59e0b" strokeWidth={2} dot={false} name="Creditos" />
            <Line type="monotone" dataKey="geracoes" stroke="#a855f7" strokeWidth={2} dot={false} name="Geracoes" />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}

export function RecentActivities() {
  return (
    <Card className="border-border bg-card">
      <CardHeader>
        <CardTitle>Atividades Recentes</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {recentActivities.map((activity) => (
            <div key={activity.id} className="flex items-start justify-between p-3 rounded-lg hover:bg-muted/50 transition-colors">
              <div className="flex-1">
                <p className="font-medium text-foreground">{activity.user}</p>
                <p className="text-sm text-muted-foreground">
                  {activity.action} - {activity.detail}
                </p>
              </div>
              <div className="text-right">
                <div
                  className={`inline-block px-2 py-1 rounded text-xs font-medium ${
                    activity.status === "success"
                      ? "bg-green-500/20 text-green-700 dark:text-green-400"
                      : "bg-red-500/20 text-red-700 dark:text-red-400"
                  }`}
                >
                  {activity.status === "success" ? "Sucesso" : "Erro"}
                </div>
                <p className="text-xs text-muted-foreground mt-1">{activity.time}</p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
