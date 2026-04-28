export interface MenuItem {
  id: string
  name: string
  icon: string
  href?: string
  children?: MenuItem[]
}
