"use client"

import { useEffect } from "react"

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.log("[v0] App Error:", error.message, "digest:", error.digest)
    console.log("[v0] Stack:", error.stack)
  }, [error])

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-muted">
      <div className="bg-background rounded-lg p-8 shadow-md max-w-lg w-full flex flex-col gap-4">
        <h1 className="text-2xl font-bold text-foreground">Algo deu errado</h1>
        <p className="text-sm text-muted-foreground">
          Ocorreu um erro ao renderizar esta página.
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
          <a
            href="/"
            className="px-4 py-2 rounded border font-semibold"
          >
            Ir para início
          </a>
        </div>
      </div>
    </div>
  )
}
