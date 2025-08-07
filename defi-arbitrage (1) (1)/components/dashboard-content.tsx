"use client"

import { useState } from "react"
import { ArrowDown, ArrowRight, ArrowUp, ChevronDown, ChevronUp, Clock, ExternalLink, Filter, Info, Maximize2, MoreHorizontal, Play, RefreshCw, Search } from 'lucide-react'
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogTrigger, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { ProfitChart } from "@/components/profit-chart"
import { PriceDiscrepancyChart } from "@/components/price-discrepancy-chart"
import { MempoolFeed } from "@/components/mempool-feed"
import { Settings } from "@/components/settings"
import { ContractStatus } from "@/components/contract-status"
import { ArbitrageExecution } from "@/components/arbitrage-execution"
import { useArbitrageContract } from "@/hooks/use-contract"

export function DashboardContent() {
  const [activeTab, setActiveTab] = useState("overview")
  const [selectedOpportunity, setSelectedOpportunity] = useState<any | null>(null)
  const [isExecutionDialogOpen, setIsExecutionDialogOpen] = useState(false)

  const { isConnected } = useArbitrageContract()

  const handleExecuteClick = (opportunity: any) => {
    setSelectedOpportunity(opportunity)
    setIsExecutionDialogOpen(true)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground">Monitor and execute arbitrage opportunities across DEXs</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="h-8">
            <RefreshCw className="mr-2 h-3.5 w-3.5" />
            Refresh
          </Button>
          <Button size="sm" className="h-8" disabled={!isConnected}>
            <Play className="mr-2 h-3.5 w-3.5" />
            Auto-Execute
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          title="Active Opportunities"
          value="12"
          change="+3"
          trend="up"
          description="Current arbitrage paths"
        />
        <MetricCard title="24h Profit" value="$1,245.32" change="+12.5%" trend="up" description="From 32 executions" />
        <MetricCard title="Avg. Profit/Trade" value="$38.92" change="-2.3%" trend="down" description="Last 24 hours" />
        <MetricCard title="Gas Spent" value="$215.67" change="+5.2%" trend="up" description="Last 24 hours" />
      </div>

      <Tabs defaultValue="overview" className="space-y-4" onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="opportunities">Opportunities</TabsTrigger>
          <TabsTrigger value="executions">Executions</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
            <div className="md:col-span-2 lg:col-span-5">
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                <Card className="col-span-2 glassmorphism">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Profit History</CardTitle>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem>Last 24 hours</DropdownMenuItem>
                        <DropdownMenuItem>Last 7 days</DropdownMenuItem>
                        <DropdownMenuItem>Last 30 days</DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem>Download CSV</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </CardHeader>
                  <CardContent className="pt-2">
                    <ProfitChart />
                  </CardContent>
                </Card>
                <Card className="glassmorphism">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Mempool Activity</CardTitle>
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <Maximize2 className="h-4 w-4" />
                    </Button>
                  </CardHeader>
                  <CardContent className="pt-2">
                    <MempoolFeed />
                  </CardContent>
                </Card>
              </div>
            </div>

            <div className="md:col-span-2 lg:col-span-2">
              <ContractStatus />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
            <Card className="col-span-4 glassmorphism">
              <CardHeader>
                <CardTitle>Recent Arbitrage Opportunities</CardTitle>
                <CardDescription>Live opportunities detected across DEXs</CardDescription>
              </CardHeader>
              <CardContent>
                <ArbitrageTable onExecuteClick={handleExecuteClick} />
              </CardContent>
            </Card>
            <Card className="col-span-3 glassmorphism">
              <CardHeader>
                <CardTitle>Price Discrepancies</CardTitle>
                <CardDescription>Largest price differences between DEXs</CardDescription>
              </CardHeader>
              <CardContent>
                <PriceDiscrepancyChart />
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="opportunities" className="space-y-4">
          <Card className="glassmorphism">
            <CardHeader>
              <CardTitle>All Arbitrage Opportunities</CardTitle>
              <CardDescription>Comprehensive list of all detected arbitrage paths</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Input
                    placeholder="Search tokens..."
                    className="w-[250px]"
                    prefix={<Search className="h-4 w-4 text-muted-foreground" />}
                  />
                  <Button variant="outline" size="sm">
                    <Filter className="mr-2 h-4 w-4" />
                    Filter
                  </Button>
                </div>
                <div className="flex items-center gap-2">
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
              <ArbitrageTable extended onExecuteClick={handleExecuteClick} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="executions" className="space-y-4">
          <Card className="glassmorphism">
            <CardHeader>
              <CardTitle>Execution History</CardTitle>
              <CardDescription>Record of all executed arbitrage trades</CardDescription>
            </CardHeader>
            <CardContent>
              <ExecutionsTable />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card className="glassmorphism">
              <CardHeader>
                <CardTitle>Profit Analytics</CardTitle>
                <CardDescription>Detailed breakdown of profits and performance</CardDescription>
              </CardHeader>
              <CardContent>
                <ProfitChart />
              </CardContent>
            </Card>
            <Card className="glassmorphism">
              <CardHeader>
                <CardTitle>DEX Performance</CardTitle>
                <CardDescription>Comparison of DEX profitability and volume</CardDescription>
              </CardHeader>
              <CardContent>
                <DexPerformanceTable />
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="settings">
          <Settings />
        </TabsContent>
      </Tabs>

      {/* Execution Dialog */}
      <Dialog open={isExecutionDialogOpen} onOpenChange={setIsExecutionDialogOpen}>
        <DialogContent className="sm:max-w-md">
          {selectedOpportunity && (
            <ArbitrageExecution opportunity={selectedOpportunity} onClose={() => setIsExecutionDialogOpen(false)} />
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

interface MetricCardProps {
  title: string
  value: string
  change: string
  trend: "up" | "down" | "neutral"
  description: string
}

function MetricCard({ title, value, change, trend, description }: MetricCardProps) {
  return (
    <Card className="glassmorphism">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <div
          className={`rounded-full p-1 ${
            trend === "up"
              ? "bg-green-500/20 text-green-500"
              : trend === "down"
                ? "bg-red-500/20 text-red-500"
                : "bg-gray-500/20 text-gray-500"
          }`}
        >
          {trend === "up" ? (
            <ArrowUp className="h-4 w-4" />
          ) : trend === "down" ? (
            <ArrowDown className="h-4 w-4" />
          ) : (
            <ArrowRight className="h-4 w-4" />
          )}
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        <p className="text-xs text-muted-foreground">{description}</p>
        <div
          className={`flex items-center text-xs ${
            trend === "up" ? "text-green-500" : trend === "down" ? "text-red-500" : "text-gray-500"
          }`}
        >
          {trend === "up" ? (
            <ChevronUp className="h-3 w-3 mr-1" />
          ) : trend === "down" ? (
            <ChevronDown className="h-3 w-3 mr-1" />
          ) : null}
          {change}
        </div>
      </CardContent>
    </Card>
  )
}

export function ArbitrageTable({
  extended = false,
  onExecuteClick,
}: { extended?: boolean; onExecuteClick?: (opportunity: any) => void }) {
  const { isConnected } = useArbitrageContract()

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Pair</TableHead>
            <TableHead>Route</TableHead>
            <TableHead>Profit</TableHead>
            <TableHead>Required</TableHead>
            {extended && <TableHead>Price Impact</TableHead>}
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Action</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {arbitrageData.slice(0, extended ? undefined : 5).map((item) => (
            <TableRow key={item.id}>
              <TableCell className="font-medium">
                <div className="flex items-center">{item.pair}</div>
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-1 text-xs">
                  <Badge variant="outline">{item.sourceExchange}</Badge>
                  <ArrowRight className="h-3 w-3" />
                  <Badge variant="outline">{item.targetExchange}</Badge>
                </div>
              </TableCell>
              <TableCell>
                <div className="text-green-500 font-medium">${item.profit}</div>
                <div className="text-xs text-muted-foreground">{item.profitPercent}%</div>
              </TableCell>
              <TableCell>${item.requiredCapital}</TableCell>
              {extended && (
                <TableCell>
                  <div className="flex items-center">
                    <span className={item.priceImpact > 2 ? "text-amber-500" : "text-green-500"}>
                      {item.priceImpact}%
                    </span>
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Info className="h-3 w-3 ml-1 text-muted-foreground" />
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>Estimated price impact on execution</p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </div>
                </TableCell>
              )}
              <TableCell>
                <Badge
                  variant={item.status === "Ready" ? "default" : item.status === "Executing" ? "secondary" : "outline"}
                  className={
                    item.status === "Ready"
                      ? "bg-green-500/20 text-green-500 hover:bg-green-500/30"
                      : item.status === "Executing"
                        ? "bg-amber-500/20 text-amber-500 hover:bg-amber-500/30"
                        : ""
                  }
                >
                  {item.status}
                </Badge>
              </TableCell>
              <TableCell className="text-right">
                <Dialog>
                  <DialogTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <Maximize2 className="h-4 w-4" />
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                      <DialogTitle>Execute Arbitrage</DialogTitle>
                      <DialogDescription>
                        Review and execute the selected arbitrage opportunity
                      </DialogDescription>
                    </DialogHeader>
                    <ArbitrageExecution opportunity={item} onClose={() => {}} />
                  </DialogContent>
                </Dialog>
                {extended && (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 ml-1"
                    disabled={!isConnected}
                    onClick={() => onExecuteClick && onExecuteClick(item)}
                  >
                    <Play className="h-4 w-4" />
                  </Button>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}

function ExecutionsTable() {
  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Time</TableHead>
            <TableHead>Pair</TableHead>
            <TableHead>Route</TableHead>
            <TableHead>Profit</TableHead>
            <TableHead>Gas Used</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Tx</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {executionsData.map((item) => (
            <TableRow key={item.id}>
              <TableCell>
                <div className="flex items-center gap-2">
                  <Clock className="h-3 w-3 text-muted-foreground" />
                  <span>{item.time}</span>
                </div>
              </TableCell>
              <TableCell className="font-medium">{item.pair}</TableCell>
              <TableCell>
                <div className="flex items-center gap-1 text-xs">
                  <Badge variant="outline">{item.sourceExchange}</Badge>
                  <ArrowRight className="h-3 w-3" />
                  <Badge variant="outline">{item.targetExchange}</Badge>
                </div>
              </TableCell>
              <TableCell>
                <div className={item.profit > 0 ? "text-green-500" : "text-red-500"}>
                  ${item.profit > 0 ? item.profit : -item.profit}
                </div>
              </TableCell>
              <TableCell>${item.gasUsed}</TableCell>
              <TableCell>
                <Badge
                  variant={item.status === "Success" ? "default" : item.status === "Failed" ? "destructive" : "outline"}
                  className={
                    item.status === "Success"
                      ? "bg-green-500/20 text-green-500 hover:bg-green-500/30"
                      : item.status === "Failed"
                        ? "bg-red-500/20 text-red-500 hover:bg-red-500/30"
                        : ""
                  }
                >
                  {item.status}
                </Badge>
              </TableCell>
              <TableCell className="text-right">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  onClick={() => window.open(`https://etherscan.io/tx/${item.txHash}`, "_blank")}
                >
                  <ExternalLink className="h-4 w-4" />
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}

function DexPerformanceTable() {
  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>DEX</TableHead>
            <TableHead>Opportunities</TableHead>
            <TableHead>Success Rate</TableHead>
            <TableHead>Avg. Profit</TableHead>
            <TableHead>Total Profit</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {dexPerformanceData.map((item) => (
            <TableRow key={item.dex}>
              <TableCell className="font-medium">{item.dex}</TableCell>
              <TableCell>{item.opportunities}</TableCell>
              <TableCell>
                <div className="flex items-center gap-2">
                  <Progress value={item.successRate} className="h-2 w-16" />
                  <span>{item.successRate}%</span>
                </div>
              </TableCell>
              <TableCell>${item.avgProfit}</TableCell>
              <TableCell className="text-green-500">${item.totalProfit}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}

// Sample data
const arbitrageData = [
  {
    id: 1,
    pair: "ETH/USDT",
    sourceExchange: "Uniswap V3",
    targetExchange: "SushiSwap",
    profit: 42.56,
    profitPercent: 0.32,
    requiredCapital: "13,250",
    priceImpact: 0.8,
    status: "Ready",
    buyPrice: 3245.67,
    sellPrice: 3256.89,
    gasEstimate: 12.45,
  },
  {
    id: 2,
    pair: "WBTC/USDC",
    sourceExchange: "Curve",
    targetExchange: "Balancer",
    profit: 128.34,
    profitPercent: 0.21,
    requiredCapital: "61,200",
    priceImpact: 1.2,
    status: "Ready",
    buyPrice: 62345.67,
    sellPrice: 62478.89,
    gasEstimate: 18.75,
  },
  {
    id: 3,
    pair: "LINK/ETH",
    sourceExchange: "SushiSwap",
    targetExchange: "Uniswap V2",
    profit: 18.92,
    profitPercent: 0.45,
    requiredCapital: "4,200",
    priceImpact: 0.5,
    status: "Executing",
    buyPrice: 0.00425,
    sellPrice: 0.00427,
    gasEstimate: 9.35,
  },
  {
    id: 4,
    pair: "UNI/USDT",
    sourceExchange: "DODO",
    targetExchange: "Uniswap V3",
    profit: 35.67,
    profitPercent: 0.28,
    requiredCapital: "12,750",
    priceImpact: 1.8,
    status: "Ready",
    buyPrice: 5.67,
    sellPrice: 5.69,
    gasEstimate: 11.25,
  },
  {
    id: 5,
    pair: "AAVE/ETH",
    sourceExchange: "Balancer",
    targetExchange: "Curve",
    profit: 52.18,
    profitPercent: 0.38,
    requiredCapital: "13,800",
    priceImpact: 0.9,
    status: "Ready",
    buyPrice: 0.0345,
    sellPrice: 0.0348,
    gasEstimate: 14.85,
  },
  {
    id: 6,
    pair: "SUSHI/USDC",
    sourceExchange: "Uniswap V2",
    targetExchange: "SushiSwap",
    profit: 15.23,
    profitPercent: 0.25,
    requiredCapital: "6,100",
    priceImpact: 2.1,
    status: "Ready",
    buyPrice: 1.23,
    sellPrice: 1.24,
    gasEstimate: 8.95,
  },
  {
    id: 7,
    pair: "COMP/ETH",
    sourceExchange: "Uniswap V3",
    targetExchange: "DODO",
    profit: 28.76,
    profitPercent: 0.31,
    requiredCapital: "9,250",
    priceImpact: 1.4,
    status: "Ready",
    buyPrice: 0.0178,
    sellPrice: 0.0179,
    gasEstimate: 10.35,
  },
]

const executionsData = [
  {
    id: 1,
    time: "2 mins ago",
    pair: "ETH/USDT",
    sourceExchange: "Uniswap V3",
    targetExchange: "SushiSwap",
    profit: 42.56,
    gasUsed: 12.45,
    status: "Success",
    txHash: "0x1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b",
  },
  {
    id: 2,
    time: "15 mins ago",
    pair: "WBTC/USDC",
    sourceExchange: "Curve",
    targetExchange: "Balancer",
    profit: 128.34,
    gasUsed: 18.75,
    status: "Success",
    txHash: "0x2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b3",
  },
  {
    id: 3,
    time: "32 mins ago",
    pair: "LINK/ETH",
    sourceExchange: "SushiSwap",
    targetExchange: "Uniswap V2",
    profit: -8.92,
    gasUsed: 9.35,
    status: "Failed",
    txHash: "0x3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b3c4",
  },
  {
    id: 4,
    time: "1 hour ago",
    pair: "UNI/USDT",
    sourceExchange: "DODO",
    targetExchange: "Uniswap V3",
    profit: 35.67,
    gasUsed: 11.25,
    status: "Success",
    txHash: "0x4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b3c4d5",
  },
  {
    id: 5,
    time: "2 hours ago",
    pair: "AAVE/ETH",
    sourceExchange: "Balancer",
    targetExchange: "Curve",
    profit: 52.18,
    gasUsed: 14.85,
    status: "Success",
    txHash: "0x5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6",
  },
]

const dexPerformanceData = [
  {
    dex: "Uniswap V3",
    opportunities: 156,
    successRate: 92,
    avgProfit: 38.45,
    totalProfit: 5498.76,
  },
  {
    dex: "SushiSwap",
    opportunities: 124,
    successRate: 88,
    avgProfit: 32.18,
    totalProfit: 3512.42,
  },
  {
    dex: "Curve",
    opportunities: 98,
    successRate: 95,
    avgProfit: 45.67,
    totalProfit: 4245.89,
  },
  {
    dex: "Balancer",
    opportunities: 87,
    successRate: 86,
    avgProfit: 29.34,
    totalProfit: 2187.65,
  },
  {
    dex: "DODO",
    opportunities: 65,
    successRate: 82,
    avgProfit: 26.78,
    totalProfit: 1425.32,
  },
]
