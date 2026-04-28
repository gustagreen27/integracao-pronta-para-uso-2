"use client"

import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Users, Zap, ImageIcon, TrendingUp } from "lucide-react"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"

// Mock data para gráfico
const chartData = [
  { date: "1 Jan", usuarios: 120, creditos: 240, geracoes: 65 },
  { date: "2 Jan", usuarios: 132, creditos: 221, geracoes: 78 },
  { date: "3 Jan", usuarios: 101, creditos: 229, geracoes: 55 },
  { date: "4 Jan", usuarios: 144, creditos: 200, geracoes: 89 },
  { date: "5 Jan", usuarios: 166, creditos: 249, geracoes: 102 },
  { date: "6 Jan", usuarios: 145, creditos: 263, geracoes: 88 },
  { date: "7 Jan", usuarios: 194, creditos: 301, geracoes: 121 },
]

// Mock de atividades recentes
const recentActivities = [
  { id: 1, user: "João Silva", action: "Usou créditos", detail: "10 gerações", time: "2 minutos atrás", status: "success" },
  { id: 2, user: "Maria Santos", action: "Comprou créditos", detail: "$10", time: "5 minutos atrás", status: "success" },
  { id: 3, user: "Pedro Costa", action: "Gerou imagem", detail: "Template: Business Card", time: "12 minutos atrás", status: "success" },
  { id: 4, user: "Ana Oliveira", action: "Criou template", detail: "Social Media Banner", time: "1 hora atrás", status: "success" },
  { id: 5, user: "Carlos Silva", action: "Erro na geração", detail: "Timeout", time: "2 horas atrás", status: "error" },
]

export default async function AdminDashboard() {
  const supabase = await createClient()

  // Buscar stats do banco
  const [usersRes, ordersRes, templatesRes] = await Promise.all([
    supabase.from("profiles").select("id", { count: "exact", head: true }),
    supabase.from("orders").select("id", { count: "exact", head: true }),
    supabase.from("menu_items").select("id", { count: "exact", head: true }),
  ])

  const stats = [
    { label: "Total Usuários", value: usersRes.count ?? 0, icon: Users, color: "from-blue-500 to-blue-600" },
    { label: "Créditos Consumidos", value: "2,450", icon: Zap, color: "from-yellow-500 to-yellow-600" },
    { label: "Gerações Hoje", value: "487", icon: ImageIcon, color: "from-purple-500 to-purple-600" },
    { label: "Receita Total", value: "$12,450", icon: TrendingUp, color: "from-green-500 to-green-600" },
  ]

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
        <p className="text-muted-foreground mt-1">Visão geral da plataforma de geração de imagens</p>
      </div>

      {/* Métricas */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => {
          const Icon = stat.icon
          return (
            <Card key={stat.label} className="border-border bg-card">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">{stat.label}</p>
                    <p className="text-3xl font-bold text-foreground mt-2">{stat.value}</p>
                    <p className="text-xs text-green-600 dark:text-green-400 mt-2">+12% vs semana passada</p>
                  </div>
                  <div className={`h-12 w-12 rounded-lg bg-gradient-to-br ${stat.color} flex items-center justify-center text-white`}>
                    <Icon className="h-6 w-6" />
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Gráfico de Uso */}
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
              <Line type="monotone" dataKey="usuarios" stroke="#3b82f6" strokeWidth={2} dot={false} name="Usuários" />
              <Line type="monotone" dataKey="creditos" stroke="#f59e0b" strokeWidth={2} dot={false} name="Créditos" />
              <Line type="monotone" dataKey="geracoes" stroke="#a855f7" strokeWidth={2} dot={false} name="Gerações" />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Atividades Recentes */}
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
                    {activity.action} • {activity.detail}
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
                    {activity.status === "success" ? "✓ Sucesso" : "✕ Erro"}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">{activity.time}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
