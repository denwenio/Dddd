import { DashboardShell } from "@/components/dashboard-shell"
import { StrategyBuilder } from "@/components/strategy-builder"

export default function StrategyPage() {
  return (
    <DashboardShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Strategy Builder</h1>
          <p className="text-muted-foreground">Create and manage automated arbitrage strategies.</p>
        </div>
        <StrategyBuilder />
      </div>
    </DashboardShell>
  )
}
