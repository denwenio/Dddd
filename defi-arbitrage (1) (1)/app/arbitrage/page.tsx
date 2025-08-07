import { DashboardShell } from "@/components/dashboard-shell"
import { ArbitrageTable } from "@/components/dashboard-content" // Corrected import
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Filter, RefreshCw, Play, Search } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useArbitrageContract } from "@/hooks/use-contract"

export default function ArbitragePage() {
  const { isConnected } = useArbitrageContract()

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Arbitrage Opportunities</h1>
          <p className="text-muted-foreground">Comprehensive list of all detected arbitrage paths across DEXs.</p>
        </div>

        <Card className="glassmorphism">
          <CardHeader>
            <CardTitle>All Arbitrage Opportunities</CardTitle>
            <CardDescription>Live opportunities detected across DEXs</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col sm:flex-row items-center justify-between mb-4 gap-2">
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <div className="relative flex-1">
                  <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search tokens..."
                    className="pl-8 w-full"
                  />
                </div>
                <Button variant="outline" size="sm">
                  <Filter className="mr-2 h-4 w-4" />
                  Filter
                </Button>
              </div>
              <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                <Button variant="outline" size="sm">
                  <RefreshCw className="mr-2 h-4 w-4" />
                  Refresh
                </Button>
                <Button size="sm" disabled={!isConnected}>
                  <Play className="mr-2 h-4 w-4" />
                  Execute Selected
                </Button>
              </div>
            </div>
            <ArbitrageTable extended onExecuteClick={() => {}} /> {/* Pass a dummy function for now */}
          </CardContent>
        </Card>
      </div>
    </DashboardShell>
  )
}
