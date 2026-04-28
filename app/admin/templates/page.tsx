"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Plus, Edit2, Trash2, Eye } from "lucide-react"
import Image from "next/image"

// Mock templates
const mockTemplates = [
  {
    id: "1",
    name: "Business Card",
    category: "Business",
    thumbnail: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='120'%3E%3Crect fill='%234F46E5' width='200' height='120'/%3E%3Ctext x='50%' y='50%' font-size='20' fill='white' text-anchor='middle' dy='.3em'%3EBusiness Card%3C/text%3E%3C/svg%3E",
    width: 1000,
    height: 600,
    variables: ["name", "title", "email", "phone"],
    usedCount: 245,
  },
  {
    id: "2",
    name: "Social Media Banner",
    category: "Social",
    thumbnail: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='120'%3E%3Crect fill='%23EC4899' width='200' height='120'/%3E%3Ctext x='50%' y='50%' font-size='20' fill='white' text-anchor='middle' dy='.3em'%3ESocial Banner%3C/text%3E%3C/svg%3E",
    width: 1200,
    height: 630,
    variables: ["title", "description", "cta_text"],
    usedCount: 512,
  },
  {
    id: "3",
    name: "Product Showcase",
    category: "E-commerce",
    thumbnail: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='120'%3E%3Crect fill='%2310B981' width='200' height='120'/%3E%3Ctext x='50%' y='50%' font-size='20' fill='white' text-anchor='middle' dy='.3em'%3EProduct%3C/text%3E%3C/svg%3E",
    width: 1000,
    height: 800,
    variables: ["product_name", "price", "image"],
    usedCount: 389,
  },
  {
    id: "4",
    name: "Certificate",
    category: "Certificados",
    thumbnail: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='120'%3E%3Crect fill='%23F59E0B' width='200' height='120'/%3E%3Ctext x='50%' y='50%' font-size='20' fill='white' text-anchor='middle' dy='.3em'%3ECertificate%3C/text%3E%3C/svg%3E",
    width: 1200,
    height: 900,
    variables: ["recipient_name", "course", "date"],
    usedCount: 156,
  },
]

interface Template {
  id: string
  name: string
  category: string
  thumbnail: string
  width: number
  height: number
  variables: string[]
  usedCount: number
}

export default function TemplatesPage() {
  const [templates, setTemplates] = useState<Template[]>(mockTemplates)
  const [viewingTemplate, setViewingTemplate] = useState<Template | null>(null)
  const [editingTemplate, setEditingTemplate] = useState<Template | null>(null)

  const handleDelete = (id: string) => {
    if (!confirm("Deseja deletar este template?")) return
    setTemplates(templates.filter((t) => t.id !== id))
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Templates</h1>
          <p className="text-muted-foreground mt-1">Gerenciar e criar novos templates para geração de imagens</p>
        </div>
        <Button className="bg-accent hover:bg-accent/90 text-accent-foreground">
          <Plus className="h-4 w-4 mr-2" />
          Novo Template
        </Button>
      </div>

      {/* Grid de Templates */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {templates.map((template) => (
          <Card key={template.id} className="border-border bg-card overflow-hidden hover:shadow-lg transition-shadow">
            <div className="relative h-40 bg-muted overflow-hidden">
              <img
                src={template.thumbnail}
                alt={template.name}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-black/20 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => setViewingTemplate(template)}
                  className="text-xs"
                >
                  <Eye className="h-4 w-4 mr-1" />
                  Visualizar
                </Button>
              </div>
            </div>

            <CardContent className="p-4">
              <div className="space-y-3">
                <div>
                  <h3 className="font-semibold text-foreground">{template.name}</h3>
                  <p className="text-xs text-muted-foreground">{template.category}</p>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="bg-muted p-2 rounded">
                    <p className="text-muted-foreground">Dimensões</p>
                    <p className="font-semibold text-foreground">
                      {template.width}x{template.height}
                    </p>
                  </div>
                  <div className="bg-muted p-2 rounded">
                    <p className="text-muted-foreground">Usado</p>
                    <p className="font-semibold text-foreground">{template.usedCount}x</p>
                  </div>
                </div>

                <div className="space-y-1">
                  <p className="text-xs font-medium text-muted-foreground">Variáveis:</p>
                  <div className="flex flex-wrap gap-1">
                    {template.variables.map((v) => (
                      <span key={v} className="bg-accent/20 text-accent-foreground px-2 py-0.5 rounded text-xs">
                        {"{"}
                        {v}
                        {"}"}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex gap-2 pt-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setEditingTemplate(template)}
                    className="flex-1 text-xs"
                  >
                    <Edit2 className="h-3 w-3 mr-1" />
                    Editar
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleDelete(template.id)}
                    className="flex-1 text-xs text-red-600 hover:text-red-700"
                  >
                    <Trash2 className="h-3 w-3 mr-1" />
                    Deletar
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Modal Visualizar */}
      <Dialog open={!!viewingTemplate} onOpenChange={(open) => !open && setViewingTemplate(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{viewingTemplate?.name}</DialogTitle>
          </DialogHeader>
          {viewingTemplate && (
            <div className="space-y-4">
              <div className="bg-muted rounded-lg p-4 flex items-center justify-center min-h-64">
                <img
                  src={viewingTemplate.thumbnail}
                  alt={viewingTemplate.name}
                  className="max-w-full max-h-96"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Categoria</p>
                  <p className="text-lg font-semibold text-foreground">{viewingTemplate.category}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Uso</p>
                  <p className="text-lg font-semibold text-foreground">{viewingTemplate.usedCount} gerações</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Dimensões</p>
                  <p className="text-lg font-semibold text-foreground">
                    {viewingTemplate.width}x{viewingTemplate.height}px
                  </p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Variáveis</p>
                  <p className="text-lg font-semibold text-foreground">{viewingTemplate.variables.length}</p>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Modal Editar - Placeholder para Editor */}
      <Dialog open={!!editingTemplate} onOpenChange={(open) => !open && setEditingTemplate(null)}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>Editor de Template: {editingTemplate?.name}</DialogTitle>
          </DialogHeader>
          <div className="bg-muted p-8 rounded-lg text-center min-h-96 flex items-center justify-center">
            <div className="text-muted-foreground">
              <p className="text-lg font-semibold mb-2">Editor Avançado de Templates</p>
              <p className="text-sm">Canvas, drag-drop, camadas e preview em tempo real</p>
              <p className="text-xs mt-4">(Será implementado com editor visual completo)</p>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
