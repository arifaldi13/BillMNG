"use client"

import { useEffect, useState } from "react"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { quotationsApi } from "@/lib/api/quotations"
import type { QuotationRead } from "@/lib/types/api"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Plus, FileText, Send, Check } from "lucide-react"
import Link from "next/link"
import { format } from "date-fns"

export default function QuotationsPage() {
  const [quotations, setQuotations] = useState<QuotationRead[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadQuotations()
  }, [])

  async function loadQuotations() {
    try {
      const data = await quotationsApi.list()
      setQuotations(data)
    } catch (error) {
      console.error("Failed to load quotations:", error)
    } finally {
      setLoading(false)
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "SENT":
        return <Send className="h-4 w-4" />
      case "ACCEPTED":
        return <Check className="h-4 w-4" />
      default:
        return <FileText className="h-4 w-4" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "DRAFT":
        return "text-gray-600"
      case "SENT":
        return "text-blue-600"
      case "ACCEPTED":
        return "text-green-600"
      case "REJECTED":
        return "text-red-600"
      case "EXPIRED":
        return "text-orange-600"
      default:
        return "text-gray-600"
    }
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Quotations</h1>
            <p className="text-muted-foreground mt-1">Manage sales quotations</p>
          </div>
          <Link href="/quotations/new">
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              New Quotation
            </Button>
          </Link>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto"></div>
          </div>
        ) : quotations.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-muted-foreground">No quotations found. Create your first quotation to get started.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {quotations.map((quotation) => (
              <Link key={quotation.id} href={`/quotations/${quotation.id}`}>
                <Card className="hover:bg-muted/50 transition-colors cursor-pointer">
                  <CardContent className="py-4">
                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          {getStatusIcon(quotation.status)}
                          <h3 className="font-semibold">{quotation.number}</h3>
                          <span className={`text-sm font-medium ${getStatusColor(quotation.status)}`}>
                            {quotation.status}
                          </span>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          Valid until: {format(new Date(quotation.valid_until), "MMM dd, yyyy")}
                        </p>
                        <p className="text-sm">{quotation.items.length} item(s)</p>
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-bold">
                          {quotation.currency} {quotation.total_amount.toLocaleString()}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {quotation.client_currency} {quotation.total_amount_client.toLocaleString()}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}
