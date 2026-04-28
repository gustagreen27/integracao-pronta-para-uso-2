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
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Configurações</h1>
        <p className="text-muted-foreground mt-1">Gerenciar configurações gerais da plataforma</p>
      </div>
      <SettingsForm settings={map} />
    </div>
  )
}
