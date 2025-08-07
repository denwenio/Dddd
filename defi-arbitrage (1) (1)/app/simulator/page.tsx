import { ProfitSimulator } from "@/components/profit-simulator"
import { RealTimePriceFeed } from "@/components/real-time-price-feed"
import { HistoricalSimulationChart } from "@/components/historical-simulation-chart"
import { BatchSimulation } from "@/components/batch-simulation"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export default function SimulatorPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Arbitrage Profit Simulator</h1>
        <p className="text-muted-foreground">Visualize and compare expected profits across different arbitrage paths</p>
      </div>

      <Tabs defaultValue="simulator" className="space-y-6">
        <TabsList>
          <TabsTrigger value="simulator">Single Path Simulator</TabsTrigger>
          <TabsTrigger value="batch">Batch Simulation</TabsTrigger>
          <TabsTrigger value="historical">Historical Analysis</TabsTrigger>
          <TabsTrigger value="market">Market Data</TabsTrigger>
        </TabsList>

        <TabsContent value="simulator">
          <ProfitSimulator />
        </TabsContent>

        <TabsContent value="batch">
          <BatchSimulation />
        </TabsContent>

        <TabsContent value="historical">
          <HistoricalSimulationChart />
        </TabsContent>

        <TabsContent value="market">
          <RealTimePriceFeed />
        </TabsContent>
      </Tabs>
    </div>
  )
}
