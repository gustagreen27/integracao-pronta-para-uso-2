"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Type, Image as ImageIcon, Square, Copy, Trash2, Save, Eye } from "lucide-react"

interface CanvasElement {
  id: string
  type: "text" | "image" | "shape"
  x: number
  y: number
  width: number
  height: number
  content: string
  fontSize?: number
  color?: string
  fontWeight?: "normal" | "bold"
  selected?: boolean
}

export default function TemplateEditorPage() {
  const [elements, setElements] = useState<CanvasElement[]>([
    {
      id: "1",
      type: "text",
      x: 100,
      y: 50,
      width: 300,
      height: 60,
      content: "Título do Template",
      fontSize: 32,
      color: "#000",
      fontWeight: "bold",
    },
  ])

  const [selectedElementId, setSelectedElementId] = useState<string | null>("1")
  const [previewMode, setPreviewMode] = useState(false)

  const selectedElement = elements.find((e) => e.id === selectedElementId)

  const addElement = (type: "text" | "image" | "shape") => {
    const newElement: CanvasElement = {
      id: Math.random().toString(),
      type,
      x: 50,
      y: 50 + elements.length * 80,
      width: 200,
      height: 60,
      content: type === "text" ? "Novo texto" : type === "image" ? "Imagem" : "",
      fontSize: 16,
      color: "#000",
      fontWeight: "normal",
    }
    setElements([...elements, newElement])
    setSelectedElementId(newElement.id)
  }

  const updateElement = (id: string, updates: Partial<CanvasElement>) => {
    setElements(elements.map((e) => (e.id === id ? { ...e, ...updates } : e)))
  }

  const deleteElement = (id: string) => {
    setElements(elements.filter((e) => e.id !== id))
    setSelectedElementId(null)
  }

  const duplicateElement = (id: string) => {
    const element = elements.find((e) => e.id === id)
    if (!element) return
    const newElement = {
      ...element,
      id: Math.random().toString(),
      x: element.x + 20,
      y: element.y + 20,
    }
    setElements([...elements, newElement])
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Editor de Templates</h1>
          <p className="text-muted-foreground mt-1">Crie templates com drag-drop e variáveis dinâmicas</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setPreviewMode(!previewMode)}>
            <Eye className="h-4 w-4 mr-2" />
            {previewMode ? "Editar" : "Visualizar"}
          </Button>
          <Button className="bg-accent hover:bg-accent/90">
            <Save className="h-4 w-4 mr-2" />
            Salvar
          </Button>
        </div>
      </div>

      {previewMode ? (
        /* Modo Preview */
        <Card className="border-border bg-card">
          <CardContent className="p-8">
            <div className="relative mx-auto" style={{ width: "1000px", height: "600px", background: "#f5f5f5", border: "1px solid #e0e0e0", borderRadius: "8px" }}>
              {elements.map((element) => (
                <div
                  key={element.id}
                  style={{
                    position: "absolute",
                    left: `${element.x}px`,
                    top: `${element.y}px`,
                    width: `${element.width}px`,
                    height: `${element.height}px`,
                  }}
                >
                  {element.type === "text" && (
                    <div
                      style={{
                        fontSize: `${element.fontSize}px`,
                        color: element.color,
                        fontWeight: element.fontWeight,
                      }}
                    >
                      {element.content}
                    </div>
                  )}
                  {element.type === "image" && (
                    <div className="w-full h-full bg-gray-300 flex items-center justify-center text-gray-600">
                      Imagem
                    </div>
                  )}
                  {element.type === "shape" && (
                    <div className="w-full h-full bg-blue-300 rounded" />
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      ) : (
        /* Modo Edição */
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Canvas */}
          <div className="lg:col-span-3 space-y-4">
            <Card className="border-border bg-card">
              <CardHeader>
                <CardTitle>Canvas</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="relative mx-auto overflow-auto" style={{ width: "100%", maxWidth: "1000px", height: "600px", background: "#f5f5f5", border: "2px solid #e0e0e0", borderRadius: "8px" }}>
                  {elements.map((element) => (
                    <div
                      key={element.id}
                      onClick={() => setSelectedElementId(element.id)}
                      style={{
                        position: "absolute",
                        left: `${element.x}px`,
                        top: `${element.y}px`,
                        width: `${element.width}px`,
                        height: `${element.height}px`,
                        border: selectedElementId === element.id ? "2px solid #4F46E5" : "2px solid transparent",
                        cursor: "move",
                        padding: "8px",
                        boxSizing: "border-box",
                      }}
                      draggable
                      onDragEnd={(e) => {
                        updateElement(element.id, {
                          x: e.clientX - 100,
                          y: e.clientY - 150,
                        })
                      }}
                      className="transition-all"
                    >
                      {element.type === "text" && (
                        <div
                          style={{
                            fontSize: `${element.fontSize}px`,
                            color: element.color,
                            fontWeight: element.fontWeight,
                            wordWrap: "break-word",
                          }}
                        >
                          {element.content}
                        </div>
                      )}
                      {element.type === "image" && (
                        <div className="w-full h-full bg-gray-300 flex items-center justify-center text-gray-600 text-sm">
                          📷 Imagem
                        </div>
                      )}
                      {element.type === "shape" && (
                        <div className="w-full h-full bg-blue-300 rounded" />
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Camadas */}
            <Card className="border-border bg-card">
              <CardHeader>
                <CardTitle>Camadas</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {elements.map((element) => (
                    <div
                      key={element.id}
                      onClick={() => setSelectedElementId(element.id)}
                      className={`p-3 rounded border cursor-pointer transition-colors ${
                        selectedElementId === element.id
                          ? "border-accent bg-accent/10"
                          : "border-border hover:bg-muted"
                      }`}
                    >
                      <p className="font-medium text-sm text-foreground">
                        {element.type === "text" && "📝"}
                        {element.type === "image" && "🖼️"}
                        {element.type === "shape" && "■"}
                        {" "}{element.content || `${element.type.charAt(0).toUpperCase() + element.type.slice(1)}`}
                      </p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Painel de Propriedades */}
          <div className="space-y-4">
            {/* Adicionar elementos */}
            <Card className="border-border bg-card">
              <CardHeader>
                <CardTitle className="text-base">Elementos</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button
                  variant="outline"
                  className="w-full justify-start"
                  onClick={() => addElement("text")}
                >
                  <Type className="h-4 w-4 mr-2" />
                  Texto
                </Button>
                <Button
                  variant="outline"
                  className="w-full justify-start"
                  onClick={() => addElement("image")}
                >
                  <ImageIcon className="h-4 w-4 mr-2" />
                  Imagem
                </Button>
                <Button
                  variant="outline"
                  className="w-full justify-start"
                  onClick={() => addElement("shape")}
                >
                  <Square className="h-4 w-4 mr-2" />
                  Forma
                </Button>
              </CardContent>
            </Card>

            {/* Propriedades do elemento */}
            {selectedElement && (
              <>
                <Card className="border-border bg-card">
                  <CardHeader>
                    <CardTitle className="text-base">Propriedades</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {selectedElement.type === "text" && (
                      <>
                        <div>
                          <label className="text-xs font-medium text-muted-foreground">Texto</label>
                          <Input
                            value={selectedElement.content}
                            onChange={(e) => updateElement(selectedElement.id, { content: e.target.value })}
                            className="mt-1"
                          />
                        </div>
                        <div>
                          <label className="text-xs font-medium text-muted-foreground">Tamanho</label>
                          <Input
                            type="number"
                            value={selectedElement.fontSize}
                            onChange={(e) => updateElement(selectedElement.id, { fontSize: parseInt(e.target.value) })}
                            className="mt-1"
                          />
                        </div>
                        <div>
                          <label className="text-xs font-medium text-muted-foreground">Cor</label>
                          <input
                            type="color"
                            value={selectedElement.color || "#000"}
                            onChange={(e) => updateElement(selectedElement.id, { color: e.target.value })}
                            className="w-full mt-1 cursor-pointer h-9 rounded border border-border"
                          />
                        </div>
                      </>
                    )}

                    <div>
                      <label className="text-xs font-medium text-muted-foreground">Largura</label>
                      <Input
                        type="number"
                        value={selectedElement.width}
                        onChange={(e) => updateElement(selectedElement.id, { width: parseInt(e.target.value) })}
                        className="mt-1"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-medium text-muted-foreground">Altura</label>
                      <Input
                        type="number"
                        value={selectedElement.height}
                        onChange={(e) => updateElement(selectedElement.id, { height: parseInt(e.target.value) })}
                        className="mt-1"
                      />
                    </div>
                  </CardContent>
                </Card>

                {/* Ações */}
                <Card className="border-border bg-card">
                  <CardContent className="p-4 space-y-2">
                    <Button
                      variant="outline"
                      className="w-full justify-start"
                      onClick={() => duplicateElement(selectedElement.id)}
                    >
                      <Copy className="h-4 w-4 mr-2" />
                      Duplicar
                    </Button>
                    <Button
                      variant="outline"
                      className="w-full justify-start text-red-600 hover:text-red-700"
                      onClick={() => deleteElement(selectedElement.id)}
                    >
                      <Trash2 className="h-4 w-4 mr-2" />
                      Deletar
                    </Button>
                  </CardContent>
                </Card>
              </>
            )}

            {/* Variáveis */}
            <Card className="border-border bg-card">
              <CardHeader>
                <CardTitle className="text-base">Variáveis</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-xs">
                <div className="bg-muted p-2 rounded font-mono">{"{name}"}</div>
                <div className="bg-muted p-2 rounded font-mono">{"{date}"}</div>
                <div className="bg-muted p-2 rounded font-mono">{"{photo}"}</div>
                <div className="bg-muted p-2 rounded font-mono">{"{email}"}</div>
                <p className="text-muted-foreground text-xs mt-2">Use variáveis para conteúdo dinâmico</p>
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  )
}
