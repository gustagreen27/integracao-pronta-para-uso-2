import { redirect } from "next/navigation"
import { getUser } from "@/lib/auth/server"
import { AdminShell } from "@/components/admin/admin-shell"

export const dynamic = "force-dynamic"

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  // Use new JWT-based auth system
  const user = await getUser()

  if (!user) {
    console.log("[v0] AdminLayout: no user, redirecting to login")
    redirect("/auth/login?next=/admin")
  }

  if (!user.is_admin) {
    console.log("[v0] AdminLayout: user is not admin", user.email)
    return (
      <div className="min-h-screen flex items-center justify-center p-6" style={{ background: "var(--grey-10)" }}>
        <div className="bg-white rounded-lg p-8 shadow-md max-w-md text-center flex flex-col gap-4">
          <h1 className="text-2xl font-bold" style={{ color: "var(--danger)" }}>
            Acesso negado
          </h1>
          <p>
            Sua conta ({user.email}) não tem privilégios de administrador.
          </p>
          <form action="/auth/sign-out" method="post">
            <button type="submit" className="button grey">
              Sair
            </button>
          </form>
        </div>
      </div>
    )
  }

  console.log("[v0] AdminLayout: admin access OK", user.email)
  return <AdminShell userEmail={user.email}>{children}</AdminShell>
}