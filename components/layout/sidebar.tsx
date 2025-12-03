"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useAuth } from "@/lib/hooks/use-auth"
import { getPermissions } from "@/lib/utils/role-check"
import { LayoutDashboard, Users, Building2, Package, FileText, Receipt, CreditCard, Wallet, LogOut } from "lucide-react"

export function Sidebar() {
  const pathname = usePathname()
  const { user, logout } = useAuth()

  if (!user) return null

  const permissions = getPermissions(user.role)

  const navigation = [
    { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard, show: true },
    { name: "Clients", href: "/clients", icon: Building2, show: permissions.canManageClients },
    { name: "Users", href: "/users", icon: Users, show: permissions.canManageUsers },
    { name: "Products", href: "/products", icon: Package, show: permissions.canManageProducts },
    { name: "Quotations", href: "/quotations", icon: FileText, show: permissions.canManageQuotations },
    { name: "Subscriptions", href: "/subscriptions", icon: Receipt, show: true },
    {
      name: "Billing",
      href: "/billing",
      icon: CreditCard,
      show: permissions.canManageBilling || user.role === "CLIENT",
    },
    {
      name: "Payments",
      href: "/payments",
      icon: CreditCard,
      show: permissions.canManagePayments || user.role === "CLIENT",
    },
    { name: "Wallet", href: "/wallet", icon: Wallet, show: permissions.canViewWallet },
  ]

  return (
    <div className="flex h-full w-64 flex-col bg-background border-r">
      <div className="flex h-16 items-center border-b px-6">
        <h1 className="text-xl font-bold">Subscription Platform</h1>
      </div>
      <nav className="flex-1 space-y-1 px-3 py-4">
        {navigation
          .filter((item) => item.show)
          .map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(item.href + "/")
            return (
              <Link
                key={item.name}
                href={item.href}
                className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                <item.icon className="h-5 w-5" />
                {item.name}
              </Link>
            )
          })}
      </nav>
      <div className="border-t p-4">
        <div className="mb-3 px-3 text-sm">
          <div className="font-medium">{user.full_name}</div>
          <div className="text-xs text-muted-foreground">{user.role}</div>
        </div>
        <button
          onClick={logout}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          <LogOut className="h-5 w-5" />
          Logout
        </button>
      </div>
    </div>
  )
}
