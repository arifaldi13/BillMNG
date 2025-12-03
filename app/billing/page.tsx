"use client"

import { useEffect, useState } from "react"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { billingApi } from "@/lib/api/billing"
import type { BillingCycleRead } from "@/lib/types/api"
import { useAuth } from "@/lib/hooks/use-auth"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Plus, Download, ExternalLink } from "lucide-react"
import Link from "next/link"
import { format } from "date-fns"

export default function BillingPage() {
  const { user } = useAuth()
  const [billingCycles, setBillingCycles] = useState<BillingCycleRead[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadBillingCycles()
  }, [])

  async function loadBillingCycles() {
    try {
      const data = await billingApi.list()
      setBillingCycles(data)
    } catch (error) {
      console.error("Failed to load billing cycles:", error)
    } finally {
      setLoading(false)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "PAID":
        return "text-green-600 bg-green-50 border-green-200"
      case "INVOICED":
        return "text-blue-600 bg-blue-50 border-blue-200"
      case "PENDING":
        return "text-yellow-600 bg-yellow-50 border-yellow-200"
      case "FAILED":
        return "text-red-600 bg-red-50 border-red-200"
      case "CANCELLED":
        return "text-gray-600 bg-gray-50 border-gray-200"
      default:
        return "text-gray-600 bg-gray-50 border-gray-200"
    }
  }

  const canUploadInvoice = user?.role === "FINANCE"

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Billing Cycles</h1>
            <p className="text-muted-foreground mt-1">
              {user?.role === "FINANCE" ? "Manage invoices and billing cycles" : "View invoices and payment status"}
            </p>
          </div>
          {canUploadInvoice && (
            <Link href="/billing/upload">
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Upload Invoice
              </Button>
            </Link>
          )}
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto"></div>
          </div>
        ) : billingCycles.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-muted-foreground">No billing cycles found.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {billingCycles.map((cycle) => (
              <Card key={cycle.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-lg">
                        {cycle.invoice_number_external || `Invoice #${cycle.id.slice(0, 8)}`}
                      </CardTitle>
                      <p className="text-sm text-muted-foreground mt-1">
                        Period: {format(new Date(cycle.period_start), "MMM dd, yyyy")} -{" "}
                        {format(new Date(cycle.period_end), "MMM dd, yyyy")}
                      </p>
                    </div>
                    <span className={`text-xs font-medium px-2 py-1 rounded border ${getStatusColor(cycle.status)}`}>
                      {cycle.status}
                    </span>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm mb-4">
                    <div>
                      <p className="text-muted-foreground">Amount</p>
                      <p className="font-semibold text-lg">
                        {cycle.currency} {cycle.amount.toLocaleString()}
                      </p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Due Date</p>
                      <p className="font-medium">{format(new Date(cycle.due_date), "MMM dd, yyyy")}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Initial Cycle</p>
                      <p className="font-medium">{cycle.is_initial_cycle ? "Yes" : "No"}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Quoted Amount</p>
                      <p className="font-medium">
                        {cycle.currency} {cycle.quoted_amount.toLocaleString()}
                      </p>
                    </div>
                  </div>
                  {(cycle.invoice_file_url || cycle.tax_invoice_file_url) && (
                    <div className="flex gap-2">
                      {cycle.invoice_file_url && (
                        <Button variant="outline" size="sm" asChild>
                          <a href={cycle.invoice_file_url} target="_blank" rel="noopener noreferrer">
                            <Download className="mr-2 h-4 w-4" />
                            Invoice PDF
                          </a>
                        </Button>
                      )}
                      {cycle.tax_invoice_file_url && (
                        <Button variant="outline" size="sm" asChild>
                          <a href={cycle.tax_invoice_file_url} target="_blank" rel="noopener noreferrer">
                            <Download className="mr-2 h-4 w-4" />
                            Tax Invoice
                          </a>
                        </Button>
                      )}
                      {cycle.xendit_invoice_id && cycle.status !== "PAID" && (
                        <Button variant="default" size="sm">
                          <ExternalLink className="mr-2 h-4 w-4" />
                          Pay Now
                        </Button>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}
