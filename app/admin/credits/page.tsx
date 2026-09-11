"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Plus, TrendingUp, TrendingDown, Filter } from "lucide-react"

// Mock data de transações
const mockTransactions: Transaction[] = [
  { id: "1", user: "João Silva", type: "purchase", amount: 100, description: "Compra de créditos", date: "2024-02-10", status: "completed" },
  { id: "2", user: "Maria Santos", type: "usage", amount: -50, description: "10 gerações de imagens", date: "2024-02-10", status: "completed" },
  { id: "3", user: "Pedro Costa", type: "refund", amount: 25, description: "Reembolso - erro na geração", date: "2024-02-09", status: "completed" },
  { id: "4", user: "Ana Oliveira", type: "purchase", amount: 200, description: "Plano Pro - 1 mês", date: "2024-02-09", status: "completed" },
  { id: "5", user: "Carlos Silva", type: "usage", amount: -75, description: "15 gerações de imagens", date: "2024-02-08", status: "completed" },
  { id: "6", user: "João Silva", type: "usage", amount: -25, description: "5 gerações de imagens", date: "2024-02-08", status: "completed" },
  { id: "7", user: "Maria Santos", type: "purchase", amount: 150, description: "Recarga de créditos", date: "2024-02-07", status: "completed" },
  { id: "8", user: "Pedro Costa", type: "usage", amount: -100, description: "20 gerações de imagens", date: "2024-02-07", status: "completed" },
]

interface Transaction {
  id: string
  user: string
  type: "purchase" | "usage" | "refund"
  amount: number
  description: string
  date: string
  status: "completed" | "pending"
}

export default function CreditsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>(mockTransactions)
  const [addingCredits, setAddingCredits] = useState(false)
  const [selectedUser, setSelectedUser] = useState("")
  const [creditAmount, setCreditAmount] = useState("")
  const [filterType, setFilterType] = useState("all")

  const totalPurchased = transactions
    .filter((t) => t.type === "purchase")
    .reduce((sum, t) => sum + t.amount, 0)

  const totalUsed = Math.abs(
    transactions
      .filter((t) => t.type === "usage")
      .reduce((sum, t) => sum + t.amount, 0),
  )

  const filteredTransactions = transactions.filter(
    (t) => filterType === "all" || t.type === filterType,
  )

  const handleAddCredits = () => {
    if (!selectedUser || !creditAmount) {
      alert("Preencha todos os campos")
      return
    }

    const newTransaction: Transaction = {
      id: Math.random().toString(),
      user: selectedUser,
      type: "purchase",
      amount: parseInt(creditAmount),
      description: `Créditos adicionados manualmente`,
      date: new Date().toISOString().split("T")[0],
      status: "completed",
    }

    setTransactions([newTransaction, ...transactions])
    setSelectedUser("")
    setCreditAmount("")
    setAddingCredits(false)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Créditos</h1>
          <p className="text-muted-foreground mt-1">Sistema de controle de saldo e transações</p>
        </div>
        <Button
          className="bg-accent hover:bg-accent/90 text-accent-foreground"
          onClick={() => setAddingCredits(true)}
        >
          <Plus className="h-4 w-4 mr-2" />
          Adicionar Créditos
        </Button>
      </div>

      {/* Resumo */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="border-border bg-card">
          <CardContent className="p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Créditos Vendidos</p>
                <p className="text-3xl font-bold text-foreground mt-2">{totalPurchased}</p>
                <p className="text-xs text-green-600 dark:text-green-400 mt-2">Total registrado</p>
              </div>
              <div className="h-12 w-12 rounded-lg bg-gradient-to-br from-green-500 to-green-600 flex items-center justify-center text-white">
                <TrendingUp className="h-6 w-6" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border bg-card">
          <CardContent className="p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Créditos Consumidos</p>
                <p className="text-3xl font-bold text-foreground mt-2">{totalUsed}</p>
                <p className="text-xs text-orange-600 dark:text-orange-400 mt-2">Consumo registrado</p>
              </div>
              <div className="h-12 w-12 rounded-lg bg-gradient-to-br from-orange-500 to-orange-600 flex items-center justify-center text-white">
                <TrendingDown className="h-6 w-6" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border bg-card">
          <CardContent className="p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Saldo Líquido</p>
                <p className="text-3xl font-bold text-foreground mt-2">{totalPurchased - totalUsed}</p>
                <p className="text-xs text-blue-600 dark:text-blue-400 mt-2">Créditos disponíveis</p>
              </div>
              <div className="h-12 w-12 rounded-lg bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white">
                <Plus className="h-6 w-6" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filtro e Histórico */}
      <Card className="border-border bg-card">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Histórico de Transações</CardTitle>
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-muted-foreground" />
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="text-sm bg-muted border border-border rounded px-3 py-1 text-foreground"
              >
                <option value="all">Todas</option>
                <option value="purchase">Compras</option>
                <option value="usage">Uso</option>
                <option value="refund">Reembolsos</option>
              </select>
            </div>
          </div>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left text-muted-foreground border-b border-border">
              <tr>
                <th className="py-3 px-6 font-medium">Usuário</th>
                <th className="py-3 px-6 font-medium">Tipo</th>
                <th className="py-3 px-6 font-medium">Descrição</th>
                <th className="py-3 px-6 font-medium">Valor</th>
                <th className="py-3 px-6 font-medium">Data</th>
                <th className="py-3 px-6 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredTransactions.map((transaction) => (
                <tr key={transaction.id} className="hover:bg-muted/50 transition-colors">
                  <td className="py-3 px-6 font-medium text-foreground">{transaction.user}</td>
                  <td className="py-3 px-6">
                    <span
                      className={`px-2 py-1 rounded text-xs font-semibold ${
                        transaction.type === "purchase"
                          ? "bg-green-500/20 text-green-700 dark:text-green-400"
                          : transaction.type === "usage"
                            ? "bg-blue-500/20 text-blue-700 dark:text-blue-400"
                            : "bg-orange-500/20 text-orange-700 dark:text-orange-400"
                      }`}
                    >
                      {transaction.type === "purchase"
                        ? "Compra"
                        : transaction.type === "usage"
                          ? "Uso"
                          : "Reembolso"}
                    </span>
                  </td>
                  <td className="py-3 px-6 text-muted-foreground">{transaction.description}</td>
                  <td
                    className={`py-3 px-6 font-semibold ${
                      transaction.amount > 0
                        ? "text-green-600 dark:text-green-400"
                        : "text-red-600 dark:text-red-400"
                    }`}
                  >
                    {transaction.amount > 0 ? "+" : ""}{transaction.amount}
                  </td>
                  <td className="py-3 px-6 text-muted-foreground text-xs">{transaction.date}</td>
                  <td className="py-3 px-6">
                    <span className="bg-green-500/20 text-green-700 dark:text-green-400 px-2 py-1 rounded text-xs font-semibold">
                      ✓ Completo
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>

      {/* Modal de Adicionar Créditos */}
      <Dialog open={addingCredits} onOpenChange={setAddingCredits}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Adicionar Créditos a Usuário</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-foreground">Usuário</label>
              <Input
                placeholder="Digite o email ou nome do usuário..."
                value={selectedUser}
                onChange={(e) => setSelectedUser(e.target.value)}
                className="mt-1"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-foreground">Quantidade de Créditos</label>
              <Input
                type="number"
                placeholder="Ex: 100"
                value={creditAmount}
                onChange={(e) => setCreditAmount(e.target.value)}
                className="mt-1"
              />
            </div>
            <div className="bg-muted p-3 rounded text-sm text-muted-foreground">
              <p>Total a adicionar: {creditAmount ? `${creditAmount} créditos` : "—"}</p>
            </div>
            <div className="flex gap-2 justify-end pt-4">
              <Button variant="outline" onClick={() => setAddingCredits(false)}>
                Cancelar
              </Button>
              <Button className="bg-accent hover:bg-accent/90" onClick={handleAddCredits}>
                Adicionar
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
