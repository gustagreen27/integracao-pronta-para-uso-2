"use client"

import { useState, useTransition } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent } from "@/components/ui/card"
import { updateSettings } from "@/app/admin/settings/actions"

const SETTING_FIELDS: { key: string; label: string; placeholder?: string }[] = [
  { key: "site_name", label: "Nome do site" },
  { key: "logo_text", label: "Texto do logo" },
  { key: "support_email", label: "E-mail de suporte" },
  { key: "telegram_support", label: "Telegram (suporte)", placeholder: "https://t.me/..." },
  { key: "telegram_channel", label: "Telegram (canal)", placeholder: "https://t.me/..." },
  { key: "price_per_document", label: "Preço por documento (USD)", placeholder: "0.99" },
  { key: "nowpayments_api_key", label: "NOWPayments API key", placeholder: "Cole sua API key" },
  { key: "nowpayments_ipn_secret", label: "NOWPayments IPN secret", placeholder: "Cole seu IPN secret" },
]

export function SettingsForm({ settings }: { settings: Record<string, string> }) {
  const [pending, startTransition] = useTransition()
  const [message, setMessage] = useState<{ type: "ok" | "err"; text: string } | null>(null)
  const [extraKey, setExtraKey] = useState("")
  const [extraValue, setExtraValue] = useState("")

  const allKeys = Array.from(
    new Set([...SETTING_FIELDS.map((f) => f.key), ...Object.keys(settings)]),
  )
  const extraKeys = allKeys.filter((k) => !SETTING_FIELDS.some((f) => f.key === k))

  const handleSubmit = async (formData: FormData) => {
    setMessage(null)
    if (extraKey.trim()) {
      formData.append(`setting_${extraKey.trim()}`, extraValue)
    }
    startTransition(async () => {
      try {
        await updateSettings(formData)
        setMessage({ type: "ok", text: "Configurações salvas com sucesso." })
        setExtraKey("")
        setExtraValue("")
      } catch (err) {
        setMessage({ type: "err", text: err instanceof Error ? err.message : "Erro" })
      }
    })
  }

  return (
    <Card>
      <CardContent className="p-6">
        <form action={handleSubmit} className="flex flex-col gap-4">
          {SETTING_FIELDS.map((field) => (
            <div key={field.key} className="flex flex-col gap-2">
              <Label htmlFor={`setting_${field.key}`}>{field.label}</Label>
              <Input
                id={`setting_${field.key}`}
                name={`setting_${field.key}`}
                defaultValue={settings[field.key] ?? ""}
                placeholder={field.placeholder}
              />
              <span className="text-xs text-muted-foreground">key: {field.key}</span>
            </div>
          ))}

          {extraKeys.map((key) => (
            <div key={key} className="flex flex-col gap-2">
              <Label htmlFor={`setting_${key}`}>{key}</Label>
              <Input id={`setting_${key}`} name={`setting_${key}`} defaultValue={settings[key] ?? ""} />
            </div>
          ))}

          <div className="border-t pt-4 flex flex-col gap-2">
            <Label>Adicionar nova configuração</Label>
            <div className="flex gap-2">
              <Input placeholder="key" value={extraKey} onChange={(e) => setExtraKey(e.target.value)} />
              <Input placeholder="valor" value={extraValue} onChange={(e) => setExtraValue(e.target.value)} />
            </div>
          </div>

          {message && (
            <p
              className="text-sm"
              style={{ color: message.type === "ok" ? "var(--green)" : "var(--danger)" }}
            >
              {message.text}
            </p>
          )}

          <div className="flex justify-end">
            <Button type="submit" disabled={pending} style={{ background: "var(--orange)", color: "var(--white)" }}>
              {pending ? "Salvando..." : "Salvar configurações"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
