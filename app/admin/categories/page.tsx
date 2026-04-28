"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { GripVertical, Plus, Trash2 } from "lucide-react"

const mockCategories = [
  { id: "1", name: "Documentos", icon: "📄", order: 1, count: 24 },
  { id: "2", name: "Social Media", icon: "📱", order: 2, count: 18 },
  { id: "3", name: "Business", icon: "💼", order: 3, count: 32 },
  { id: "4", name: "Certificados", icon: "🎓", order: 4, count: 12 },
  { id: "5", name: "E-commerce", icon: "🛍️", order: 5, count: 45 },
]

export default function CategoriesPage() {
  const [categories, setCategories] = useState(mockCategories)
  const [newCategory, setNewCategory] = useState("")

  const handleAddCategory = () => {
    if (!newCategory.trim()) return
    setCategories([
      ...categories,
      {
        id: Math.random().toString(),
        name: newCategory,
        icon: "📁",
        order: categories.length + 1,
        count: 0,
      },
    ])
    setNewCategory("")
  }

  const handleDelete = (id: string) => {
    setCategories(categories.filter((c) => c.id !== id))
  }

  const moveUp = (index: number) => {
    if (index === 0) return
    const newCategories = [...categories]
    ;[newCategories[index], newCategories[index - 1]] = [newCategories[index - 1], newCategories[index]]
    setCategories(newCategories)
  }

  const moveDown = (index: number) => {
    if (index === categories.length - 1) return
    const newCategories = [...categories]
    ;[newCategories[index], newCategories[index + 1]] = [newCategories[index + 1], newCategories[index]]
    setCategories(newCategories)
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Categorias</h1>
        <p className="text-muted-foreground mt-1">Organizar e ordenar categorias de templates</p>
      </div>

      {/* Adicionar categoria */}
      <Card className="border-border bg-card">
        <CardContent className="p-6">
          <div className="flex gap-2">
            <Input
              placeholder="Nome da nova categoria..."
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && handleAddCategory()}
            />
            <Button className="bg-accent hover:bg-accent/90" onClick={handleAddCategory}>
              <Plus className="h-4 w-4 mr-2" />
              Adicionar
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Lista de categorias */}
      <Card className="border-border bg-card">
        <CardHeader>
          <CardTitle>Categorias ({categories.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {categories.map((category, index) => (
              <div key={category.id} className="flex items-center justify-between p-4 bg-muted/50 rounded-lg hover:bg-muted transition-colors">
                <div className="flex items-center gap-3 flex-1">
                  <GripVertical className="h-5 w-5 text-muted-foreground cursor-move" />
                  <span className="text-2xl">{category.icon}</span>
                  <div>
                    <p className="font-semibold text-foreground">{category.name}</p>
                    <p className="text-xs text-muted-foreground">{category.count} templates</p>
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => moveUp(index)}
                    disabled={index === 0}
                  >
                    ↑
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => moveDown(index)}
                    disabled={index === categories.length - 1}
                  >
                    ↓
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleDelete(category.id)}
                    className="text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
