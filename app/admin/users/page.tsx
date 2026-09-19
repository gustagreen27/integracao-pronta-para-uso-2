import { createAdminClient } from "@/lib/supabase/server"
import { UsersManager } from "@/components/admin/users-manager"
import { PageHeader } from "@/components/admin/page-header"

export default async function AdminUsersPage() {
  const supabase = createAdminClient()
  const { data: users } = await supabase
    .from("profiles")
    .select("*")
    .order("created_at", { ascending: false })

  return (
    <div className="space-y-6">
      <PageHeader
        title="Users"
        description="Manage accounts, credit balances, and admin permissions."
        breadcrumbs={[{ label: "Users" }]}
      />
      <UsersManager users={users ?? []} />
    </div>
  )
}
