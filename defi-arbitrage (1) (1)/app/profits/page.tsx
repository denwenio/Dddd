import { DashboardShell } from "@/components/dashboard-shell"
import { ProfitsDashboard } from "@/components/profits-dashboard"

export default function ProfitsPage() {
  return (
    <DashboardShell>
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Profit Analytics</h1>
          <p className="text-muted-foreground">
            Track and analyze your arbitrage profits across different time periods and strategies.
          </p>
        </div>
        <ProfitsDashboard />
      </div>
    </DashboardShell>
  )
}
