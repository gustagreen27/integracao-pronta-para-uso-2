"use client"

import { useMemo, useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { AlertCircle, AlertTriangle, CheckCircle, Download, Info, Search } from "lucide-react"
import { EmptyState } from "@/components/admin/empty-state"

export type ActivityLog = {
  id: string
  level: "info" | "success" | "warning" | "error"
  action: string
  user: string
  message: string
  timestamp: string
}

const ACTIONS = ["Geração de imagem", "Pedido", "Depósito de créditos", "Ajuste de créditos"]

export function LogsManager({ logs }: { logs: ActivityLog[] }) {
  const [filterLevel, setFilterLevel] = useState("all")
  const [filterAction, setFilterAction] = useState("all")
  const [search, setSearch] = useState("")

  const filteredLogs = useMemo(() => {
    const query = search.trim().toLowerCase()
    return logs.filter((log) => {
      if (filterLevel !== "all" && log.level !== filterLevel) return false
      if (filterAction !== "all" && log.action !== filterAction) return false
      if (query && !`${log.message} ${log.user} ${log.action}`.toLowerCase().includes(query)) return false
      return true
    })
  }, [logs, filterLevel, filterAction, search])

  const exportCsv = () => {
    const escape = (value: unknown) => `"${String(value ?? "").replaceAll('"', '""')}"`
    const rows = [
      ["id", "nível", "ação", "usuário", "mensagem", "data"],
      ...filteredLogs.map((log) => [log.id, log.level, log.action, log.user, log.message, log.timestamp]),
    ]
    const csv = rows.map((row) => row.map(escape).join(",")).join("\n")
    const url = URL.createObjectURL(new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" }))
    const link = document.createElement("a")
    link.href = url
    link.download = "logs.csv"
    link.click()
    URL.revokeObjectURL(url)
  }

  const getLevelIcon = (level: string) => {
    switch (level) {
      case "success":
        return <CheckCircle className="h-5 w-5 text-green-600" />
      case "error":
        return <AlertCircle className="h-5 w-5 text-red-600" />
      case "warning":
        return <AlertTriangle className="h-5 w-5 text-yellow-600" />
      default:
        return <Info className="h-5 w-5 text-blue-600" />
    }
  }

  const getLevelColor = (level: string) => {
    switch (level) {
      case "success":
        return "bg-green-500/20 text-green-700 dark:text-green-400"
      case "error":
        return "bg-red-500/20 text-red-700 dark:text-red-400"
      case "warning":
        return "bg-yellow-500/20 text-yellow-700 dark:text-yellow-400"
      default:
        return "bg-blue-500/20 text-blue-700 dark:text-blue-400"
    }
  }

  return (
    <div className="space-y-6">
      <Card className="border-border bg-card">
        <CardContent className="p-6">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar por usuário ou mensagem..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
            <Select value={filterAction} onValueChange={setFilterAction}>
              <SelectTrigger className="w-56">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas as ações</SelectItem>
                {ACTIONS.map((action) => (
                  <SelectItem key={action} value={action}>
                    {action}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={filterLevel} onValueChange={setFilterLevel}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos os níveis</SelectItem>
                <SelectItem value="info">Informação</SelectItem>
                <SelectItem value="success">Sucesso</SelectItem>
                <SelectItem value="warning">Aviso</SelectItem>
                <SelectItem value="error">Erro</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" onClick={exportCsv}>
              <Download className="mr-2 h-4 w-4" /> Exportar CSV
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-3">
        {filteredLogs.length === 0 ? (
          <Card className="border-border bg-card">
            <CardContent className="p-6">
              <EmptyState
                title="Nenhum evento encontrado"
                description="Ainda não há eventos registrados para os filtros selecionados."
              />
            </CardContent>
          </Card>
        ) : (
          filteredLogs.map((log) => (
            <Card key={log.id} className="border-border bg-card hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                <div className="flex gap-4">
                  <div className="mt-1">{getLevelIcon(log.level)}</div>
                  <div className="flex-1">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className={`px-2 py-0.5 rounded text-xs font-semibold ${getLevelColor(log.level)}`}>
                            {log.action}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {new Date(log.timestamp).toLocaleString("pt-BR")}
                          </span>
                        </div>
                        <p className="text-sm text-foreground font-medium mb-1">{log.message}</p>
                        <p className="text-xs text-muted-foreground">Usuário: {log.user}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}
