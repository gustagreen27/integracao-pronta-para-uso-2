import { createAdminClient } from "@/lib/supabase/server"
import { GenerationsManager } from "@/components/admin/generations-manager"

type GenerationRow = {
  id: string
  user_id: string | null
  generator_slug: string | null
  status: "completed" | "failed" | "processing"
  image_url: string | null
  credits_used: number | null
  error_message: string | null
  created_at: string
  profiles?: { email: string | null; full_name: string | null }[] | null
}

export default async function GenerationsPage() {
  const supabase = createAdminClient()
  const { data } = await supabase
    .from("generations")
    .select("id, user_id, generator_slug, status, image_url, credits_used, error_message, created_at, profiles(email, full_name)")
    .order("created_at", { ascending: false })
    .limit(500)

  const generations = ((data ?? []) as GenerationRow[]).map((row) => ({
    id: row.id,
    user: row.profiles?.[0]?.full_name || row.profiles?.[0]?.email || row.user_id || "Usuário desconhecido",
    template: row.generator_slug || "—",
    status: row.status,
    image: row.image_url,
    date: new Date(row.created_at).toLocaleDateString("pt-BR"),
    credits: row.credits_used ?? 0,
    error: row.error_message ?? undefined,
  }))

  return <GenerationsManager initialGenerations={generations} />
}
