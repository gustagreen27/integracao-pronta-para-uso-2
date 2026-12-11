import { apiRequest } from "@/lib/auth/server"
import { SettingsForm } from "@/components/admin/settings-form"

interface SettingRow {
  key: string
  value: string | null
  updated_at?: string | null
}

interface SettingsResponse {
  site_settings: SettingRow[]
  settings: SettingRow[]
}

export default async function AdminSettingsPage() {
  const { data, error } = await apiRequest<SettingsResponse>("/api/settings/admin/all")

  const map: Record<string, string> = {}

  if (data) {
    // Merge both site_settings and legacy settings tables
    for (const row of data.settings ?? []) {
      map[row.key] = row.value ?? ""
    }
    for (const row of data.site_settings ?? []) {
      map[row.key] = row.value ?? ""
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Configurações</h1>
        <p className="text-muted-foreground mt-1">Gerenciar configurações gerais da plataforma</p>
      </div>
      {error && (
        <p className="text-sm text-red-600">Failed to load settings: {error}</p>
      )}
      <SettingsForm settings={map} />
    </div>
  )
}