"use client"

import type React from "react"

import { useState } from "react"
import { Activity, AlertCircle, ArrowLeftRight, BarChart3, Bell, ChevronLeft, ChevronRight, CreditCard, History, Home, LineChart, Menu, Settings, Wallet, X, Sliders } from 'lucide-react'
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import { cn } from "@/lib/utils"
import { ModeToggle } from "@/components/mode-toggle"
import { ConnectWallet } from "@/components/connect-wallet"
import { usePathname, useRouter } from "next/navigation"

interface DashboardShellProps {
  children: React.ReactNode
}

export function DashboardShell({ children }: DashboardShellProps) {
  const [isCollapsed, setIsCollapsed] = useState(false)
  const pathname = usePathname()
  const router = useRouter()

  const navItems = [
    { icon: Home, label: "Dashboard", path: "/" },
    { icon: ArrowLeftRight, label: "Arbitrage", path: "/arbitrage" },
    { icon: Activity, label: "Mempool", path: "/mempool" },
    { icon: LineChart, label: "Simulator", path: "/simulator" },
    { icon: Sliders, label: "Strategy", path: "/strategy" },
    { icon: BarChart3, label: "Analytics", path: "/analytics" },
    { icon: History, label: "History", path: "/history" },
    { icon: Wallet, label: "Wallet", path: "/wallet" },
    { icon: CreditCard, label: "Profits", path: "/profits" },
    { icon: AlertCircle, label: "Alerts", path: "/alerts" },
    { icon: Settings, label: "Settings", path: "/settings" },
  ]

  const handleNavigation = (path: string) => {
    router.push(path)
  }

  return (
    <div className="flex min-h-screen bg-background">
      {/* Sidebar for desktop */}
      <div
        className={cn(
          "hidden lg:flex flex-col border-r bg-card transition-all duration-300",
          isCollapsed ? "w-16" : "w-64",
        )}
      >
        <div className="flex h-14 items-center px-4 border-b">
          {!isCollapsed && <h1 className="text-lg font-bold text-primary glow-text">ArbitrageX</h1>}
          <Button
            variant="ghost"
            size="icon"
            className={cn("ml-auto", isCollapsed && "mx-auto")}
            onClick={() => setIsCollapsed(!isCollapsed)}
          >
            {isCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </Button>
        </div>
        <nav className="flex-1 overflow-auto py-4">
          <div className="px-4 space-y-2">
            {navItems.map((item) => (
              <NavItem
                key={item.path}
                icon={item.icon}
                label={item.label}
                isCollapsed={isCollapsed}
                isActive={pathname === item.path}
                onClick={() => handleNavigation(item.path)}
              />
            ))}
          </div>
        </nav>
        <div className="border-t p-4">
          <div className="flex items-center justify-between">
            {!isCollapsed && <ConnectWallet />}
            <ModeToggle />
          </div>
        </div>
      </div>

      {/* Mobile sidebar */}
      <Sheet>
        <SheetTrigger asChild>
          <Button variant="outline" size="icon" className="lg:hidden absolute left-4 top-4 z-50">
            <Menu className="h-4 w-4" />
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="w-64 p-0">
          <div className="flex h-14 items-center px-4 border-b">
            <h1 className="text-lg font-bold text-primary glow-text">ArbitrageX</h1>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="ml-auto">
                <X className="h-4 w-4" />
              </Button>
            </SheetTrigger>
          </div>
          <nav className="flex-1 overflow-auto py-4">
            <div className="px-4 space-y-2">
              {navItems.map((item) => (
                <NavItem
                  key={item.path}
                  icon={item.icon}
                  label={item.label}
                  isCollapsed={false}
                  isActive={pathname === item.path}
                  onClick={() => handleNavigation(item.path)}
                />
              ))}
            </div>
          </nav>
          <div className="border-t p-4">
            <div className="flex items-center justify-between">
              <ConnectWallet />
              <ModeToggle />
            </div>
          </div>
        </SheetContent>
      </Sheet>

      {/* Main content */}
      <div className="flex-1 grid-animation">
        <header className="flex h-14 items-center gap-4 border-b bg-card/80 backdrop-blur-sm px-6 lg:px-8">
          <div className="flex-1" />
          <div className="flex items-center gap-4">
            <Button variant="outline" size="icon">
              <Bell className="h-4 w-4" />
            </Button>
            <div className="hidden md:flex">
              <ConnectWallet />
            </div>
          </div>
        </header>
        <main className="flex-1 p-4 md:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  )
}

interface NavItemProps {
  icon: React.ElementType
  label: string
  isCollapsed: boolean
  isActive?: boolean
  onClick?: () => void
}

function NavItem({ icon: Icon, label, isCollapsed, isActive, onClick }: NavItemProps) {
  return (
    <Button
      variant={isActive ? "secondary" : "ghost"}
      className={cn(
        "w-full justify-start",
        isActive && "bg-primary/10 text-primary hover:bg-primary/20 hover:text-primary",
      )}
      onClick={onClick}
    >
      <Icon className={cn("h-4 w-4", isActive && "text-primary")} />
      {!isCollapsed && <span className="ml-2">{label}</span>}
    </Button>
  )
}
