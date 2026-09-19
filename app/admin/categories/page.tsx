import { redirect } from "next/navigation"

// Categorias de geradores são gerenciadas de forma unificada em "Geradores"
// (tabela menu_items, itens sem href = categorias). Esta rota existe apenas
// para não quebrar links antigos.
export default function CategoriesRedirectPage() {
  redirect("/admin/generators")
}
