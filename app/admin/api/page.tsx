import { CheckCircle2, XCircle } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export const dynamic = "force-dynamic"

function maskKey(key: string) {
  if (key.length <= 8) return "•".repeat(key.length)
  return `${key.slice(0, 4)}${"•".repeat(Math.max(key.length - 8, 4))}${key.slice(-4)}`
}

export default function ApiPage() {
  const rawKey = process.env.PSD_API_KEY ?? ""
  const configured = rawKey.trim().length > 0
  const masked = configured ? maskKey(rawKey.trim()) : null

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Integração com a API</h1>
        <p className="text-muted-foreground mt-1">
          Status da chave usada pelo backend para gerar documentos via PSD API
        </p>
      </div>

      <Card className="border-border bg-card">
        <CardHeader>
          <CardTitle>PSD_API_KEY</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-3">
            {configured ? (
              <span className="flex items-center gap-2 bg-green-500/20 text-green-700 dark:text-green-400 px-3 py-1.5 rounded text-sm font-semibold">
                <CheckCircle2 className="h-4 w-4" />
                Configurada
              </span>
            ) : (
              <span className="flex items-center gap-2 bg-red-500/20 text-red-700 dark:text-red-400 px-3 py-1.5 rounded text-sm font-semibold">
                <XCircle className="h-4 w-4" />
                Não configurada
              </span>
            )}
          </div>

          {configured ? (
            <div className="bg-muted p-3 rounded flex items-center justify-between">
              <code className="text-xs font-mono text-muted-foreground">{masked}</code>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              Nenhuma chave configurada. Adicione a variável de ambiente{" "}
              <code className="font-mono">PSD_API_KEY</code> nas configurações do projeto para habilitar a geração
              de documentos.
            </p>
          )}

          <p className="text-xs text-muted-foreground">
            Esta chave é usada apenas no servidor pelas rotas de geração (<code className="font-mono">/api/generate</code>)
            e nunca é enviada ao navegador. Para alterá-la, atualize a variável de ambiente do projeto.
          </p>
        </CardContent>
      </Card>

      <Card className="border-border bg-card">
        <CardHeader>
          <CardTitle>Endpoint de geração</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground mb-3">
            Cada geração de documento passa pela rota interna abaixo, que injeta a <code className="font-mono">PSD_API_KEY</code>{" "}
            no servidor antes de chamar a API PSD:
          </p>
          <pre className="bg-muted p-4 rounded-lg overflow-x-auto text-xs font-mono text-muted-foreground">
{`POST /api/generate
Content-Type: application/json

{
  "generatorSlug": "cartao-de-visita",
  "fields": {
    "name": "João Silva",
    "email": "joao@example.com"
  }
}`}
          </pre>
        </CardContent>
      </Card>
    </div>
  )
}
