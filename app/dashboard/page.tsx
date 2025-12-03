"use client"

import { useEffect, useState } from "react"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { useAuth } from "@/lib/hooks/use-auth"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { clientsApi } from "@/lib/api/clients"
import { quotationsApi } from "@/lib/api/quotations"
import { subscriptionsApi } from "@/lib/api/subscriptions"
import { billingApi } from "@/lib/api/billing"
import { Building2, FileText, Receipt, DollarSign } from "lucide-react"

export default function DashboardPage() {
  const { user } = useAuth()
  const [stats, setStats] = useState({
    clients: 0,
    quotations: 0,
    activeSubscriptions: 0,
    pendingInvoices: 0,
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadStats() {
      try {
        const [clients, quotations, subscriptions, billing] = await Promise.all([
          user?.role !== "CLIENT" ? clientsApi.list() : Promise.resolve([]),
          user?.role === "SALES" || user?.role === "ADMIN" ? quotationsApi.list() : Promise.resolve([]),
          subscriptionsApi.list(user?.role === "CLIENT" ? user.client_id! : undefined),
          user?.role === "FINANCE" || user?.role === "CLIENT" ? billingApi.list() : Promise.resolve([]),
        ])

        setStats({
          clients: clients.length,
          quotations: quotations.length,
          activeSubscriptions: subscriptions.filter((s) => s.status === "ACTIVE").length,
          pendingInvoices: billing.filter((b) => b.status === "INVOICED").length,
        })
      } catch (error) {
        console.error("Failed to load stats:", error)
      } finally {
        setLoading(false)
      }
    }

    if (user) {
      loadStats()
    }
  }, [user])

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground mt-1">
            Welcome back, {user?.full_name} ({user?.role})
          </p>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto"></div>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {user?.role !== "CLIENT" && (
              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium">Total Clients</CardTitle>
                  <Building2 className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.clients}</div>
                </CardContent>
              </Card>
            )}

            {(user?.role === "SALES" || user?.role === "ADMIN") && (
              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium">Quotations</CardTitle>
                  <FileText className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.quotations}</div>
                </CardContent>
              </Card>
            )}

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">Active Subscriptions</CardTitle>
                <Receipt className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.activeSubscriptions}</div>
              </CardContent>
            </Card>

            {(user?.role === "FINANCE" || user?.role === "CLIENT") && (
              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium">Pending Invoices</CardTitle>
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.pendingInvoices}</div>
                </CardContent>
              </Card>
            )}
          </div>
        )}

        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 text-sm text-muted-foreground">
              {user?.role === "SALES" && (
                <>
                  <p>• Create new quotations and manage existing ones</p>
                  <p>• Track quotation status and follow up with clients</p>
                </>
              )}
              {user?.role === "FINANCE" && (
                <>
                  <p>• Upload invoices for accepted quotations</p>
                  <p>• Monitor payment status and billing cycles</p>
                </>
              )}
              {user?.role === "ADMIN" && (
                <>
                  <p>• Manage clients, users, and product catalog</p>
                  <p>• Override subscriptions when needed</p>
                </>
              )}
              {user?.role === "CLIENT" && (
                <>
                  <p>• View your active subscriptions and services</p>
                  <p>• Check invoice status and payment history</p>
                  <p>• Manage your wallet balance</p>
                </>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  )
}
