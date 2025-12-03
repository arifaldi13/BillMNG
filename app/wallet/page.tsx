"use client"

import { useEffect, useState } from "react"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { walletApi } from "@/lib/api/wallet"
import type { WalletWithTransactions } from "@/lib/types/api"
import { useAuth } from "@/lib/hooks/use-auth"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Wallet, ArrowUpCircle, ArrowDownCircle, Plus } from "lucide-react"
import { format } from "date-fns"

export default function WalletPage() {
  const { user } = useAuth()
  const [wallet, setWallet] = useState<WalletWithTransactions | null>(null)
  const [loading, setLoading] = useState(true)
  const [topupAmount, setTopupAmount] = useState("")
  const [isTopping, setIsTopping] = useState(false)

  useEffect(() => {
    if (user?.client_id || user?.role === "CLIENT") {
      loadWallet()
    }
  }, [user])

  async function loadWallet() {
    if (!user) return

    try {
      const clientId = user.role === "CLIENT" ? user.client_id! : user.id
      const data = await walletApi.get(clientId)
      setWallet(data)
    } catch (error) {
      console.error("Failed to load wallet:", error)
    } finally {
      setLoading(false)
    }
  }

  async function handleTopup() {
    if (!user || !topupAmount) return

    setIsTopping(true)
    try {
      const clientId = user.role === "CLIENT" ? user.client_id! : user.id
      await walletApi.topup(clientId, Number.parseFloat(topupAmount))
      setTopupAmount("")
      await loadWallet()
    } catch (error) {
      console.error("Failed to top up wallet:", error)
      alert("Failed to top up wallet. Please try again.")
    } finally {
      setIsTopping(false)
    }
  }

  if (!user?.client_id && user?.role !== "CLIENT") {
    return (
      <DashboardLayout>
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground">Wallet is only available for client accounts.</p>
          </CardContent>
        </Card>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Wallet</h1>
          <p className="text-muted-foreground mt-1">Manage your wallet balance and transactions</p>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto"></div>
          </div>
        ) : !wallet ? (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-muted-foreground">Wallet not found.</p>
            </CardContent>
          </Card>
        ) : (
          <>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Wallet className="h-5 w-5" />
                  Current Balance
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-4xl font-bold mb-4">
                  {wallet.currency} {wallet.balance.toLocaleString()}
                </div>
                <div className="flex gap-2">
                  <input
                    type="number"
                    value={topupAmount}
                    onChange={(e) => setTopupAmount(e.target.value)}
                    placeholder="Enter amount"
                    className="flex-1 rounded-lg border bg-background px-3 py-2 text-sm"
                  />
                  <Button onClick={handleTopup} disabled={!topupAmount || isTopping}>
                    <Plus className="mr-2 h-4 w-4" />
                    {isTopping ? "Processing..." : "Top Up"}
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Transaction History</CardTitle>
              </CardHeader>
              <CardContent>
                {wallet.transactions.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-8">No transactions yet.</p>
                ) : (
                  <div className="space-y-3">
                    {wallet.transactions.map((transaction) => (
                      <div
                        key={transaction.id}
                        className="flex items-center justify-between py-3 border-b last:border-0"
                      >
                        <div className="flex items-center gap-3">
                          {transaction.direction === "IN" ? (
                            <ArrowUpCircle className="h-5 w-5 text-green-600" />
                          ) : (
                            <ArrowDownCircle className="h-5 w-5 text-red-600" />
                          )}
                          <div>
                            <p className="font-medium">{transaction.type}</p>
                            <p className="text-sm text-muted-foreground">
                              {format(new Date(transaction.created_at), "MMM dd, yyyy HH:mm")}
                            </p>
                          </div>
                        </div>
                        <div
                          className={`text-lg font-semibold ${
                            transaction.direction === "IN" ? "text-green-600" : "text-red-600"
                          }`}
                        >
                          {transaction.direction === "IN" ? "+" : "-"}
                          {transaction.amount.toLocaleString()}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </DashboardLayout>
  )
}
