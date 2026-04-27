import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { AdminShell } from "@/components/admin/admin-shell"

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login?next=/admin")
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("is_admin, email, full_name")
    .eq("id", user.id)
    .single()

  if (!profile?.is_admin) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6" style={{ background: "var(--grey-10)" }}>
        <div className="bg-white rounded-lg p-8 shadow-md max-w-md text-center flex flex-col gap-4">
          <h1 className="text-2xl font-bold" style={{ color: "var(--danger)" }}>
            Access denied
          </h1>
          <p>
            Your account ({profile?.email ?? user.email}) does not have admin privileges. Ask an existing admin to
            promote your user in the database.
          </p>
          <p className="text-sm text-muted-foreground">
            To bootstrap the first admin, set <code>is_admin = true</code> in <code>public.profiles</code> for your
            user.
          </p>
          <form action="/auth/sign-out" method="post">
            <button type="submit" className="button grey">
              Sign out
            </button>
          </form>
        </div>
      </div>
    )
  }

  return <AdminShell userEmail={profile.email ?? user.email ?? ""}>{children}</AdminShell>
}
