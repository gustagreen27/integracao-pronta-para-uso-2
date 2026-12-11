import { apiRequest } from "@/lib/auth/server"
import { UsersManager } from "@/components/admin/users-manager"
import { PageHeader } from "@/components/admin/page-header"

interface UserRow {
  id: string
  email: string | null
  full_name: string | null
  is_admin: boolean
  balance: number | null
  is_blocked: boolean
  created_at: string
}

interface UsersResponse {
  data: UserRow[]
  total: number
  page: number
  limit: number
}

export default async function AdminUsersPage() {
  const { data, error } = await apiRequest<UsersResponse>("/api/admin/users?limit=100")

  const users = data?.data ?? []

  return (
    <div className="space-y-6">
      <PageHeader
        title="Users"
        description="Manage accounts, credit balances, and admin permissions."
        breadcrumbs={[{ label: "Users" }]}
      />
      {error && (
        <p className="text-sm text-red-600">Failed to load users: {error}</p>
      )}
      <UsersManager users={users} />
    </div>
  )
}