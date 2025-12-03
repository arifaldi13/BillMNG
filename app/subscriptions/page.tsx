"use client"

import { useEffect, useState } from "react"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { subscriptionsApi } from "@/lib/api/subscriptions"
import type { SubscriptionRead } from "@/lib/types/api"
import { useAuth } from "@/lib/hooks/use-auth"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import Link from "next/link"
import { format } from "date-fns"

export default function SubscriptionsPage() {
  const { user } = useAuth()
  const [subscriptions, setSubscriptions] = useState<SubscriptionRead[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadSubscriptions()
  }, [user])

  async function loadSubscriptions() {
    try {
      const clientId = user?.role === "CLIENT" ? user.client_id! : undefined
      const data = await subscriptionsApi.list(clientId)
      setSubscriptions(data)
    } catch (error) {
      console.error("Failed to load subscriptions:", error)
    } finally {
      setLoading(false)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "ACTIVE":
        return "text-green-600 bg-green-50 border-green-200"
      case "PENDING_ACTIVATION":
        return "text-blue-600 bg-blue-50 border-blue-200"
      case "SUSPENDED":
        return "text-orange-600 bg-orange-50 border-orange-200"
      case "CANCELLED":
      case "EXPIRED":
        return "text-gray-600 bg-gray-50 border-gray-200"
      default:
        return "text-gray-600 bg-gray-50 border-gray-200"
    }
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Subscriptions</h1>
          <p className="text-muted-foreground mt-1">
            {user?.role === "CLIENT" ? "Your active subscriptions" : "Manage customer subscriptions"}
          </p>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto"></div>
          </div>
        ) : subscriptions.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-muted-foreground">No subscriptions found.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {subscriptions.map((subscription) => (
              <Link key={subscription.id} href={`/subscriptions/${subscription.id}`}>
                <Card className="hover:bg-muted/50 transition-colors cursor-pointer">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg">Subscription #{subscription.id.slice(0, 8)}</CardTitle>
                      <span
                        className={`text-xs font-medium px-2 py-1 rounded border ${getStatusColor(subscription.status)}`}
                      >
                        {subscription.status}
                      </span>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-muted-foreground">Billing Period</p>
                        <p className="font-medium">{subscription.billing_period}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Payment Method</p>
                        <p className="font-medium">{subscription.payment_method_type}</p>
                      </div>
                      {subscription.start_date && (
                        <div>
                          <p className="text-muted-foreground">Start Date</p>
                          <p className="font-medium">{format(new Date(subscription.start_date), "MMM dd, yyyy")}</p>
                        </div>
                      )}
                      {subscription.next_billing_date && (
                        <div>
                          <p className="text-muted-foreground">Next Billing</p>
                          <p className="font-medium">
                            {format(new Date(subscription.next_billing_date), "MMM dd, yyyy")}
                          </p>
                        </div>
                      )}
                    </div>
                    <div className="mt-4">
                      <p className="text-sm text-muted-foreground mb-2">{subscription.items.length} product(s)</p>
                      <div className="space-y-1">
                        {subscription.items.slice(0, 3).map((item) => (
                          <div key={item.id} className="text-sm flex justify-between">
                            <span>{item.description}</span>
                            <span className="text-muted-foreground">Qty: {item.quantity}</span>
                          </div>
                        ))}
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
