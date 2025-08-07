"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { Calendar, ChevronDown, Download, Info } from "lucide-react"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { Badge } from "@/components/ui/badge"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Calendar as CalendarComponent } from "@/components/ui/calendar"
import { format } from "date-fns"
import {
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend,
  Area,
  AreaChart,
} from "recharts"

// Generate historical simulation data
const generateHistoricalData = (days: number, volatility: "low" | "medium" | "high" = "medium") => {
  const data = []
  const volatilityFactor = volatility === "low" ? 0.5 : volatility === "high" ? 2 : 1

  // Base values
  let expectedProfit = 0.4 // 0.4%
  let actualProfit = 0.35 // 0.35%
  let gasPrice = 50 // Gwei

  // Start date
  const startDate = new Date()
  startDate.setDate(startDate.getDate() - days)

  for (let i = 0; i < days; i++) {
    const date = new Date(startDate)
    date.setDate(date.getDate() + i)

    // Add some randomness to the values
    const dailyVolatility = (Math.random() * 0.2 - 0.1) * volatilityFactor
    const gasDailyChange = (Math.random() * 10 - 5) * volatilityFactor

    expectedProfit = Math.max(0.1, expectedProfit + dailyVolatility)
    actualProfit = Math.max(0.05, Math.min(expectedProfit, actualProfit + dailyVolatility * 0.8))
    gasPrice = Math.max(20, gasPrice + gasDailyChange)

    // Add some market events
    let event = null
    if (Math.random() > 0.9) {
      const events = [
        "ETH price spike",
        "High network congestion",
        "DEX liquidity change",
        "Flash crash",
        "Protocol upgrade",
      ]
      event = events[Math.floor(Math.random() * events.length)]

      // Exaggerate the effect of the event
      if (event === "ETH price spike" || event === "Flash crash") {
        expectedProfit *= 1.5
        actualProfit *= 1.3
      } else if (event === "High network congestion") {
        gasPrice *= 1.5
        actualProfit *= 0.7
      }
    }

    data.push({
      date: format(date, "MMM dd"),
      rawDate: date,
      expectedProfit: Number.parseFloat(expectedProfit.toFixed(2)),
      actualProfit: Number.parseFloat(actualProfit.toFixed(2)),
      profitDifference: Number.parseFloat((expectedProfit - actualProfit).toFixed(2)),
      gasPrice: Math.round(gasPrice),
      executionSuccess: Math.random() > 0.1, // 90% success rate
      event,
    })
  }

  return data
}

export function HistoricalSimulationChart() {
  const [dateRange, setDateRange] = useState<"7d" | "30d" | "90d">("30d")
  const [path, setPath] = useState<string>("all")
  const [date, setDate] = useState<Date | undefined>(new Date())
  const [chartType, setChartType] = useState<"profit" | "gas" | "accuracy">("profit")

  // Generate data based on selected range
  const days = dateRange === "7d" ? 7 : dateRange === "30d" ? 30 : 90
  const data = generateHistoricalData(days)

  // Calculate statistics
  const avgExpectedProfit = data.reduce((sum, item) => sum + item.expectedProfit, 0) / data.length
  const avgActualProfit = data.reduce((sum, item) => sum + item.actualProfit, 0) / data.length
  const avgGasPrice = data.reduce((sum, item) => sum + item.gasPrice, 0) / data.length
  const successRate = (data.filter((item) => item.executionSuccess).length / data.length) * 100
  const accuracy = (avgActualProfit / avgExpectedProfit) * 100

  // Format percentage
  const formatPercent = (value: number) => {
    return `${value.toFixed(2)}%`
  }

  // Custom tooltip for charts
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-background border rounded-md p-2 shadow-md text-sm">
          <p className="font-medium">{label}</p>
          {payload.map((entry: any, index: number) => (
            <div key={`tooltip-${index}`} className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: entry.color }} />
              <span>{entry.name}: </span>
              <span className="font-medium">
                {entry.name.includes("Profit") ? formatPercent(entry.value) : entry.value}
              </span>
            </div>
          ))}
          {payload[0].payload.event && (
            <div className="mt-1 pt-1 border-t">
              <Badge variant="outline" className="bg-primary/10 text-primary">
                {payload[0].payload.event}
              </Badge>
            </div>
          )}
        </div>
      )
    }
    return null
  }

  return (
    <Card className="glassmorphism">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <div>
          <CardTitle>Historical Simulation Performance</CardTitle>
          <CardDescription>Compare expected vs. actual profits over time</CardDescription>
        </div>
        <div className="flex items-center gap-2">
          <Tabs value={chartType} onValueChange={(value) => setChartType(value as any)}>
            <TabsList>
              <TabsTrigger value="profit">Profit</TabsTrigger>
              <TabsTrigger value="gas">Gas</TabsTrigger>
              <TabsTrigger value="accuracy">Accuracy</TabsTrigger>
            </TabsList>
          </Tabs>
          <Button variant="outline" size="icon">
            <Download className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-col sm:flex-row justify-between gap-2">
          <div className="flex items-center gap-2">
            <Select value={dateRange} onValueChange={(value) => setDateRange(value as any)}>
              <SelectTrigger className="w-[120px]">
                <SelectValue placeholder="Time Range" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7d">Last 7 days</SelectItem>
                <SelectItem value="30d">Last 30 days</SelectItem>
                <SelectItem value="90d">Last 90 days</SelectItem>
              </SelectContent>
            </Select>

            <Select value={path} onValueChange={setPath}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Select path" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Paths</SelectItem>
                <SelectItem value="eth_usdt">ETH-USDT Simple Swap</SelectItem>
                <SelectItem value="wbtc_usdc_eth">WBTC-USDC-ETH Triangle</SelectItem>
                <SelectItem value="link_eth">LINK-ETH Direct</SelectItem>
                <SelectItem value="stablecoin">Stablecoin Arbitrage</SelectItem>
              </SelectContent>
            </Select>

            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" size="sm" className="h-9 gap-1">
                  <Calendar className="h-4 w-4" />
                  {date ? format(date, "MMM dd, yyyy") : "Pick a date"}
                  <ChevronDown className="h-4 w-4 opacity-50" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <CalendarComponent mode="single" selected={date} onSelect={setDate} initialFocus />
              </PopoverContent>
            </Popover>
          </div>

          <div className="flex items-center gap-2">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <div className="flex items-center gap-1 text-sm">
                    <div className="w-3 h-3 rounded-full bg-primary" />
                    <span>Expected</span>
                  </div>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Profit predicted by simulation</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>

            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <div className="flex items-center gap-1 text-sm">
                    <div className="w-3 h-3 rounded-full bg-green-500" />
                    <span>Actual</span>
                  </div>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Actual profit from execution</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>

            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <div className="flex items-center gap-1 text-sm">
                    <div className="w-3 h-3 rounded-full bg-amber-500" />
                    <span>Gas</span>
                  </div>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Gas price in Gwei</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="bg-background/30">
            <CardContent className="p-4">
              <div className="text-sm text-muted-foreground">Avg. Expected Profit</div>
              <div className="text-2xl font-bold text-primary">{formatPercent(avgExpectedProfit)}</div>
            </CardContent>
          </Card>

          <Card className="bg-background/30">
            <CardContent className="p-4">
              <div className="text-sm text-muted-foreground">Avg. Actual Profit</div>
              <div className="text-2xl font-bold text-green-500">{formatPercent(avgActualProfit)}</div>
            </CardContent>
          </Card>

          <Card className="bg-background/30">
            <CardContent className="p-4">
              <div className="text-sm text-muted-foreground">Simulation Accuracy</div>
              <div className="text-2xl font-bold">{accuracy.toFixed(1)}%</div>
            </CardContent>
          </Card>

          <Card className="bg-background/30">
            <CardContent className="p-4">
              <div className="text-sm text-muted-foreground">Execution Success Rate</div>
              <div className="text-2xl font-bold">{successRate.toFixed(1)}%</div>
            </CardContent>
          </Card>
        </div>

        <div className="h-[350px] mt-4">
          {chartType === "profit" && (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                <XAxis dataKey="date" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis
                  stroke="#888888"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(value) => `${value}%`}
                />
                <RechartsTooltip content={<CustomTooltip />} />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="expectedProfit"
                  name="Expected Profit"
                  stroke="#9a55ff"
                  strokeWidth={2}
                  dot={false}
                  activeDot={{ r: 6, fill: "#9a55ff" }}
                />
                <Line
                  type="monotone"
                  dataKey="actualProfit"
                  name="Actual Profit"
                  stroke="#10b981"
                  strokeWidth={2}
                  dot={false}
                  activeDot={{ r: 6, fill: "#10b981" }}
                />
              </LineChart>
            </ResponsiveContainer>
          )}

          {chartType === "gas" && (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                <XAxis dataKey="date" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis
                  stroke="#888888"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(value) => `${value} Gwei`}
                />
                <RechartsTooltip content={<CustomTooltip />} />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="gasPrice"
                  name="Gas Price"
                  stroke="#f59e0b"
                  strokeWidth={2}
                  dot={false}
                  activeDot={{ r: 6, fill: "#f59e0b" }}
                />
                <Line
                  type="monotone"
                  dataKey="actualProfit"
                  name="Actual Profit"
                  stroke="#10b981"
                  strokeWidth={2}
                  dot={false}
                  activeDot={{ r: 6, fill: "#10b981" }}
                  yAxisId={1}
                  opacity={0.5}
                />
              </LineChart>
            </ResponsiveContainer>
          )}

          {chartType === "accuracy" && (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                <XAxis dataKey="date" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis
                  stroke="#888888"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(value) => `${value}%`}
                />
                <RechartsTooltip content={<CustomTooltip />} />
                <Legend />
                <Area
                  type="monotone"
                  dataKey="profitDifference"
                  name="Simulation Error"
                  fill="#f43f5e"
                  fillOpacity={0.2}
                  stroke="#f43f5e"
                  strokeWidth={1}
                />
                <Line
                  type="monotone"
                  dataKey="expectedProfit"
                  name="Expected Profit"
                  stroke="#9a55ff"
                  strokeWidth={2}
                  dot={false}
                />
                <Line
                  type="monotone"
                  dataKey="actualProfit"
                  name="Actual Profit"
                  stroke="#10b981"
                  strokeWidth={2}
                  dot={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="rounded-md border p-4 bg-background/30">
          <div className="flex items-start gap-2">
            <Info className="h-5 w-5 text-primary mt-0.5" />
            <div>
              <h4 className="font-medium">Simulation Insights</h4>
              <p className="text-sm text-muted-foreground mt-1">
                {chartType === "profit" ? (
                  <>
                    Historical data shows that actual profits are typically <strong>{accuracy.toFixed(0)}%</strong> of
                    expected profits. The largest discrepancies occur during periods of high market volatility and
                    network congestion. Consider adjusting your simulation parameters to account for this difference.
                  </>
                ) : chartType === "gas" ? (
                  <>
                    Gas prices have averaged <strong>{avgGasPrice.toFixed(0)} Gwei</strong> over this period, with
                    significant spikes during network congestion events. Higher gas prices directly impact
                    profitability, with a<strong> {(100 - accuracy).toFixed(0)}%</strong> reduction in expected profits
                    during high gas periods.
                  </>
                ) : (
                  <>
                    Simulation accuracy has been <strong>{accuracy.toFixed(1)}%</strong> over this period. The most
                    accurate simulations occur during periods of low volatility. Consider using more conservative
                    estimates during high volatility periods to improve accuracy.
                  </>
                )}
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
