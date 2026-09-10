import { createAdminClient } from "@/lib/supabase/server"
import { UsersManager } from "@/components/admin/users-manager"

export default async function AdminUsersPage() {
  const supabase = createAdminClient()
  const { data: users } = await supabase
    .from("profiles")
    .select("*")
    .order("created_at", { ascending: false })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Usuários</h1>
        <p className="text-muted-foreground mt-1">Gerenciamento completo de contas, créditos e permissões</p>
      </div>
      <UsersManager users={users ?? []} />
    </div>
  )
}
