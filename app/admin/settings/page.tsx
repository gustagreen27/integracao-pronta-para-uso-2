import { createClient } from "@/lib/supabase/server"
import { SettingsForm } from "@/components/admin/settings-form"

export default async function AdminSettingsPage() {
  const supabase = await createClient()
  const { data: settings } = await supabase.from("site_settings").select("*").order("key")

  const map: Record<string, string> = {}
  ;(settings ?? []).forEach((row) => {
    map[row.key] = row.value ?? ""
  })

  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="text-3xl font-bold">Configurações do site</h1>
        <p className="text-muted-foreground">Logo, e-mail de suporte, links Telegram, preço por documento.</p>
      </header>
      <SettingsForm settings={map} />
    </div>
  )
}
