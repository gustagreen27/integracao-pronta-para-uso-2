"use client"

import { useState } from "react"
import { Search } from "lucide-react"
import { Input } from "@/components/ui/input"
import { MenuItemComponent } from "./menu-item"
import { menuData } from "@/lib/menu-data"

export function Sidebar() {
  const [allGeneratorsOpen, setAllGeneratorsOpen] = useState(true)

  return (
    <aside className="flex-1 p-4 overflow-y-auto">
      <h2 className="text-xl font-semibold text-brand-orange mb-4 text-center">Todos os geradores</h2>

      <div className="mb-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <Input placeholder="Search..." className="pl-10 border-gray-300" />
        </div>
      </div>

      <nav className="space-y-1">
        <ul className="space-y-1" itemScope itemType="https://schema.org/ItemList">
          {menuData.map((item) => (
            <MenuItemComponent key={item.id} item={item} level={1} />
          ))}
        </ul>

        <div className="mt-6 border-t border-gray-200 pt-4">
          <div className="flex items-center gap-3 px-3 py-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-green-100">
              <span className="text-lg font-bold text-green-600">$</span>
            </div>
            <div className="flex-1">
              <div className="text-sm font-medium text-gray-900">US$ 0,99 por</div>
              <div className="text-xs text-gray-600">documento</div>
            </div>
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 330.002 330.002" className="h-3 w-3 text-gray-400">
              <path d="M329.155 100.036a15 15 0 0 0-14.154-10.035h-300a14.999 14.999 0 0 0-9.37 26.713l150.004 120a14.976 14.976 0 0 0 9.37 3.287c3.316 0 6.631-1.096 9.371-3.287l149.996-120a15 15 0 0 0 4.783-16.678z"></path>
            </svg>
          </div>
        </div>
      </nav>
    </aside>
  )
}
