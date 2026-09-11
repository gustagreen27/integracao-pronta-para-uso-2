"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { AlertCircle, CheckCircle, Download, Info } from "lucide-react"

const mockLogs: Log[] = [
  {
    id: "1",
    level: "info",
    action: "User Login",
    user: "joao@example.com",
    message: "Usuário fez login com sucesso",
    timestamp: "2024-02-10 14:32:15",
  },
  {
    id: "2",
    level: "success",
    action: "Image Generated",
    user: "maria@example.com",
    message: "Imagem gerada com sucesso - Business Card",
    timestamp: "2024-02-10 14:28:42",
  },
  {
    id: "3",
    level: "error",
    action: "Generation Failed",
    user: "pedro@example.com",
    message: "Timeout ao gerar imagem - Template: Certificate",
    timestamp: "2024-02-10 14:15:08",
  },
  {
    id: "4",
    level: "info",
    action: "Credits Purchased",
    user: "ana@example.com",
    message: "100 créditos comprados - $10.00",
    timestamp: "2024-02-10 13:45:22",
  },
  {
    id: "5",
    level: "error",
    action: "Payment Failed",
    user: "carlos@example.com",
    message: "Falha ao processar pagamento - Cartão recusado",
    timestamp: "2024-02-10 13:32:01",
  },
]

interface Log {
  id: string
  level: "info" | "success" | "error" | "warning"
  action: string
  user: string
  message: string
  timestamp: string
}

export default function LogsPage() {
  const [logs, setLogs] = useState<Log[]>(mockLogs)
  const [filterLevel, setFilterLevel] = useState("all")

  const filteredLogs = logs.filter((log) => filterLevel === "all" || log.level === filterLevel)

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
      <div>
        <h1 className="text-3xl font-bold text-foreground">Logs do Sistema</h1>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-muted-foreground mt-1">Histórico de ações e erros da plataforma</p>
            <Button variant="outline" onClick={exportCsv}>
              <Download className="mr-2 h-4 w-4" /> Exportar CSV
            </Button>
          </div>
      </div>

      {/* Filtro */}
      <Card className="border-border bg-card">
        <CardContent className="p-6">
          <div className="flex items-center gap-3">
            <label className="text-sm font-medium text-foreground">Filtrar por:</label>
            <Select value={filterLevel} onValueChange={setFilterLevel}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos</SelectItem>
                <SelectItem value="info">Informação</SelectItem>
                <SelectItem value="success">Sucesso</SelectItem>
                <SelectItem value="warning">Aviso</SelectItem>
                <SelectItem value="error">Erro</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Logs */}
      <div className="space-y-3">
        {filteredLogs.map((log) => (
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
                        <span className="text-xs text-muted-foreground">{log.timestamp}</span>
                      </div>
                      <p className="text-sm text-foreground font-medium mb-1">{log.message}</p>
                      <p className="text-xs text-muted-foreground">Usuário: {log.user}</p>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
