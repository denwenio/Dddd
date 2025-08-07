import { DashboardShell } from "@/components/dashboard-shell"
import { HistoryDashboard } from "@/components/history-dashboard"

export default function HistoryPage() {
  return (
    <DashboardShell>
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Transaction History</h1>
          <p className="text-muted-foreground">View and analyze your past arbitrage transactions and performance.</p>
        </div>
        <HistoryDashboard />
      </div>
    </DashboardShell>
  )
}
