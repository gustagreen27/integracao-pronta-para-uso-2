import { redirect } from "next/navigation"

// Templates e categorias de geração de documentos são gerenciados de forma
// unificada em "Geradores" (tabela menu_items). Esta rota existe apenas para
// não quebrar links antigos.
export default function TemplatesRedirectPage() {
  redirect("/admin/generators")
}
