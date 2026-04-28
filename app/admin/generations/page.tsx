"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Eye, RotateCw, Download, Trash2, Search } from "lucide-react"
import { Input } from "@/components/ui/input"

// Mock data de gerações
const mockGenerations = [
  {
    id: "1",
    user: "João Silva",
    template: "Business Card",
    status: "completed",
    image: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='240'%3E%3Crect fill='%234F46E5' width='400' height='240'/%3E%3Ctext x='50%' y='50%' font-size='32' fill='white' text-anchor='middle' dy='.3em'%3EJoão Silva%3C/text%3E%3C/svg%3E",
    date: "2024-02-10",
    credits: 10,
  },
  {
    id: "2",
    user: "Maria Santos",
    template: "Social Media Banner",
    status: "completed",
    image: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='240'%3E%3Crect fill='%23EC4899' width='400' height='240'/%3E%3Ctext x='50%' y='50%' font-size='32' fill='white' text-anchor='middle' dy='.3em'%3ESocial Banner%3C/text%3E%3C/svg%3E",
    date: "2024-02-10",
    credits: 15,
  },
  {
    id: "3",
    user: "Pedro Costa",
    template: "Certificate",
    status: "failed",
    image: null,
    date: "2024-02-09",
    credits: 0,
    error: "Timeout na geração",
  },
  {
    id: "4",
    user: "Ana Oliveira",
    template: "Product Showcase",
    status: "completed",
    image: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='240'%3E%3Crect fill='%2310B981' width='400' height='240'/%3E%3Ctext x='50%' y='50%' font-size='32' fill='white' text-anchor='middle' dy='.3em'%3EProduct%3C/text%3E%3C/svg%3E",
    date: "2024-02-09",
    credits: 12,
  },
  {
    id: "5",
    user: "Carlos Silva",
    template: "Business Card",
    status: "processing",
    image: null,
    date: "2024-02-09",
    credits: 0,
  },
]

interface Generation {
  id: string
  user: string
  template: string
  status: "completed" | "failed" | "processing"
  image: string | null
  date: string
  credits: number
  error?: string
}

export default function GenerationsPage() {
  const [generations, setGenerations] = useState<Generation[]>(mockGenerations)
  const [viewingGeneration, setViewingGeneration] = useState<Generation | null>(null)
  const [searchTerm, setSearchTerm] = useState("")

  const filteredGenerations = generations.filter(
    (g) =>
      g.user.toLowerCase().includes(searchTerm.toLowerCase()) ||
      g.template.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const completed = generations.filter((g) => g.status === "completed").length
  const failed = generations.filter((g) => g.status === "failed").length
  const totalCredits = generations.reduce((sum, g) => sum + g.credits, 0)

  const handleReprocess = (id: string) => {
    setGenerations(
      generations.map((g) => (g.id === id ? { ...g, status: "processing" as const } : g)),
    )
  }

  const handleDelete = (id: string) => {
    if (!confirm("Deseja deletar esta geração?")) return
    setGenerations(generations.filter((g) => g.id !== id))
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground">Gerações</h1>
        <p className="text-muted-foreground mt-1">Histórico de imagens geradas pela plataforma</p>
      </div>

      {/* Estatísticas */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="border-border bg-card">
          <CardContent className="p-6">
            <p className="text-sm font-medium text-muted-foreground">Gerações Concluídas</p>
            <p className="text-3xl font-bold text-foreground mt-2">{completed}</p>
            <p className="text-xs text-green-600 dark:text-green-400 mt-2">{Math.round((completed / generations.length) * 100)}% de sucesso</p>
          </CardContent>
        </Card>

        <Card className="border-border bg-card">
          <CardContent className="p-6">
            <p className="text-sm font-medium text-muted-foreground">Gerações com Erro</p>
            <p className="text-3xl font-bold text-foreground mt-2">{failed}</p>
            <p className="text-xs text-red-600 dark:text-red-400 mt-2">{Math.round((failed / generations.length) * 100)}% de falha</p>
          </CardContent>
        </Card>

        <Card className="border-border bg-card">
          <CardContent className="p-6">
            <p className="text-sm font-medium text-muted-foreground">Créditos Consumidos</p>
            <p className="text-3xl font-bold text-foreground mt-2">{totalCredits}</p>
            <p className="text-xs text-blue-600 dark:text-blue-400 mt-2">Média: {(totalCredits / generations.length).toFixed(1)}/geração</p>
          </CardContent>
        </Card>
      </div>

      {/* Search e Filtro */}
      <Card className="border-border bg-card">
        <CardContent className="p-6">
          <div className="flex items-center gap-2">
            <Search className="h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar por usuário ou template..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex-1"
            />
          </div>
        </CardContent>
      </Card>

      {/* Tabela */}
      <Card className="border-border bg-card">
        <CardHeader>
          <CardTitle>Histórico Completo</CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left text-muted-foreground border-b border-border">
              <tr>
                <th className="py-3 px-6 font-medium">Usuário</th>
                <th className="py-3 px-6 font-medium">Template</th>
                <th className="py-3 px-6 font-medium">Status</th>
                <th className="py-3 px-6 font-medium">Créditos</th>
                <th className="py-3 px-6 font-medium">Data</th>
                <th className="py-3 px-6 font-medium text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredGenerations.map((generation) => (
                <tr key={generation.id} className="hover:bg-muted/50 transition-colors">
                  <td className="py-3 px-6 font-medium text-foreground">{generation.user}</td>
                  <td className="py-3 px-6 text-muted-foreground">{generation.template}</td>
                  <td className="py-3 px-6">
                    <span
                      className={`px-2 py-1 rounded text-xs font-semibold ${
                        generation.status === "completed"
                          ? "bg-green-500/20 text-green-700 dark:text-green-400"
                          : generation.status === "processing"
                            ? "bg-blue-500/20 text-blue-700 dark:text-blue-400"
                            : "bg-red-500/20 text-red-700 dark:text-red-400"
                      }`}
                    >
                      {generation.status === "completed"
                        ? "✓ Completo"
                        : generation.status === "processing"
                          ? "⏳ Processando"
                          : "✕ Erro"}
                    </span>
                  </td>
                  <td className="py-3 px-6">
                    {generation.credits > 0 ? (
                      <span className="bg-blue-500/20 text-blue-700 dark:text-blue-400 px-2 py-1 rounded text-xs font-semibold">
                        -{generation.credits}
                      </span>
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </td>
                  <td className="py-3 px-6 text-muted-foreground text-xs">{generation.date}</td>
                  <td className="py-3 px-6">
                    <div className="flex justify-end gap-1">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setViewingGeneration(generation)}
                        title="Visualizar"
                        className="text-muted-foreground hover:text-foreground"
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      {generation.status === "completed" && (
                        <Button
                          size="sm"
                          variant="ghost"
                          title="Download"
                          className="text-muted-foreground hover:text-foreground"
                        >
                          <Download className="h-4 w-4" />
                        </Button>
                      )}
                      {generation.status === "failed" && (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleReprocess(generation.id)}
                          title="Reprocessar"
                          className="text-muted-foreground hover:text-foreground"
                        >
                          <RotateCw className="h-4 w-4" />
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleDelete(generation.id)}
                        title="Deletar"
                        className="text-red-600 hover:text-red-700 dark:text-red-400"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>

      {/* Modal de Visualização */}
      <Dialog open={!!viewingGeneration} onOpenChange={(open) => !open && setViewingGeneration(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Geração: {viewingGeneration?.user}</DialogTitle>
          </DialogHeader>
          {viewingGeneration && (
            <div className="space-y-4">
              {viewingGeneration.image ? (
                <div className="bg-muted rounded-lg p-4 flex items-center justify-center min-h-64">
                  <img src={viewingGeneration.image} alt="Generated" className="max-w-full max-h-96 rounded" />
                </div>
              ) : viewingGeneration.status === "failed" ? (
                <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-6 text-center">
                  <p className="text-red-700 dark:text-red-400">
                    {viewingGeneration.error || "Erro ao gerar imagem"}
                  </p>
                </div>
              ) : (
                <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-6 text-center">
                  <p className="text-blue-700 dark:text-blue-400">Geração em processamento...</p>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Usuário</p>
                  <p className="text-lg font-semibold text-foreground">{viewingGeneration.user}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Template</p>
                  <p className="text-lg font-semibold text-foreground">{viewingGeneration.template}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Data</p>
                  <p className="text-lg font-semibold text-foreground">{viewingGeneration.date}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Créditos Usado</p>
                  <p className="text-lg font-semibold text-foreground">{viewingGeneration.credits}</p>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
