"use client"

import { useState } from "react"
import { ArrowDown, ArrowUp, Calendar, Download, LineChart, PieChart, Wallet } from "lucide-react"
import { format } from "date-fns"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Calendar as CalendarComponent } from "@/components/ui/calendar"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts"

// Mock profit data
const profitData = [
  { date: "Jan 1", profit: 0.25, profitUsd: 500, gasUsed: 0.05 },
  { date: "Jan 2", profit: 0.32, profitUsd: 640, gasUsed: 0.06 },
  { date: "Jan 3", profit: 0.18, profitUsd: 360, gasUsed: 0.04 },
  { date: "Jan 4", profit: 0.42, profitUsd: 840, gasUsed: 0.07 },
  { date: "Jan 5", profit: 0.35, profitUsd: 700, gasUsed: 0.06 },
  { date: "Jan 6", profit: 0.28, profitUsd: 560, gasUsed: 0.05 },
  { date: "Jan 7", profit: 0.45, profitUsd: 900, gasUsed: 0.08 },
]

const strategyData = [
  { name: "Flash Loans", value: 45 },
  { name: "DEX Arbitrage", value: 30 },
  { name: "Sandwich", value: 15 },
  { name: "Liquidations", value: 10 },
]

const tokenData = [
  { name: "ETH", value: 40 },
  { name: "USDC", value: 25 },
  { name: "WBTC", value: 20 },
  { name: "DAI", value: 10 },
  { name: "Other", value: 5 },
]

const COLORS = ["#8884d8", "#82ca9d", "#ffc658", "#ff8042", "#0088fe"]

export function ProfitsDashboard() {
  const [dateRange, setDateRange] = useState<{
    from: Date | undefined
    to: Date | undefined
  }>({
    from: undefined,
    to: undefined,
  })

  // Calculate total profits
  const totalProfit = profitData.reduce((sum, item) => sum + item.profit, 0)
  const totalProfitUsd = profitData.reduce((sum, item) => sum + item.profitUsd, 0)
  const totalGasUsed = profitData.reduce((sum, item) => sum + item.gasUsed, 0)

  // Calculate daily average
  const dailyAvgProfit = totalProfit / profitData.length
  const dailyAvgProfitUsd = totalProfitUsd / profitData.length

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Profit (ETH)</CardTitle>
            <Wallet className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalProfit.toFixed(2)} ETH</div>
            <p className="text-xs text-muted-foreground">${totalProfitUsd.toFixed(2)}</p>
            <div className="mt-2 flex items-center text-sm text-green-500">
              <ArrowUp className="mr-1 h-4 w-4" />
              <span>+12.5% from last week</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Daily Average</CardTitle>
            <LineChart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{dailyAvgProfit.toFixed(2)} ETH</div>
            <p className="text-xs text-muted-foreground">${dailyAvgProfitUsd.toFixed(2)}</p>
            <div className="mt-2 flex items-center text-sm text-green-500">
              <ArrowUp className="mr-1 h-4 w-4" />
              <span>+5.2% from last week</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Gas Spent</CardTitle>
            <PieChart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalGasUsed.toFixed(2)} ETH</div>
            <p className="text-xs text-muted-foreground">${(totalGasUsed * 2000).toFixed(2)}</p>
            <div className="mt-2 flex items-center text-sm text-red-500">
              <ArrowDown className="mr-1 h-4 w-4" />
              <span>-3.1% from last week</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Net Profit Ratio</CardTitle>
            <LineChart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{(((totalProfit - totalGasUsed) / totalProfit) * 100).toFixed(1)}%</div>
            <p className="text-xs text-muted-foreground">After gas costs</p>
            <div className="mt-2 flex items-center text-sm text-green-500">
              <ArrowUp className="mr-1 h-4 w-4" />
              <span>+2.3% from last week</span>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="lg:col-span-5">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Profit Over Time</CardTitle>
              <CardDescription>Daily profit in ETH and USD</CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" size="sm" className="h-8">
                    <Calendar className="mr-2 h-4 w-4" />
                    {dateRange.from ? (
                      dateRange.to ? (
                        <>
                          {format(dateRange.from, "LLL dd")} - {format(dateRange.to, "LLL dd")}
                        </>
                      ) : (
                        format(dateRange.from, "LLL dd")
                      )
                    ) : (
                      "Date Range"
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="end">
                  <CalendarComponent
                    initialFocus
                    mode="range"
                    defaultMonth={new Date()}
                    selected={dateRange}
                    onSelect={setDateRange}
                    numberOfMonths={2}
                  />
                </PopoverContent>
              </Popover>

              <Select defaultValue="eth">
                <SelectTrigger className="h-8 w-[130px]">
                  <SelectValue placeholder="Currency" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="eth">ETH</SelectItem>
                  <SelectItem value="usd">USD</SelectItem>
                </SelectContent>
              </Select>

              <Button variant="outline" size="sm" className="h-8">
                <Download className="h-4 w-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={profitData}
                  margin={{
                    top: 10,
                    right: 30,
                    left: 0,
                    bottom: 0,
                  }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Area
                    type="monotone"
                    dataKey="profit"
                    name="Profit (ETH)"
                    stroke="#8884d8"
                    fill="#8884d8"
                    fillOpacity={0.3}
                  />
                  <Area
                    type="monotone"
                    dataKey="gasUsed"
                    name="Gas Used (ETH)"
                    stroke="#82ca9d"
                    fill="#82ca9d"
                    fillOpacity={0.3}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Profit by Strategy</CardTitle>
            <CardDescription>Distribution of profits by strategy</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <RechartsPieChart>
                  <Pie
                    data={strategyData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {strategyData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </RechartsPieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="summary">
        <TabsList className="grid w-full grid-cols-3 md:w-auto">
          <TabsTrigger value="summary">Summary</TabsTrigger>
          <TabsTrigger value="tokens">By Token</TabsTrigger>
          <TabsTrigger value="exchanges">By Exchange</TabsTrigger>
        </TabsList>

        <TabsContent value="summary" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Profit Summary</CardTitle>
              <CardDescription>Detailed breakdown of your arbitrage profits</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <h3 className="mb-4 text-lg font-medium">Top Performing Days</h3>
                  <div className="space-y-2">
                    {profitData
                      .sort((a, b) => b.profit - a.profit)
                      .slice(0, 3)
                      .map((day, i) => (
                        <div key={i} className="flex items-center justify-between rounded-lg border p-3">
                          <div>
                            <div className="font-medium">{day.date}</div>
                            <div className="text-sm text-muted-foreground">Gas: {day.gasUsed} ETH</div>
                          </div>
                          <div className="text-right">
                            <div className="font-bold text-green-500">+{day.profit} ETH</div>
                            <div className="text-sm text-muted-foreground">${day.profitUsd}</div>
                          </div>
                        </div>
                      ))}
                  </div>
                </div>

                <div>
                  <h3 className="mb-4 text-lg font-medium">Profit by Token</h3>
                  <div className="h-[200px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={tokenData}
                        margin={{
                          top: 5,
                          right: 30,
                          left: 20,
                          bottom: 5,
                        }}
                      >
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" />
                        <YAxis />
                        <Tooltip />
                        <Bar dataKey="value" name="Profit %" fill="#8884d8" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="tokens" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Profit by Token</CardTitle>
              <CardDescription>Breakdown of profits by token pairs</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Token Pair</TableHead>
                    <TableHead>Trades</TableHead>
                    <TableHead>Volume</TableHead>
                    <TableHead>Avg. Profit</TableHead>
                    <TableHead>Total Profit</TableHead>
                    <TableHead>Success Rate</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow>
                    <TableCell>ETH/USDC</TableCell>
                    <TableCell>42</TableCell>
                    <TableCell>120.5 ETH</TableCell>
                    <TableCell>0.08 ETH</TableCell>
                    <TableCell className="font-medium text-green-500">3.36 ETH</TableCell>
                    <TableCell>95%</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>ETH/WBTC</TableCell>
                    <TableCell>28</TableCell>
                    <TableCell>85.2 ETH</TableCell>
                    <TableCell>0.06 ETH</TableCell>
                    <TableCell className="font-medium text-green-500">1.68 ETH</TableCell>
                    <TableCell>89%</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>ETH/DAI</TableCell>
                    <TableCell>35</TableCell>
                    <TableCell>92.8 ETH</TableCell>
                    <TableCell>0.05 ETH</TableCell>
                    <TableCell className="font-medium text-green-500">1.75 ETH</TableCell>
                    <TableCell>91%</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>WBTC/USDC</TableCell>
                    <TableCell>22</TableCell>
                    <TableCell>65.3 ETH</TableCell>
                    <TableCell>0.07 ETH</TableCell>
                    <TableCell className="font-medium text-green-500">1.54 ETH</TableCell>
                    <TableCell>86%</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>ETH/LINK</TableCell>
                    <TableCell>18</TableCell>
                    <TableCell>45.2 ETH</TableCell>
                    <TableCell>0.04 ETH</TableCell>
                    <TableCell className="font-medium text-green-500">0.72 ETH</TableCell>
                    <TableCell>83%</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="exchanges" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Profit by Exchange</CardTitle>
              <CardDescription>Breakdown of profits by exchange</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Exchange</TableHead>
                    <TableHead>Trades</TableHead>
                    <TableHead>Volume</TableHead>
                    <TableHead>Avg. Profit</TableHead>
                    <TableHead>Total Profit</TableHead>
                    <TableHead>Success Rate</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow>
                    <TableCell>Uniswap</TableCell>
                    <TableCell>65</TableCell>
                    <TableCell>185.2 ETH</TableCell>
                    <TableCell>0.07 ETH</TableCell>
                    <TableCell className="font-medium text-green-500">4.55 ETH</TableCell>
                    <TableCell>93%</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>SushiSwap</TableCell>
                    <TableCell>48</TableCell>
                    <TableCell>120.5 ETH</TableCell>
                    <TableCell>0.06 ETH</TableCell>
                    <TableCell className="font-medium text-green-500">2.88 ETH</TableCell>
                    <TableCell>90%</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>Curve</TableCell>
                    <TableCell>32</TableCell>
                    <TableCell>95.8 ETH</TableCell>
                    <TableCell>0.08 ETH</TableCell>
                    <TableCell className="font-medium text-green-500">2.56 ETH</TableCell>
                    <TableCell>94%</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>Balancer</TableCell>
                    <TableCell>25</TableCell>
                    <TableCell>75.3 ETH</TableCell>
                    <TableCell>0.05 ETH</TableCell>
                    <TableCell className="font-medium text-green-500">1.25 ETH</TableCell>
                    <TableCell>88%</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>1inch</TableCell>
                    <TableCell>18</TableCell>
                    <TableCell>55.2 ETH</TableCell>
                    <TableCell>0.04 ETH</TableCell>
                    <TableCell className="font-medium text-green-500">0.72 ETH</TableCell>
                    <TableCell>85%</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
