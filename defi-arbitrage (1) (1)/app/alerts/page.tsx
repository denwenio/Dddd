import { DashboardShell } from "@/components/dashboard-shell"
import { AlertsDashboard } from "@/components/alerts-dashboard"

export default function AlertsPage() {
  return (
    <DashboardShell>
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Arbitrage Alerts</h1>
          <p className="text-muted-foreground">
            Configure and manage alerts for arbitrage opportunities and market conditions.
          </p>
        </div>
        <AlertsDashboard />
      </div>
    </DashboardShell>
  )
}
