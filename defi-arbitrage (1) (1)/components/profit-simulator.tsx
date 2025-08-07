"use client"

import { useState, useEffect, useMemo } from "react"
import { ArrowRight, ChevronDown, HelpCircle, Info, RefreshCw, Sliders } from 'lucide-react'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Slider } from "@/components/ui/slider"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { useArbitrageContract } from "@/hooks/use-contract"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { Switch } from "@/components/ui/switch"
import { SimulationPathVisualizer } from "@/components/simulation-path-visualizer"

// Token data with logos
const tokens = [
  { symbol: "ETH", name: "Ethereum", logo: "🔷", address: "0xEeeeeEeeeEeEeeEeEeEeeEEEeeeeEeeeeeeeEEeE" },
  { symbol: "WBTC", name: "Wrapped Bitcoin", logo: "₿", address: "0x2260FAC5E5542a773Aa44fBCfeDf7C193bc2C599" },
  { symbol: "USDT", name: "Tether", logo: "💵", address: "0xdAC17F958D2ee523a2206206994597C13D831ec7" },
  { symbol: "USDC", name: "USD Coin", logo: "💲", address: "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48" },
  { symbol: "DAI", name: "Dai", logo: "🔶", address: "0x6B175474E89094C44Da98b954EedeAC495271d0F" },
  { symbol: "LINK", name: "Chainlink", logo: "🔗", address: "0x514910771AF9Ca656af840dff83E8264EcF986CA" },
  { symbol: "UNI", name: "Uniswap", logo: "🦄", address: "0x1f9840a85d5aF5bf1D1762F925BDADdC4201F984" },
  { symbol: "AAVE", name: "Aave", logo: "👻", address: "0x7Fc66500c84A76Ad7e9c93437bFc5Ac33E2DDaE9" },
  { symbol: "SUSHI", name: "SushiSwap", logo: "🍣", address: "0x6B3595068778DD592e39A122f4f5a5cF09C90fE2" },
  { symbol: "COMP", name: "Compound", logo: "🟢", address: "0xc00e94Cb662C3520282E6f5717214004A7f26888" },
]

// DEX data with logos
const dexes = [
  { id: "uniswap_v3", name: "Uniswap V3", logo: "🦄", address: "0x68b3465833fb72A70ecDF485E0e4C7bD8665Fc45" },
  { id: "sushiswap", name: "SushiSwap", logo: "🍣", address: "0xd9e1cE17f2641f24aE83637ab66a2cca9C378B9F" },
  { id: "curve", name: "Curve", logo: "🔄", address: "0xbEbc44782C7dB0a1A60Cb6fe97d0b483032FF1C7" },
  { id: "balancer", name: "Balancer", logo: "⚖️", address: "0xBA12222222228d8Ba445958a75a0704d566BF2C8" },
  { id: "dodo", name: "DODO", logo: "🐦", address: "0x8F8Dd7DB1bDA5eD3da8C9daf3bfa471c12d58486" },
]

// Sample arbitrage paths for simulation
const samplePaths = [
  {
    id: 1,
    name: "ETH-USDT Simple Swap",
    path: [
      { token: "ETH", dex: "uniswap_v3", action: "buy" },
      { token: "USDT", dex: "sushiswap", action: "sell" },
    ],
    baseAmount: 10000,
  },
  {
    id: 2,
    name: "WBTC-USDC-ETH Triangle",
    path: [
      { token: "WBTC", dex: "curve", action: "buy" },
      { token: "USDC", dex: "balancer", action: "swap" },
      { token: "ETH", dex: "uniswap_v3", action: "sell" },
    ],
    baseAmount: 50000,
  },
  {
    id: 3,
    name: "LINK-ETH Direct",
    path: [
      { token: "LINK", dex: "sushiswap", action: "buy" },
      { token: "ETH", dex: "uniswap_v3", action: "sell" },
    ],
    baseAmount: 5000,
  },
  {
    id: 4,
    name: "Stablecoin Arbitrage",
    path: [
      { token: "USDC", dex: "curve", action: "buy" },
      { token: "DAI", dex: "balancer", action: "swap" },
      { token: "USDT", dex: "uniswap_v3", action: "sell" },
    ],
    baseAmount: 100000,
  },
  {
    id: 5,
    name: "UNI-SUSHI-AAVE Multi-Hop",
    path: [
      { token: "UNI", dex: "uniswap_v3", action: "buy" },
      { token: "SUSHI", dex: "sushiswap", action: "swap" },
      { token: "AAVE", dex: "balancer", action: "swap" },
      { token: "ETH", dex: "curve", action: "sell" },
    ],
    baseAmount: 20000,
  },
]

// Interface for simulation results
interface SimulationResult {
  pathId: number
  expectedProfit: number
  profitPercentage: number
  gasCost: number
  netProfit: number
  priceImpact: number
  executionTime: number
  riskLevel: "low" | "medium" | "high"
  slippageEffect: number
  comparisonScore: number
}

export function ProfitSimulator() {
  const [selectedPathId, setSelectedPathId] = useState<number>(1)
  const [amount, setAmount] = useState<number>(10000)
  const [gasPrice, setGasPrice] = useState<number>(50) // Gwei
  const [slippage, setSlippage] = useState<number>(0.5) // Percentage
  const [priceImpact, setPriceImpact] = useState<number>(0.8) // Percentage
  const [isSimulating, setIsSimulating] = useState<boolean>(false)
  const [simulationResults, setSimulationResults] = useState<SimulationResult[]>([])
  const [compareMode, setCompareMode] = useState<boolean>(false)
  const [comparedPaths, setComparedPaths] = useState<number[]>([1, 2])
  const [advancedMode, setAdvancedMode] = useState<boolean>(false)
  const [flashloanEnabled, setFlashloanEnabled] = useState<boolean>(true)
  const [customPath, setCustomPath] = useState<any>({
    tokens: ["ETH", "USDT"],
    dexes: ["uniswap_v3", "sushiswap"],
  })

  const { isConnected, calculateExpectedProfit } = useArbitrageContract()

  const selectedPath = useMemo(() => {
    return samplePaths.find((path) => path.id === selectedPathId) || samplePaths[0]
  }, [selectedPathId])

  // Run simulation when parameters change
  useEffect(() => {
    if (compareMode) {
      simulateComparedPaths()
    } else {
      simulateSinglePath()
    }
  }, [selectedPathId, amount, gasPrice, slippage, priceImpact, compareMode, comparedPaths, flashloanEnabled])

  // Simulate a single path
  const simulateSinglePath = async () => {
    setIsSimulating(true)

    try {
      // In a real implementation, this would call the contract
      // For now, we'll simulate with random variations
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      const baseProfit = (amount * (Math.random() * 0.5 + 0.5)) / 100
      const gasCostUSD = gasPrice * 0.00005 * 150000 // Approximate gas cost calculation
      const slippageEffect = amount * (slippage / 100)
      const impactEffect = amount * (priceImpact / 100)

      const result: SimulationResult = {
        pathId: selectedPathId,
        expectedProfit: baseProfit,
        profitPercentage: (baseProfit / amount) * 100,
        gasCost: gasCostUSD,
        netProfit: baseProfit - gasCostUSD - slippageEffect - impactEffect,
        priceImpact: priceImpact,
        executionTime: Math.floor(Math.random() * 10) + 5, // 5-15 seconds
        riskLevel: priceImpact > 1.5 ? "high" : priceImpact > 0.8 ? "medium" : "low",
        slippageEffect: slippageEffect,
        comparisonScore: 0, // Will be calculated when comparing
      }

      setSimulationResults([result])
    } catch (error) {
      console.warn("Simulation failed:", error)
      // Show error state or fallback data
      setSimulationResults([])
    } finally {
      setIsSimulating(false)
    }
  }

  // Simulate multiple paths for comparison
  const simulateComparedPaths = async () => {
    setIsSimulating(true)

    try {
      // In a real implementation, this would call the contract for each path
      // For now, we'll simulate with random variations
      setTimeout(() => {
        const results: SimulationResult[] = comparedPaths.map((pathId) => {
          const path = samplePaths.find((p) => p.id === pathId) || samplePaths[0]
          const pathComplexity = path.path.length - 1
          const baseProfit = (amount * (Math.random() * 0.5 + 0.5 - pathComplexity * 0.05)) / 100
          const gasCostUSD = gasPrice * 0.00005 * (150000 + pathComplexity * 50000)
          const slippageEffect = amount * (slippage / 100) * pathComplexity
          const impactEffect = amount * (priceImpact / 100) * pathComplexity
          const netProfit = baseProfit - gasCostUSD - slippageEffect - impactEffect

          return {
            pathId,
            expectedProfit: baseProfit,
            profitPercentage: (baseProfit / amount) * 100,
            gasCost: gasCostUSD,
            netProfit,
            priceImpact: priceImpact * pathComplexity,
            executionTime: Math.floor(Math.random() * 10) + 5 * pathComplexity,
            riskLevel:
              priceImpact * pathComplexity > 1.5 ? "high" : priceImpact * pathComplexity > 0.8 ? "medium" : "low",
            slippageEffect,
            comparisonScore: 0, // Will be calculated below
          }
        })

        // Calculate comparison scores (0-100)
        const maxProfit = Math.max(...results.map((r) => r.netProfit))
        const minRisk = Math.min(...results.map((r) => r.priceImpact))

        results.forEach((result) => {
          const profitScore = (result.netProfit / maxProfit) * 70 // Profit is 70% of score
          const riskScore = (minRisk / result.priceImpact) * 20 // Risk is 20% of score
          const timeScore = (5 / result.executionTime) * 10 // Time is 10% of score
          result.comparisonScore = Math.min(100, profitScore + riskScore + timeScore)
        })

        setSimulationResults(results)
        setIsSimulating(false)
      }, 1500)
    } catch (error) {
      console.error("Simulation error:", error)
      setIsSimulating(false)
    }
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

  // Get result for a specific path
  const getResultForPath = (pathId: number) => {
    return simulationResults.find((result) => result.pathId === pathId)
  }

  // Get path name by ID
  const getPathName = (pathId: number) => {
    const path = samplePaths.find((p) => p.id === pathId)
    return path ? path.name : `Path ${pathId}`
  }

  // Get token details
  const getToken = (symbol: string) => {
    return tokens.find((t) => t.symbol === symbol) || tokens[0]
  }

  // Get DEX details
  const getDex = (id: string) => {
    return dexes.find((d) => d.id === id) || dexes[0]
  }

  return (
    <Card className="glassmorphism">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Arbitrage Profit Simulator</CardTitle>
            <CardDescription>Visualize and compare expected profits across different arbitrage paths</CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="outline" size="sm" onClick={() => setAdvancedMode(!advancedMode)}>
                    <Sliders className="h-4 w-4 mr-2" />
                    {advancedMode ? "Simple Mode" : "Advanced Mode"}
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Toggle between simple and advanced simulation options</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>

            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="outline" size="sm" onClick={() => setCompareMode(!compareMode)}>
                    {compareMode ? "Single Path" : "Compare Paths"}
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Compare multiple arbitrage paths side by side</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Path Selection */}
        {!compareMode ? (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Select Arbitrage Path</Label>
              <Select
                value={selectedPathId.toString()}
                onValueChange={(value) => setSelectedPathId(Number.parseInt(value))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a path" />
                </SelectTrigger>
                <SelectContent>
                  {samplePaths.map((path) => (
                    <SelectItem key={path.id} value={path.id.toString()}>
                      {path.name} ({path.path.length} hops)
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Path Visualization */}
            <div className="rounded-md border p-4 bg-background/30">
              <SimulationPathVisualizer path={selectedPath} />
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <Label>Select Paths to Compare</Label>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
              {samplePaths.map((path) => (
                <div
                  key={path.id}
                  className={`rounded-md border p-3 cursor-pointer transition-all ${
                    comparedPaths.includes(path.id)
                      ? "border-primary bg-primary/10"
                      : "border-border hover:border-primary/50"
                  }`}
                  onClick={() => {
                    if (comparedPaths.includes(path.id)) {
                      if (comparedPaths.length > 1) {
                        // Don't allow removing all paths
                        setComparedPaths(comparedPaths.filter((id) => id !== path.id))
                      }
                    } else {
                      setComparedPaths([...comparedPaths, path.id])
                    }
                  }}
                >
                  <div className="flex items-center justify-between">
                    <div className="font-medium">{path.name}</div>
                    <Badge variant="outline">{path.path.length} hops</Badge>
                  </div>
                  <div className="text-xs text-muted-foreground mt-1">
                    {path.path.map((step, i) => (
                      <span key={i}>
                        {getToken(step.token).logo} {step.token}
                        {i < path.path.length - 1 && <ArrowRight className="inline h-3 w-3 mx-1" />}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Simulation Parameters */}
        <div className="space-y-4">
          <Collapsible defaultOpen>
            <CollapsibleTrigger className="flex w-full items-center justify-between rounded-md border p-3">
              <div className="font-medium">Simulation Parameters</div>
              <ChevronDown className="h-4 w-4" />
            </CollapsibleTrigger>
            <CollapsibleContent className="pt-2">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="amount">Trade Amount ($)</Label>
                    <Input
                      id="amount-input"
                      type="number"
                      value={amount}
                      onChange={(e) => setAmount(Number(e.target.value))}
                      className="w-24 text-right"
                    />
                  </div>
                  <Slider
                    id="amount"
                    min={1000}
                    max={100000}
                    step={1000}
                    value={[amount]}
                    onValueChange={(value) => setAmount(value[0])}
                  />
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>$1,000</span>
                    <span>$100,000</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="gas-price">Gas Price (Gwei)</Label>
                    <Input
                      id="gas-input"
                      type="number"
                      value={gasPrice}
                      onChange={(e) => setGasPrice(Number(e.target.value))}
                      className="w-24 text-right"
                    />
                  </div>
                  <Slider
                    id="gas-price"
                    min={10}
                    max={200}
                    step={1}
                    value={[gasPrice]}
                    onValueChange={(value) => setGasPrice(value[0])}
                  />
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>10 Gwei</span>
                    <span>200 Gwei</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <Label htmlFor="slippage" className="mr-1">
                        Slippage Tolerance (%)
                      </Label>
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <HelpCircle className="h-3 w-3 text-muted-foreground" />
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>Maximum acceptable difference between expected and executed price</p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </div>
                    <Input
                      id="slippage-input"
                      type="number"
                      value={slippage}
                      onChange={(e) => setSlippage(Number(e.target.value))}
                      className="w-24 text-right"
                    />
                  </div>
                  <Slider
                    id="slippage"
                    min={0.1}
                    max={3}
                    step={0.1}
                    value={[slippage]}
                    onValueChange={(value) => setSlippage(value[0])}
                  />
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>0.1%</span>
                    <span>3%</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <Label htmlFor="price-impact" className="mr-1">
                        Price Impact (%)
                      </Label>
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <HelpCircle className="h-3 w-3 text-muted-foreground" />
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>Estimated price change caused by your trade size</p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </div>
                    <Input
                      id="impact-input"
                      type="number"
                      value={priceImpact}
                      onChange={(e) => setPriceImpact(Number(e.target.value))}
                      className="w-24 text-right"
                    />
                  </div>
                  <Slider
                    id="price-impact"
                    min={0.1}
                    max={5}
                    step={0.1}
                    value={[priceImpact]}
                    onValueChange={(value) => setPriceImpact(value[0])}
                  />
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>0.1%</span>
                    <span>5%</span>
                  </div>
                </div>
              </div>

              {advancedMode && (
                <div className="mt-4 pt-4 border-t">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <Label htmlFor="flashloan" className="mr-1">
                          Use Flashloan
                        </Label>
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <HelpCircle className="h-3 w-3 text-muted-foreground" />
                            </TooltipTrigger>
                            <TooltipContent>
                              <p>Borrow funds for the arbitrage and repay in the same transaction</p>
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      </div>
                      <Switch id="flashloan" checked={flashloanEnabled} onCheckedChange={setFlashloanEnabled} />
                    </div>

                    {flashloanEnabled && (
                      <div className="flex items-center justify-between">
                        <Label>Flashloan Fee</Label>
                        <Badge variant="outline" className="bg-primary/10">
                          0.09%
                        </Badge>
                      </div>
                    )}

                    <div className="flex items-center justify-between">
                      <Label>MEV Protection</Label>
                      <Badge variant="outline" className="bg-primary/10">
                        Enabled
                      </Badge>
                    </div>

                    <div className="flex items-center justify-between">
                      <Label>Priority Fee</Label>
                      <Badge variant="outline" className="bg-primary/10">
                        1.5 Gwei
                      </Badge>
                    </div>
                  </div>
                </div>
              )}
            </CollapsibleContent>
          </Collapsible>
        </div>

        {/* Simulation Results */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-medium">Simulation Results</h3>
            <Button
              variant="outline"
              size="sm"
              onClick={compareMode ? simulateComparedPaths : simulateSinglePath}
              disabled={isSimulating}
            >
              {isSimulating ? (
                <>
                  <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                  Simulating...
                </>
              ) : (
                <>
                  <RefreshCw className="mr-2 h-4 w-4" />
                  Refresh Simulation
                </>
              )}
            </Button>
          </div>

          {!compareMode ? (
            // Single path result
            <div className="rounded-md border bg-background/30 p-4">
              {simulationResults.length > 0 && simulationResults[0] ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div>
                      <div className="text-sm text-muted-foreground">Expected Profit</div>
                      <div
                        className={`text-xl font-bold ${simulationResults[0].netProfit > 0 ? "text-green-500" : "text-red-500"}`}
                      >
                        {formatCurrency(simulationResults[0].netProfit)}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {simulationResults[0].profitPercentage.toFixed(2)}% of trade
                      </div>
                    </div>

                    <div>
                      <div className="text-sm text-muted-foreground">Gas Cost</div>
                      <div className="text-xl font-bold text-amber-500">
                        {formatCurrency(simulationResults[0].gasCost)}
                      </div>
                      <div className="text-xs text-muted-foreground">at {gasPrice} Gwei</div>
                    </div>

                    <div>
                      <div className="text-sm text-muted-foreground">Risk Level</div>
                      <div className="flex items-center">
                        <Badge
                          className={`
                          ${
                            simulationResults[0].riskLevel === "low"
                              ? "bg-green-500/20 text-green-500"
                              : simulationResults[0].riskLevel === "medium"
                                ? "bg-amber-500/20 text-amber-500"
                                : "bg-red-500/20 text-red-500"
                          }
                        `}
                        >
                          {simulationResults[0].riskLevel.toUpperCase()}
                        </Badge>
                      </div>
                      <div className="text-xs text-muted-foreground mt-1">
                        {simulationResults[0].priceImpact.toFixed(2)}% price impact
                      </div>
                    </div>

                    <div>
                      <div className="text-sm text-muted-foreground">Execution Time</div>
                      <div className="text-xl font-bold">{simulationResults[0].executionTime}s</div>
                      <div className="text-xs text-muted-foreground">estimated</div>
                    </div>
                  </div>

                  <div className="pt-4 border-t">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <h4 className="text-sm font-medium mb-2">Profit Breakdown</h4>
                        <div className="space-y-2">
                          <div className="flex justify-between text-sm">
                            <span>Gross Profit:</span>
                            <span className="font-medium">{formatCurrency(simulationResults[0].expectedProfit)}</span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span>Gas Cost:</span>
                            <span className="font-medium text-red-500">
                              -{formatCurrency(simulationResults[0].gasCost)}
                            </span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span>Slippage Effect:</span>
                            <span className="font-medium text-red-500">
                              -{formatCurrency(simulationResults[0].slippageEffect)}
                            </span>
                          </div>
                          {flashloanEnabled && (
                            <div className="flex justify-between text-sm">
                              <span>Flashloan Fee:</span>
                              <span className="font-medium text-red-500">-{formatCurrency(amount * 0.0009)}</span>
                            </div>
                          )}
                          <div className="border-t pt-2 flex justify-between text-sm font-bold">
                            <span>Net Profit:</span>
                            <span className={simulationResults[0].netProfit > 0 ? "text-green-500" : "text-red-500"}>
                              {formatCurrency(simulationResults[0].netProfit)}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div>
                        <h4 className="text-sm font-medium mb-2">Execution Analysis</h4>
                        <div className="space-y-3">
                          <div>
                            <div className="flex justify-between text-sm mb-1">
                              <span>Profitability:</span>
                              <span>{Math.min(100, simulationResults[0].profitPercentage * 20).toFixed(0)}%</span>
                            </div>
                            <div className="w-full bg-muted rounded-full h-2">
                              <div
                                className="bg-green-500 h-2 rounded-full"
                                style={{ width: `${Math.min(100, simulationResults[0].profitPercentage * 20)}%` }}
                              ></div>
                            </div>
                          </div>

                          <div>
                            <div className="flex justify-between text-sm mb-1">
                              <span>Risk Level:</span>
                              <span>{Math.min(100, simulationResults[0].priceImpact * 20).toFixed(0)}%</span>
                            </div>
                            <div className="w-full bg-muted rounded-full h-2">
                              <div
                                className={`h-2 rounded-full ${
                                  simulationResults[0].riskLevel === "low"
                                    ? "bg-green-500"
                                    : simulationResults[0].riskLevel === "medium"
                                      ? "bg-amber-500"
                                      : "bg-red-500"
                                }`}
                                style={{ width: `${Math.min(100, simulationResults[0].priceImpact * 20)}%` }}
                              ></div>
                            </div>
                          </div>

                          <div>
                            <div className="flex justify-between text-sm mb-1">
                              <span>Gas Efficiency:</span>
                              <span>
                                {Math.max(
                                  0,
                                  100 - (simulationResults[0].gasCost / simulationResults[0].expectedProfit) * 100,
                                ).toFixed(0)}
                                %
                              </span>
                            </div>
                            <div className="w-full bg-muted rounded-full h-2">
                              <div
                                className="bg-blue-500 h-2 rounded-full"
                                style={{
                                  width: `${Math.max(0, 100 - (simulationResults[0].gasCost / simulationResults[0].expectedProfit) * 100)}%`,
                                }}
                              ></div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 border-t">
                    <h4 className="text-sm font-medium mb-2">Recommendation</h4>
                    <div
                      className={`rounded-md p-3 ${
                        simulationResults[0].netProfit > 20
                          ? "bg-green-500/10 text-green-500"
                          : simulationResults[0].netProfit > 0
                            ? "bg-amber-500/10 text-amber-500"
                            : "bg-red-500/10 text-red-500"
                      }`}
                    >
                      {simulationResults[0].netProfit > 20 ? (
                        <div className="flex items-start">
                          <Info className="h-5 w-5 mr-2 mt-0.5" />
                          <div>
                            <p className="font-medium">Highly Profitable Opportunity</p>
                            <p className="text-sm">
                              This arbitrage path shows strong profit potential with acceptable risk levels. Consider
                              execution when market conditions match simulation parameters.
                            </p>
                          </div>
                        </div>
                      ) : simulationResults[0].netProfit > 0 ? (
                        <div className="flex items-start">
                          <Info className="h-5 w-5 mr-2 mt-0.5" />
                          <div>
                            <p className="font-medium">Marginally Profitable</p>
                            <p className="text-sm">
                              This arbitrage shows positive returns but with thin margins. Consider execution only in
                              stable market conditions with low gas prices.
                            </p>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-start">
                          <Info className="h-5 w-5 mr-2 mt-0.5" />
                          <div>
                            <p className="font-medium">Not Recommended</p>
                            <p className="text-sm">
                              This arbitrage path is not profitable under current conditions. Consider adjusting
                              parameters or exploring alternative paths.
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">Run simulation to see results</div>
              )}
            </div>
          ) : (
            // Comparison view
            <div className="space-y-4">
              {simulationResults.length > 0 ? (
                <>
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse">
                      <thead>
                        <tr className="border-b">
                          <th className="text-left py-2 px-3">Path</th>
                          <th className="text-right py-2 px-3">Net Profit</th>
                          <th className="text-right py-2 px-3">ROI</th>
                          <th className="text-right py-2 px-3">Gas Cost</th>
                          <th className="text-right py-2 px-3">Risk</th>
                          <th className="text-right py-2 px-3">Time</th>
                          <th className="text-right py-2 px-3">Score</th>
                        </tr>
                      </thead>
                      <tbody>
                        {simulationResults
                          .sort((a, b) => b.comparisonScore - a.comparisonScore)
                          .map((result) => (
                            <tr key={result.pathId} className="border-b hover:bg-muted/50">
                              <td className="py-2 px-3 font-medium">{getPathName(result.pathId)}</td>
                              <td
                                className={`py-2 px-3 text-right ${result.netProfit > 0 ? "text-green-500" : "text-red-500"}`}
                              >
                                {formatCurrency(result.netProfit)}
                              </td>
                              <td className="py-2 px-3 text-right">{result.profitPercentage.toFixed(2)}%</td>
                              <td className="py-2 px-3 text-right">{formatCurrency(result.gasCost)}</td>
                              <td className="py-2 px-3 text-right">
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
                              </td>
                              <td className="py-2 px-3 text-right">{result.executionTime}s</td>
                              <td className="py-2 px-3 text-right font-bold">{result.comparisonScore.toFixed(0)}</td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="rounded-md border p-4 bg-background/30">
                      <h4 className="text-sm font-medium mb-3">Profit Comparison</h4>
                      <div className="space-y-3">
                        {simulationResults
                          .sort((a, b) => b.netProfit - a.netProfit)
                          .map((result) => (
                            <div key={`profit-${result.pathId}`}>
                              <div className="flex justify-between text-sm mb-1">
                                <span>{getPathName(result.pathId)}</span>
                                <span className={result.netProfit > 0 ? "text-green-500" : "text-red-500"}>
                                  {formatCurrency(result.netProfit)}
                                </span>
                              </div>
                              <div className="w-full bg-muted rounded-full h-2">
                                <div
                                  className={`h-2 rounded-full ${result.netProfit > 0 ? "bg-green-500" : "bg-red-500"}`}
                                  style={{
                                    width: `${Math.max(0, Math.min(100, (result.netProfit / (simulationResults[0].netProfit || 1)) * 100))}%`,
                                  }}
                                ></div>
                              </div>
                            </div>
                          ))}
                      </div>
                    </div>

                    <div className="rounded-md border p-4 bg-background/30">
                      <h4 className="text-sm font-medium mb-3">Risk Assessment</h4>
                      <div className="space-y-3">
                        {simulationResults
                          .sort((a, b) => a.priceImpact - b.priceImpact)
                          .map((result) => (
                            <div key={`risk-${result.pathId}`}>
                              <div className="flex justify-between text-sm mb-1">
                                <span>{getPathName(result.pathId)}</span>
                                <span>{result.priceImpact.toFixed(2)}% impact</span>
                              </div>
                              <div className="w-full bg-muted rounded-full h-2">
                                <div
                                  className={`h-2 rounded-full ${
                                    result.riskLevel === "low"
                                      ? "bg-green-500"
                                      : result.riskLevel === "medium"
                                        ? "bg-amber-500"
                                        : "bg-red-500"
                                  }`}
                                  style={{ width: `${Math.min(100, result.priceImpact * 20)}%` }}
                                ></div>
                              </div>
                            </div>
                          ))}
                      </div>
                    </div>
                  </div>

                  <div className="rounded-md border p-4 bg-background/30">
                    <h4 className="text-sm font-medium mb-3">Overall Score Comparison</h4>
                    <div className="space-y-3">
                      {simulationResults
                        .sort((a, b) => b.comparisonScore - a.comparisonScore)
                        .map((result) => (
                          <div key={`score-${result.pathId}`}>
                            <div className="flex justify-between text-sm mb-1">
                              <span>{getPathName(result.pathId)}</span>
                              <span className="font-medium">{result.comparisonScore.toFixed(0)}/100</span>
                            </div>
                            <div className="w-full bg-muted rounded-full h-3">
                              <div
                                className="bg-primary h-3 rounded-full"
                                style={{ width: `${result.comparisonScore}%` }}
                              ></div>
                            </div>
                          </div>
                        ))}
                    </div>
                  </div>
                </>
              ) : (
                <div className="text-center py-8 text-muted-foreground">Run simulation to compare paths</div>
              )}
            </div>
          )}
        </div>

        {advancedMode && (
          <div className="space-y-4">
            <Collapsible>
              <CollapsibleTrigger className="flex w-full items-center justify-between rounded-md border p-3">
                <div className="font-medium">Custom Path Builder</div>
                <ChevronDown className="h-4 w-4" />
              </CollapsibleTrigger>
              <CollapsibleContent className="pt-4">
                <div className="rounded-md border p-4 bg-background/30">
                  <div className="space-y-4">
                    <div>
                      <Label className="mb-2 block">Build Custom Arbitrage Path</Label>
                      <div className="flex flex-wrap gap-2 mb-4">
                        {customPath.tokens.map((token: string, index: number) => (
                          <div key={index} className="flex items-center">
                            <Badge className="flex items-center gap-1 mr-1">
                              {getToken(token).logo} {token}
                            </Badge>
                            {index < customPath.tokens.length - 1 && (
                              <div className="flex items-center mr-1">
                                <ArrowRight className="h-4 w-4 mx-1" />
                                <Badge variant="outline">
                                  {getDex(customPath.dexes[index]).logo} {getDex(customPath.dexes[index]).name}
                                </Badge>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <Label className="mb-2 block">Add Token</Label>
                          <Select>
                            <SelectTrigger>
                              <SelectValue placeholder="Select token" />
                            </SelectTrigger>
                            <SelectContent>
                              {tokens.map((token) => (
                                <SelectItem key={token.symbol} value={token.symbol}>
                                  <div className="flex items-center">
                                    <span className="mr-2">{token.logo}</span>
                                    <span>
                                      {token.symbol} - {token.name}
                                    </span>
                                  </div>
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>

                        <div>
                          <Label className="mb-2 block">Add DEX</Label>
                          <Select>
                            <SelectTrigger>
                              <SelectValue placeholder="Select DEX" />
                            </SelectTrigger>
                            <SelectContent>
                              {dexes.map((dex) => (
                                <SelectItem key={dex.id} value={dex.id}>
                                  <div className="flex items-center">
                                    <span className="mr-2">{dex.logo}</span>
                                    <span>{dex.name}</span>
                                  </div>
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>

                      <div className="flex justify-end mt-4">
                        <Button variant="outline" size="sm" className="mr-2">
                          Reset
                        </Button>
                        <Button size="sm">Add to Simulation</Button>
                      </div>
                    </div>
                  </div>
                </div>
              </CollapsibleContent>
            </Collapsible>
          </div>
        )}
      </CardContent>
      <CardFooter className="flex justify-between">
        <Button variant="outline">Export Results</Button>
        <Button
          disabled={
            !isConnected ||
            simulationResults.length === 0 ||
            (simulationResults[0] && simulationResults[0].netProfit <= 0)
          }
        >
          Execute Best Path
        </Button>
      </CardFooter>
    </Card>
  )
}
