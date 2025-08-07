import { DashboardShell } from "@/components/dashboard-shell"
import { MempoolFeed } from "@/components/mempool-feed"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { RefreshCw, Filter, Search } from 'lucide-react'
import { Input } from "@/components/ui/input"

export default function MempoolPage() {
  return (
    <DashboardShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Mempool Activity</h1>
          <p className="text-muted-foreground">Real-time monitoring of pending transactions and potential arbitrage opportunities.</p>
        </div>

        <Card className="glassmorphism">
          <CardHeader>
            <CardTitle>Live Mempool Feed</CardTitle>
            <CardDescription>Incoming transactions and their associated details.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col sm:flex-row items-center justify-between mb-4 gap-2">
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <div className="relative flex-1">
                  <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search transactions..."
                    className="pl-8 w-full"
                  />
                </div>
                <Button variant="outline" size="sm">
                  <Filter className="mr-2 h-4 w-4" />
                  Filter
                </Button>
              </div>
              <Button variant="outline" size="sm">
                <RefreshCw className="mr-2 h-4 w-4" />
                Refresh
              </Button>
            </div>
            <MempoolFeed />
          </CardContent>
        </Card>
      </div>
    </DashboardShell>
  )
}
