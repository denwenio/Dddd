"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Progress } from "@/components/ui/progress"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { BarChart, Download, HelpCircle, Play, Plus, RefreshCw, Save, Trash, Upload, Info } from "lucide-react"
import {
  Bar,
  BarChart as RechartsBarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
} from "recharts"

// Sample paths for batch simulation
const samplePaths = [
  { id: 1, name: "ETH-USDT Simple Swap", hops: 2, baseAmount: 10000 },
  { id: 2, name: "WBTC-USDC-ETH Triangle", hops: 3, baseAmount: 50000 },
  { id: 3, name: "LINK-ETH Direct", hops: 2, baseAmount: 5000 },
  { id: 4, name: "Stablecoin Arbitrage", hops: 3, baseAmount: 100000 },
  { id: 5, name: "UNI-SUSHI-AAVE Multi-Hop", hops: 4, baseAmount: 20000 },
]

// Sample market conditions
const marketConditions = [
  { id: "normal", name: "Normal Market", description: "Average volatility and liquidity" },
  { id: "high_vol", name: "High Volatility", description: "Large price movements, higher opportunities" },
  { id: "low_liq", name: "Low Liquidity", description: "Wider spreads, higher slippage" },
  { id: "congested", name: "Network Congestion", description: "High gas prices, slower confirmations" },
  { id: "bull", name: "Bull Market", description: "Rising prices, increased volume" },
  { id: "bear", name: "Bear Market", description: "Falling prices, decreased volume" },
]

// Parameter ranges for batch simulation
const parameterRanges = {
  amount: { min: 1000, max: 100000, step: 1000 },
  gasPrice: { min: 10, max: 200, step: 10 },
  slippage: { min: 0.1, max: 3, step: 0.1 },
  priceImpact: { min: 0.1, max: 5, step: 0.2 },
}

interface BatchSimulationProps {
  onSimulationComplete?: (results: any[]) => void
}

export function BatchSimulation({ onSimulationComplete }: BatchSimulationProps) {
  const [activeTab, setActiveTab] = useState("setup")
  const [selectedPaths, setSelectedPaths] = useState<number[]>([1, 2])
  const [selectedCondition, setSelectedCondition] = useState("normal")
  const [isSimulating, setIsSimulating] = useState(false)
  const [simulationProgress, setSimulationProgress] = useState(0)
  const [simulationResults, setSimulationResults] = useState<any[]>([])
  const [parameterConfig, setParameterConfig] = useState({
    amount: {
      enabled: true,
      values: [10000, 50000, 100000],
    },
    gasPrice: {
      enabled: true,
      values: [30, 50, 100],
    },
    slippage: {
      enabled: false,
      values: [0.5, 1.0, 2.0],
    },
    priceImpact: {
      enabled: false,
      values: [0.5, 1.0, 2.0],
    },
    flashloan: {
      enabled: true,
    },
  })

  // Calculate total number of simulations
  const getTotalSimulations = () => {
    let count = selectedPaths.length

    if (parameterConfig.amount.enabled) count *= parameterConfig.amount.values.length
    if (parameterConfig.gasPrice.enabled) count *= parameterConfig.gasPrice.values.length
    if (parameterConfig.slippage.enabled) count *= parameterConfig.slippage.values.length
    if (parameterConfig.priceImpact.enabled) count *= parameterConfig.priceImpact.values.length
    if (parameterConfig.flashloan.enabled) count *= 2 // With and without flashloan

    return count
  }

  // Run batch simulation
  const runBatchSimulation = () => {
    setIsSimulating(true)
    setSimulationProgress(0)
    setSimulationResults([])
    setActiveTab("results")

    const totalSimulations = getTotalSimulations()
    let completedSimulations = 0
    const results: any[] = []

    // Generate all parameter combinations
    const amountValues = parameterConfig.amount.enabled ? parameterConfig.amount.values : [10000]
    const gasPriceValues = parameterConfig.gasPrice.enabled ? parameterConfig.gasPrice.values : [50]
    const slippageValues = parameterConfig.slippage.enabled ? parameterConfig.slippage.values : [0.5]
    const priceImpactValues = parameterConfig.priceImpact.enabled ? parameterConfig.priceImpact.values : [0.8]
    const flashloanValues = parameterConfig.flashloan.enabled ? [true, false] : [true]

    // Simulate progress with a timer
    const simulationTimer = setInterval(() => {
      completedSimulations += 1
      const progress = (completedSimulations / totalSimulations) * 100
      setSimulationProgress(progress)

      // Generate a result for this simulation
      selectedPaths.forEach((pathId) => {
        const path = samplePaths.find((p) => p.id === pathId)

        amountValues.forEach((amount) => {
          gasPriceValues.forEach((gasPrice) => {
            slippageValues.forEach((slippage) => {
              priceImpactValues.forEach((priceImpact) => {
                flashloanValues.forEach((useFlashloan) => {
                  // Skip if we've already generated enough results
                  if (results.length >= totalSimulations) return

                  // Apply market condition modifiers
                  let profitModifier = 1.0
                  let riskModifier = 1.0
                  let gasModifier = 1.0

                  switch (selectedCondition) {
                    case "high_vol":
                      profitModifier = 1.5
                      riskModifier = 1.8
                      break
                    case "low_liq":
                      profitModifier = 0.8
                      riskModifier = 1.3
                      break
                    case "congested":
                      gasModifier = 2.0
                      profitModifier = 0.7
                      break
                    case "bull":
                      profitModifier = 1.2
                      break
                    case "bear":
                      profitModifier = 0.8
                      break
                  }

                  // Calculate simulated profit
                  const pathComplexity = path ? path.hops - 1 : 1
                  const baseProfit =
                    ((amount * (Math.random() * 0.5 + 0.5 - pathComplexity * 0.05)) / 100) * profitModifier
                  const gasCostUSD = gasPrice * gasModifier * 0.00005 * (150000 + pathComplexity * 50000)
                  const slippageEffect = amount * (slippage / 100) * pathComplexity
                  const impactEffect = amount * (priceImpact / 100) * pathComplexity * riskModifier
                  const flashloanFee = useFlashloan ? amount * 0.0009 : 0
                  const netProfit = baseProfit - gasCostUSD - slippageEffect - impactEffect - flashloanFee

                  results.push({
                    id: results.length + 1,
                    pathId,
                    pathName: path ? path.name : `Path ${pathId}`,
                    amount,
                    gasPrice,
                    slippage,
                    priceImpact,
                    useFlashloan,
                    marketCondition: selectedCondition,
                    expectedProfit: baseProfit,
                    gasCost: gasCostUSD,
                    slippageEffect,
                    impactEffect,
                    flashloanFee,
                    netProfit,
                    profitPercentage: (netProfit / amount) * 100,
                    isViable: netProfit > 0,
                    executionTime: Math.floor(Math.random() * 10) + 5 * pathComplexity,
                    riskLevel:
                      priceImpact * pathComplexity * riskModifier > 1.5
                        ? "high"
                        : priceImpact * pathComplexity * riskModifier > 0.8
                          ? "medium"
                          : "low",
                  })
                })
              })
            })
          })
        })
      })

      // Update results
      setSimulationResults(results)

      // Complete simulation
      if (completedSimulations >= totalSimulations) {
        clearInterval(simulationTimer)
        setIsSimulating(false)
        if (onSimulationComplete) {
          onSimulationComplete(results)
        }
      }
    }, 100)

    return () => clearInterval(simulationTimer)
  }

  // Format currency values
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value)
  }

  // Toggle path selection
  const togglePathSelection = (pathId: number) => {
    if (selectedPaths.includes(pathId)) {
      setSelectedPaths(selectedPaths.filter((id) => id !== pathId))
    } else {
      setSelectedPaths([...selectedPaths, pathId])
    }
  }

  // Add a parameter value
  const addParameterValue = (parameter: string, value: number) => {
    setParameterConfig({
      ...parameterConfig,
      [parameter]: {
        ...parameterConfig[parameter as keyof typeof parameterConfig],
        values: [...(parameterConfig[parameter as keyof typeof parameterConfig] as any).values, value],
      },
    })
  }

  // Remove a parameter value
  const removeParameterValue = (parameter: string, index: number) => {
    const newValues = [...(parameterConfig[parameter as keyof typeof parameterConfig] as any).values]
    newValues.splice(index, 1)

    setParameterConfig({
      ...parameterConfig,
      [parameter]: {
        ...parameterConfig[parameter as keyof typeof parameterConfig],
        values: newValues,
      },
    })
  }

  // Toggle parameter
  const toggleParameter = (parameter: string) => {
    setParameterConfig({
      ...parameterConfig,
      [parameter]: {
        ...parameterConfig[parameter as keyof typeof parameterConfig],
        enabled: !(parameterConfig[parameter as keyof typeof parameterConfig] as any).enabled,
      },
    })
  }

  // Prepare chart data
  const prepareChartData = () => {
    if (simulationResults.length === 0) return []

    // Group by path
    const groupedByPath: { [key: string]: any[] } = {}
    simulationResults.forEach((result) => {
      if (!groupedByPath[result.pathName]) {
        groupedByPath[result.pathName] = []
      }
      groupedByPath[result.pathName].push(result)
    })

    // Calculate averages for each path
    return Object.keys(groupedByPath).map((pathName) => {
      const results = groupedByPath[pathName]
      const avgProfit = results.reduce((sum, r) => sum + r.netProfit, 0) / results.length
      const successRate = (results.filter((r) => r.isViable).length / results.length) * 100
      const avgRisk =
        results.reduce((sum, r) => sum + (r.riskLevel === "high" ? 3 : r.riskLevel === "medium" ? 2 : 1), 0) /
        results.length

      return {
        name: pathName,
        avgProfit,
        successRate,
        riskScore: avgRisk,
        simulationCount: results.length,
      }
    })
  }

  // Custom tooltip for chart
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-background border rounded-md p-2 shadow-md text-sm">
          <p className="font-medium">{label}</p>
          <div className="space-y-1 mt-1">
            <div className="flex justify-between gap-4">
              <span>Avg. Profit:</span>
              <span className="font-medium">{formatCurrency(payload[0].payload.avgProfit)}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span>Success Rate:</span>
              <span className="font-medium">{payload[0].payload.successRate.toFixed(1)}%</span>
            </div>
            <div className="flex justify-between gap-4">
              <span>Risk Score:</span>
              <span className="font-medium">{payload[0].payload.riskScore.toFixed(1)}/3</span>
            </div>
            <div className="flex justify-between gap-4">
              <span>Simulations:</span>
              <span className="font-medium">{payload[0].payload.simulationCount}</span>
            </div>
          </div>
        </div>
      )
    }
    return null
  }

  return (
    <Card className="glassmorphism">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Batch Simulation</CardTitle>
            <CardDescription>
              Run multiple simulations with varying parameters to find optimal strategies
            </CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => setActiveTab("setup")} disabled={isSimulating}>
              Setup
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setActiveTab("results")}
              disabled={simulationResults.length === 0}
            >
              Results
            </Button>
            <Button variant="outline" size="sm" disabled={simulationResults.length === 0}>
              <Download className="h-4 w-4 mr-2" />
              Export
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsContent value="setup" className="space-y-6">
            {/* Path Selection */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium">Select Arbitrage Paths</h3>
                <Badge variant="outline">{selectedPaths.length} selected</Badge>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
                {samplePaths.map((path) => (
                  <div
                    key={path.id}
                    className={`rounded-md border p-3 cursor-pointer transition-all ${
                      selectedPaths.includes(path.id)
                        ? "border-primary bg-primary/10"
                        : "border-border hover:border-primary/50"
                    }`}
                    onClick={() => togglePathSelection(path.id)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="font-medium">{path.name}</div>
                      <Badge variant="outline">{path.hops} hops</Badge>
                    </div>
                    <div className="text-xs text-muted-foreground mt-1">
                      Base amount: ${path.baseAmount.toLocaleString()}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Market Conditions */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Market Conditions</h3>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
                {marketConditions.map((condition) => (
                  <div
                    key={condition.id}
                    className={`rounded-md border p-3 cursor-pointer transition-all ${
                      selectedCondition === condition.id
                        ? "border-primary bg-primary/10"
                        : "border-border hover:border-primary/50"
                    }`}
                    onClick={() => setSelectedCondition(condition.id)}
                  >
                    <div className="font-medium">{condition.name}</div>
                    <div className="text-xs text-muted-foreground mt-1">{condition.description}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Parameter Configuration */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Parameter Configuration</h3>

              <div className="space-y-6">
                {/* Amount */}
                <div className="rounded-md border p-4">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <Checkbox
                        id="amount-toggle"
                        checked={parameterConfig.amount.enabled}
                        onCheckedChange={() => toggleParameter("amount")}
                      />
                      <Label htmlFor="amount-toggle" className="font-medium">
                        Trade Amount ($)
                      </Label>
                    </div>
                    <div className="flex items-center gap-2">
                      <Input
                        type="number"
                        placeholder="Add value..."
                        className="w-24"
                        min={parameterRanges.amount.min}
                        max={parameterRanges.amount.max}
                        step={parameterRanges.amount.step}
                        disabled={!parameterConfig.amount.enabled}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            const input = e.currentTarget
                            const value = Number(input.value)
                            if (value >= parameterRanges.amount.min && value <= parameterRanges.amount.max) {
                              addParameterValue("amount", value)
                              input.value = ""
                            }
                          }
                        }}
                      />
                      <Button
                        variant="outline"
                        size="icon"
                        disabled={!parameterConfig.amount.enabled}
                        onClick={() => {
                          const input = document.querySelector('input[type="number"]') as HTMLInputElement
                          const value = Number(input.value)
                          if (value >= parameterRanges.amount.min && value <= parameterRanges.amount.max) {
                            addParameterValue("amount", value)
                            input.value = ""
                          }
                        }}
                      >
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {parameterConfig.amount.values.map((value, index) => (
                      <Badge key={`amount-${index}`} variant="secondary" className="flex items-center gap-1">
                        ${value.toLocaleString()}
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-4 w-4 p-0 ml-1"
                          disabled={!parameterConfig.amount.enabled || parameterConfig.amount.values.length <= 1}
                          onClick={() => removeParameterValue("amount", index)}
                        >
                          <Trash className="h-3 w-3" />
                        </Button>
                      </Badge>
                    ))}
                  </div>
                </div>

                {/* Gas Price */}
                <div className="rounded-md border p-4">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <Checkbox
                        id="gas-toggle"
                        checked={parameterConfig.gasPrice.enabled}
                        onCheckedChange={() => toggleParameter("gasPrice")}
                      />
                      <Label htmlFor="gas-toggle" className="font-medium">
                        Gas Price (Gwei)
                      </Label>
                    </div>
                    <div className="flex items-center gap-2">
                      <Input
                        type="number"
                        placeholder="Add value..."
                        className="w-24"
                        min={parameterRanges.gasPrice.min}
                        max={parameterRanges.gasPrice.max}
                        step={parameterRanges.gasPrice.step}
                        disabled={!parameterConfig.gasPrice.enabled}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            const input = e.currentTarget
                            const value = Number(input.value)
                            if (value >= parameterRanges.gasPrice.min && value <= parameterRanges.gasPrice.max) {
                              addParameterValue("gasPrice", value)
                              input.value = ""
                            }
                          }
                        }}
                      />
                      <Button
                        variant="outline"
                        size="icon"
                        disabled={!parameterConfig.gasPrice.enabled}
                        onClick={() => {
                          const input = document.querySelectorAll('input[type="number"]')[1] as HTMLInputElement
                          const value = Number(input.value)
                          if (value >= parameterRanges.gasPrice.min && value <= parameterRanges.gasPrice.max) {
                            addParameterValue("gasPrice", value)
                            input.value = ""
                          }
                        }}
                      >
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {parameterConfig.gasPrice.values.map((value, index) => (
                      <Badge key={`gas-${index}`} variant="secondary" className="flex items-center gap-1">
                        {value} Gwei
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-4 w-4 p-0 ml-1"
                          disabled={!parameterConfig.gasPrice.enabled || parameterConfig.gasPrice.values.length <= 1}
                          onClick={() => removeParameterValue("gasPrice", index)}
                        >
                          <Trash className="h-3 w-3" />
                        </Button>
                      </Badge>
                    ))}
                  </div>
                </div>

                {/* Other Parameters */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Slippage */}
                  <div className="rounded-md border p-4">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <Checkbox
                          id="slippage-toggle"
                          checked={parameterConfig.slippage.enabled}
                          onCheckedChange={() => toggleParameter("slippage")}
                        />
                        <Label htmlFor="slippage-toggle" className="font-medium">
                          Slippage (%)
                        </Label>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2 mt-2">
                      {parameterConfig.slippage.values.map((value, index) => (
                        <Badge key={`slippage-${index}`} variant="secondary" className="flex items-center gap-1">
                          {value}%
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-4 w-4 p-0 ml-1"
                            disabled={!parameterConfig.slippage.enabled || parameterConfig.slippage.values.length <= 1}
                            onClick={() => removeParameterValue("slippage", index)}
                          >
                            <Trash className="h-3 w-3" />
                          </Button>
                        </Badge>
                      ))}
                    </div>
                  </div>

                  {/* Price Impact */}
                  <div className="rounded-md border p-4">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <Checkbox
                          id="impact-toggle"
                          checked={parameterConfig.priceImpact.enabled}
                          onCheckedChange={() => toggleParameter("priceImpact")}
                        />
                        <Label htmlFor="impact-toggle" className="font-medium">
                          Price Impact (%)
                        </Label>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2 mt-2">
                      {parameterConfig.priceImpact.values.map((value, index) => (
                        <Badge key={`impact-${index}`} variant="secondary" className="flex items-center gap-1">
                          {value}%
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-4 w-4 p-0 ml-1"
                            disabled={
                              !parameterConfig.priceImpact.enabled || parameterConfig.priceImpact.values.length <= 1
                            }
                            onClick={() => removeParameterValue("priceImpact", index)}
                          >
                            <Trash className="h-3 w-3" />
                          </Button>
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Flashloan */}
                <div className="flex items-center justify-between p-4 rounded-md border">
                  <div className="flex items-center gap-2">
                    <Checkbox
                      id="flashloan-toggle"
                      checked={parameterConfig.flashloan.enabled}
                      onCheckedChange={() => toggleParameter("flashloan")}
                    />
                    <div>
                      <Label htmlFor="flashloan-toggle" className="font-medium">
                        Include Flashloan Comparison
                      </Label>
                      <p className="text-xs text-muted-foreground">Compare results with and without flashloans</p>
                    </div>
                  </div>
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <HelpCircle className="h-4 w-4 text-muted-foreground" />
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Flashloans allow borrowing assets without collateral for a 0.09% fee</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </div>
              </div>
            </div>

            {/* Simulation Summary */}
            <div className="rounded-md border p-4 bg-background/30">
              <h3 className="text-lg font-medium mb-2">Simulation Summary</h3>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                <div>
                  <div className="text-sm text-muted-foreground">Paths</div>
                  <div className="text-xl font-bold">{selectedPaths.length}</div>
                </div>

                <div>
                  <div className="text-sm text-muted-foreground">Parameter Combinations</div>
                  <div className="text-xl font-bold">
                    {(parameterConfig.amount.enabled ? parameterConfig.amount.values.length : 1) *
                      (parameterConfig.gasPrice.enabled ? parameterConfig.gasPrice.values.length : 1) *
                      (parameterConfig.slippage.enabled ? parameterConfig.slippage.values.length : 1) *
                      (parameterConfig.priceImpact.enabled ? parameterConfig.priceImpact.values.length : 1)}
                  </div>
                </div>

                <div>
                  <div className="text-sm text-muted-foreground">Total Simulations</div>
                  <div className="text-xl font-bold">{getTotalSimulations()}</div>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="text-sm text-muted-foreground">
                  Market Condition:{" "}
                  <span className="font-medium">{marketConditions.find((c) => c.id === selectedCondition)?.name}</span>
                </div>

                <Button onClick={runBatchSimulation} disabled={selectedPaths.length === 0 || isSimulating}>
                  {isSimulating ? (
                    <>
                      <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                      Simulating...
                    </>
                  ) : (
                    <>
                      <Play className="mr-2 h-4 w-4" />
                      Run Batch Simulation
                    </>
                  )}
                </Button>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="results" className="space-y-6">
            {isSimulating ? (
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="text-lg font-medium">Simulation in Progress</h3>
                  <Badge variant="outline">{Math.round(simulationProgress)}% Complete</Badge>
                </div>

                <Progress value={simulationProgress} className="h-2" />

                <div className="text-center text-sm text-muted-foreground">
                  Running {getTotalSimulations()} simulations across {selectedPaths.length} paths...
                </div>
              </div>
            ) : simulationResults.length > 0 ? (
              <>
                {/* Results Summary */}
                <div className="space-y-4">
                  <h3 className="text-lg font-medium">Simulation Results</h3>

                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <Card className="bg-background/30">
                      <CardContent className="p-4">
                        <div className="text-sm text-muted-foreground">Total Simulations</div>
                        <div className="text-2xl font-bold">{simulationResults.length}</div>
                      </CardContent>
                    </Card>

                    <Card className="bg-background/30">
                      <CardContent className="p-4">
                        <div className="text-sm text-muted-foreground">Profitable Scenarios</div>
                        <div className="text-2xl font-bold text-green-500">
                          {simulationResults.filter((r) => r.netProfit > 0).length}
                          <span className="text-sm font-normal text-muted-foreground ml-1">
                            (
                            {(
                              (simulationResults.filter((r) => r.netProfit > 0).length / simulationResults.length) *
                              100
                            ).toFixed(0)}
                            %)
                          </span>
                        </div>
                      </CardContent>
                    </Card>

                    <Card className="bg-background/30">
                      <CardContent className="p-4">
                        <div className="text-sm text-muted-foreground">Avg. Profit (Profitable Only)</div>
                        <div className="text-2xl font-bold text-green-500">
                          {formatCurrency(
                            simulationResults.filter((r) => r.netProfit > 0).reduce((sum, r) => sum + r.netProfit, 0) /
                              Math.max(1, simulationResults.filter((r) => r.netProfit > 0).length),
                          )}
                        </div>
                      </CardContent>
                    </Card>

                    <Card className="bg-background/30">
                      <CardContent className="p-4">
                        <div className="text-sm text-muted-foreground">Best Performing Path</div>
                        <div className="text-xl font-bold truncate">
                          {(() => {
                            // Group by path and find the one with highest average profit
                            const pathProfits: { [key: string]: { total: number; count: number } } = {}
                            simulationResults.forEach((r) => {
                              if (!pathProfits[r.pathName]) {
                                pathProfits[r.pathName] = { total: 0, count: 0 }
                              }
                              pathProfits[r.pathName].total += r.netProfit
                              pathProfits[r.pathName].count += 1
                            })

                            let bestPath = ""
                            let bestAvg = Number.NEGATIVE_INFINITY

                            Object.entries(pathProfits).forEach(([path, data]) => {
                              const avg = data.total / data.count
                              if (avg > bestAvg) {
                                bestAvg = avg
                                bestPath = path
                              }
                            })

                            return bestPath
                          })()}
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </div>

                {/* Results Chart */}
                <div className="rounded-md border p-4 bg-background/30">
                  <h3 className="text-lg font-medium mb-4">Path Comparison</h3>

                  <div className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <RechartsBarChart data={prepareChartData()}>
                        <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                        <XAxis dataKey="name" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                        <YAxis
                          stroke="#888888"
                          fontSize={12}
                          tickLine={false}
                          axisLine={false}
                          tickFormatter={(value) => `$${value}`}
                        />
                        <RechartsTooltip content={<CustomTooltip />} />
                        <Legend />
                        <Bar dataKey="avgProfit" name="Average Profit" fill="#9a55ff" radius={[4, 4, 0, 0]} />
                      </RechartsBarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Detailed Results Table */}
                <div className="rounded-md border">
                  <div className="p-4 border-b">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-medium">Detailed Results</h3>
                      <div className="flex items-center gap-2">
                        <Input placeholder="Filter results..." className="w-[200px]" />
                        <Button variant="outline" size="sm">
                          <BarChart className="h-4 w-4 mr-2" />
                          Group By
                        </Button>
                      </div>
                    </div>
                  </div>

                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Path</TableHead>
                          <TableHead>Amount</TableHead>
                          <TableHead>Gas</TableHead>
                          <TableHead>Flashloan</TableHead>
                          <TableHead>Net Profit</TableHead>
                          <TableHead>ROI</TableHead>
                          <TableHead>Risk</TableHead>
                          <TableHead>Viable</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {simulationResults
                          .sort((a, b) => b.netProfit - a.netProfit)
                          .slice(0, 100) // Limit to first 100 for performance
                          .map((result) => (
                            <TableRow key={result.id}>
                              <TableCell className="font-medium">{result.pathName}</TableCell>
                              <TableCell>${result.amount.toLocaleString()}</TableCell>
                              <TableCell>{result.gasPrice} Gwei</TableCell>
                              <TableCell>{result.useFlashloan ? "Yes" : "No"}</TableCell>
                              <TableCell className={result.netProfit > 0 ? "text-green-500" : "text-red-500"}>
                                {formatCurrency(result.netProfit)}
                              </TableCell>
                              <TableCell>{result.profitPercentage.toFixed(2)}%</TableCell>
                              <TableCell>
                                <Badge
                                  className={`
                                    ${
                                      result.riskLevel === "low"
                                        ? "bg-green-500/20 text-green-500"
                                        : result.riskLevel === "medium"
                                          ? "bg-amber-500/20 text-amber-500"
                                          : "bg-red-500/20 text-red-500"
                                    }
                                  `}
                                >
                                  {result.riskLevel}
                                </Badge>
                              </TableCell>
                              <TableCell>
                                {result.isViable ? (
                                  <Badge className="bg-green-500/20 text-green-500">Yes</Badge>
                                ) : (
                                  <Badge className="bg-red-500/20 text-red-500">No</Badge>
                                )}
                              </TableCell>
                            </TableRow>
                          ))}
                      </TableBody>
                    </Table>
                  </div>

                  {simulationResults.length > 100 && (
                    <div className="p-2 text-center text-sm text-muted-foreground">
                      Showing 100 of {simulationResults.length} results. Export to see all results.
                    </div>
                  )}
                </div>

                {/* Insights */}
                <div className="rounded-md border p-4 bg-background/30">
                  <div className="flex items-start gap-2">
                    <Info className="h-5 w-5 text-primary mt-0.5" />
                    <div>
                      <h4 className="font-medium">Simulation Insights</h4>
                      <p className="text-sm text-muted-foreground mt-1">
                        {(() => {
                          const profitableCount = simulationResults.filter((r) => r.netProfit > 0).length
                          const profitablePercentage = (profitableCount / simulationResults.length) * 100

                          if (profitablePercentage > 75) {
                            return `Strong performance across most scenarios. ${profitablePercentage.toFixed(0)}% of simulations showed profitable outcomes. Consider increasing capital allocation to these strategies.`
                          } else if (profitablePercentage > 50) {
                            return `Moderate performance with ${profitablePercentage.toFixed(0)}% of simulations showing profitable outcomes. Focus on the most consistent paths and optimize gas usage.`
                          } else if (profitablePercentage > 25) {
                            return `Limited profitability with only ${profitablePercentage.toFixed(0)}% of simulations showing positive returns. Consider restricting execution to optimal market conditions.`
                          } else {
                            return `Poor performance with only ${profitablePercentage.toFixed(0)}% of simulations showing profitable outcomes. These strategies may not be viable under current market conditions.`
                          }
                        })()}
                      </p>

                      <div className="mt-2 pt-2 border-t">
                        <h5 className="font-medium text-sm">Key Findings:</h5>
                        <ul className="mt-1 space-y-1 text-sm text-muted-foreground">
                          <li>
                            •{" "}
                            {simulationResults.some((r) => r.useFlashloan && r.netProfit > 0) &&
                            simulationResults.some((r) => !r.useFlashloan && r.netProfit > 0)
                              ? "Flashloans improve profitability in most scenarios but are not always necessary."
                              : simulationResults.some((r) => r.useFlashloan && r.netProfit > 0)
                                ? "Flashloans are essential for profitability in these scenarios."
                                : "Flashloans do not significantly improve profitability in these scenarios."}
                          </li>
                          <li>
                            • {(() => {
                              // Find optimal gas price
                              const gasPriceGroups: { [key: number]: { profit: number; count: number } } = {}
                              simulationResults.forEach((r) => {
                                if (!gasPriceGroups[r.gasPrice]) {
                                  gasPriceGroups[r.gasPrice] = { profit: 0, count: 0 }
                                }
                                gasPriceGroups[r.gasPrice].profit += r.netProfit
                                gasPriceGroups[r.gasPrice].count += 1
                              })

                              let bestGasPrice = 0
                              let bestAvgProfit = Number.NEGATIVE_INFINITY

                              Object.entries(gasPriceGroups).forEach(([gasPrice, data]) => {
                                const avg = data.profit / data.count
                                if (avg > bestAvgProfit) {
                                  bestAvgProfit = avg
                                  bestGasPrice = Number(gasPrice)
                                }
                              })

                              return `Optimal gas price appears to be around ${bestGasPrice} Gwei for maximum profitability.`
                            })()}
                          </li>
                          <li>
                            • {(() => {
                              // Find best path
                              const pathGroups: { [key: string]: { profit: number; count: number } } = {}
                              simulationResults.forEach((r) => {
                                if (!pathGroups[r.pathName]) {
                                  pathGroups[r.pathName] = { profit: 0, count: 0 }
                                }
                                pathGroups[r.pathName].profit += r.netProfit
                                pathGroups[r.pathName].count += 1
                              })

                              let bestPath = ""
                              let bestAvgProfit = Number.NEGATIVE_INFINITY

                              Object.entries(pathGroups).forEach(([path, data]) => {
                                const avg = data.profit / data.count
                                if (avg > bestAvgProfit) {
                                  bestAvgProfit = avg
                                  bestPath = path
                                }
                              })

                              return `"${bestPath}" shows the most consistent profitability across different parameters.`
                            })()}
                          </li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <div className="text-center py-12 text-muted-foreground">
                <BarChart className="h-12 w-12 mx-auto mb-4 opacity-20" />
                <h3 className="text-lg font-medium mb-1">No Simulation Results Yet</h3>
                <p>Configure parameters and run a batch simulation to see results here.</p>
                <Button variant="outline" className="mt-4" onClick={() => setActiveTab("setup")}>
                  Go to Setup
                </Button>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
      <CardFooter className="flex justify-between">
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm">
            <Save className="h-4 w-4 mr-2" />
            Save Configuration
          </Button>
          <Button variant="outline" size="sm">
            <Upload className="h-4 w-4 mr-2" />
            Load Configuration
          </Button>
        </div>

        {simulationResults.length > 0 && <Button size="sm">Apply Best Parameters</Button>}
      </CardFooter>
    </Card>
  )
}
