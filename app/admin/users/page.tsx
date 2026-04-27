import { createClient } from "@/lib/supabase/server"
import { UsersManager } from "@/components/admin/users-manager"

export default async function AdminUsersPage() {
  const supabase = await createClient()
  const { data: users } = await supabase
    .from("profiles")
    .select("*")
    .order("created_at", { ascending: false })

  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="text-3xl font-bold">Usuários</h1>
        <p className="text-muted-foreground">Listar, alterar saldo, promover admin, bloquear ou excluir usuários.</p>
      </header>
      <UsersManager users={users ?? []} />
    </div>
  )
}
