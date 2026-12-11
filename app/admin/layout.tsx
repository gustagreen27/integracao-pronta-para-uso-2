import { redirect } from "next/navigation"
import { createAdminClient, createClient } from "@/lib/supabase/server"
import { AdminShell } from "@/components/admin/admin-shell"

export const dynamic = "force-dynamic"

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  let supabase
  try {
    supabase = await createClient()
  } catch (e) {
    console.log("[v0] AdminLayout createClient error:", e instanceof Error ? e.message : e)
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="text-center max-w-md space-y-3">
          <h1 className="text-xl font-bold">Erro ao conectar</h1>
          <p className="text-sm text-muted-foreground">
            Não foi possível inicializar a conexão. Verifique as variáveis de ambiente do Supabase.
          </p>
        </div>
      </div>
    )
  }

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser()

  if (userError) {
    console.log("[v0] AdminLayout getUser error:", userError.message)
  }

  if (!user) {
    console.log("[v0] AdminLayout: no user, redirecting to login")
    redirect("/auth/login?next=/admin")
  }

  let profile: { is_admin: boolean; email: string | null; full_name: string | null } | null = null
  let profileError: { message: string } | null = null

  // Primary: use authenticated client (respects RLS profiles_select_own policy)
  // This works without SUPABASE_SERVICE_ROLE_KEY since the user's session token
  // satisfies the RLS policy: auth.uid() = id
  try {
    const result = await supabase
      .from("profiles")
      .select("is_admin, email, full_name")
      .eq("id", user.id)
      .maybeSingle()
    profile = result.data
    profileError = result.error
  } catch (error) {
    profileError = { message: error instanceof Error ? error.message : "Unknown profile error" }
  }

  // Fallback: try admin client if authenticated client failed and service role key exists
  if (!profile && !profileError?.message?.includes("permission denied")) {
    try {
      const adminSupabase = createAdminClient()
      const result = await adminSupabase
        .from("profiles")
        .select("is_admin, email, full_name")
        .eq("id", user.id)
        .maybeSingle()
      if (result.data) {
        profile = result.data
        profileError = null
      }
    } catch {
      // Admin client not available (missing SUPABASE_SERVICE_ROLE_KEY), keep original result
    }
  }

  if (profileError) {
    console.log("[v0] AdminLayout profile error:", profileError.message)
  }

  if (!profile) {
    console.log("[v0] AdminLayout: no profile for user", user.id)
    return (
      <div className="min-h-screen flex items-center justify-center p-6" style={{ background: "var(--grey-10)" }}>
        <div className="bg-white rounded-lg p-8 shadow-md max-w-md text-center flex flex-col gap-4">
          <h1 className="text-2xl font-bold">Perfil não encontrado</h1>
          <p>
            Não foi possível carregar seu perfil ({user.email}). Tente sair e entrar novamente.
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

  if (!profile.is_admin) {
    console.log("[v0] AdminLayout: user is not admin", user.email)
    return (
      <div className="min-h-screen flex items-center justify-center p-6" style={{ background: "var(--grey-10)" }}>
        <div className="bg-white rounded-lg p-8 shadow-md max-w-md text-center flex flex-col gap-4">
          <h1 className="text-2xl font-bold" style={{ color: "var(--danger)" }}>
            Acesso negado
          </h1>
          <p>
            Sua conta ({profile.email ?? user.email}) não tem privilégios de administrador.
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
  return <AdminShell userEmail={profile.email ?? user.email ?? ""}>{children}</AdminShell>
}
