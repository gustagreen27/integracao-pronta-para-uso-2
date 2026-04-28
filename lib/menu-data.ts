export interface MenuItem {
  id: string
  name: string
  icon: string
  href?: string
  children?: MenuItem[]
}

// Os dados reais são carregados do banco de dados (tabela menu_items).
// Este array vazio serve apenas como fallback quando o banco está inacessível.
export const menuData: MenuItem[] = []
