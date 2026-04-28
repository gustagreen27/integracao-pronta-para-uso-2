"use client"

import { useEffect } from "react"

export default function AdminError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.log("[v0] Admin Error:", error.message, "digest:", error.digest)
    console.log("[v0] Stack:", error.stack)
  }, [error])

  return (
    <div className="p-8">
      <div className="bg-background rounded-lg p-6 border max-w-2xl flex flex-col gap-4">
        <h2 className="text-xl font-bold">Erro no painel administrativo</h2>
        <p className="text-sm text-muted-foreground">
          Esta página falhou ao carregar. Veja a mensagem abaixo:
        </p>
        <pre className="bg-muted text-foreground text-xs p-3 rounded overflow-auto max-h-48 whitespace-pre-wrap break-words">
          {error.message || "(sem mensagem)"}
          {error.digest ? `\n\nDigest: ${error.digest}` : ""}
        </pre>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={reset}
            className="px-4 py-2 rounded font-semibold"
            style={{ background: "var(--orange)", color: "var(--white)" }}
          >
            Tentar novamente
          </button>
          <a href="/admin" className="px-4 py-2 rounded border font-semibold">
            Voltar ao Dashboard
          </a>
        </div>
      </div>
    </div>
  )
}
