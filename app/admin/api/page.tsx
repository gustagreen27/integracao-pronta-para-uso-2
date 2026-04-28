"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Copy, Eye, EyeOff, Plus, Trash2 } from "lucide-react"

const mockApiKeys = [
  { id: "1", name: "Produção", key: "sk_live_abc123def456", created: "2024-01-15", lastUsed: "2 horas atrás", requests: 12543 },
  { id: "2", name: "Desenvolvimento", key: "sk_test_xyz789uvw456", created: "2024-01-10", lastUsed: "30 minutos atrás", requests: 8921 },
]

export default function ApiKeysPage() {
  const [keys, setKeys] = useState(mockApiKeys)
  const [visibleKey, setVisibleKey] = useState<string | null>(null)

  const handleCopy = (key: string) => {
    navigator.clipboard.writeText(key)
    alert("Copiado para a área de transferência!")
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">API Keys</h1>
          <p className="text-muted-foreground mt-1">Gerenciar chaves de acesso à API</p>
        </div>
        <Button className="bg-accent hover:bg-accent/90">
          <Plus className="h-4 w-4 mr-2" />
          Nova Chave
        </Button>
      </div>

      <div className="space-y-4">
        {keys.map((apiKey) => (
          <Card key={apiKey.id} className="border-border bg-card">
            <CardContent className="p-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold text-foreground">{apiKey.name}</h3>
                    <p className="text-sm text-muted-foreground mt-1">
                      {apiKey.requests.toLocaleString()} requisições
                    </p>
                  </div>
                  <div className="text-right text-sm text-muted-foreground">
                    <p>Última usada: {apiKey.lastUsed}</p>
                    <p>Criada em: {apiKey.created}</p>
                  </div>
                </div>

                <div className="bg-muted p-3 rounded flex items-center justify-between">
                  <code className="text-xs font-mono">
                    {visibleKey === apiKey.id ? apiKey.key : apiKey.key.replace(/./g, "*")}
                  </code>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => setVisibleKey(visibleKey === apiKey.id ? null : apiKey.id)}
                    >
                      {visibleKey === apiKey.id ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => handleCopy(apiKey.key)}>
                      <Copy className="h-4 w-4" />
                    </Button>
                    <Button size="sm" variant="ghost" className="text-red-600">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Exemplo de uso */}
      <Card className="border-border bg-card">
        <CardHeader>
          <CardTitle>Exemplo de Uso</CardTitle>
        </CardHeader>
        <CardContent>
          <pre className="bg-muted p-4 rounded-lg overflow-x-auto text-xs font-mono text-muted-foreground">
{`curl -X POST https://api.veriftools.com/generate \\
  -H "Authorization: Bearer sk_live_abc123def456" \\
  -H "Content-Type: application/json" \\
  -d '{
    "template_id": "1",
    "variables": {
      "name": "João Silva",
      "email": "joao@example.com"
    }
  }'`}
          </pre>
        </CardContent>
      </Card>
    </div>
  )
}
