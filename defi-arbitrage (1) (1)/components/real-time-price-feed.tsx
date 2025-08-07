"use client"

import { useState, useEffect } from "react"
import { RefreshCw, TrendingDown, TrendingUp } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Button } from "@/components/ui/button"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"

// Token data with logos
const tokens = [
  { symbol: "ETH", name: "Ethereum", logo: "🔷", decimals: 18 },
  { symbol: "WBTC", name: "Wrapped Bitcoin", logo: "₿", decimals: 8 },
  { symbol: "USDT", name: "Tether", logo: "💵", decimals: 6 },
  { symbol: "USDC", name: "USD Coin", logo: "💲", decimals: 6 },
  { symbol: "DAI", name: "Dai", logo: "🔶", decimals: 18 },
  { symbol: "LINK", name: "Chainlink", logo: "🔗", decimals: 18 },
  { symbol: "UNI", name: "Uniswap", logo: "🦄", decimals: 18 },
  { symbol: "AAVE", name: "Aave", logo: "👻", decimals: 18 },
  { symbol: "SUSHI", name: "SushiSwap", logo: "🍣", decimals: 18 },
  { symbol: "COMP", name: "Compound", logo: "🟢", decimals: 18 },
]

// DEX data with logos
const dexes = [
  { id: "uniswap_v3", name: "Uniswap V3", logo: "🦄" },
  { id: "sushiswap", name: "SushiSwap", logo: "🍣" },
  { id: "curve", name: "Curve", logo: "🔄" },
  { id: "balancer", name: "Balancer", logo: "⚖️" },
  { id: "dodo", name: "DODO", logo: "🐦" },
]

interface PriceData {
  symbol: string
  price: number
  change24h: number
  volume24h: number
  lastUpdated: string
  prices: {
    [dex: string]: {
      price: number
      difference: number
    }
  }
}

export function RealTimePriceFeed() {
  const [priceData, setPriceData] = useState<PriceData[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null)
  const [autoRefresh, setAutoRefresh] = useState(true)

  // Simulate fetching price data
  const fetchPriceData = async () => {
    setIsLoading(true)

    try {
      // In a real implementation, this would fetch from multiple APIs with fallbacks
      // For now, we'll generate mock data with better error simulation
      await new Promise(resolve => setTimeout(resolve, 500)) // Simulate API delay
      
      const mockData: PriceData[] = tokens.map((token) => {
        const basePrice = getBasePrice(token.symbol)
        const change24h = Math.random() * 10 - 5 // -5% to +5%

        // Generate different prices for each DEX with small variations
        const dexPrices: { [dex: string]: { price: number; difference: number } } = {}
        dexes.forEach((dex) => {
          // Add a small random variation for each DEX
          const variation = (Math.random() * 2 - 1) * 0.01 // -1% to +1%
          const dexPrice = basePrice * (1 + variation)
          dexPrices[dex.id] = {
            price: dexPrice,
            difference: (dexPrice / basePrice - 1) * 100, // Percentage difference from base price
          }
        })

        return {
          symbol: token.symbol,
          price: basePrice,
          change24h,
          volume24h: Math.random() * 100000000 + 10000000, // $10M to $110M
          lastUpdated: new Date().toISOString(),
          prices: dexPrices,
        }
      })

      setPriceData(mockData)
      setLastUpdated(new Date())
    } catch (error) {
      console.warn("Price data fetch failed, using cached data")
      // Keep existing data if available, or show empty state
    } finally {
      setIsLoading(false)
    }
  }

  // Get a realistic base price for each token
  const getBasePrice = (symbol: string): number => {
    switch (symbol) {
      case "ETH":
        return 3500 + (Math.random() * 200 - 100) // ~$3500
      case "WBTC":
        return 62000 + (Math.random() * 1000 - 500) // ~$62000
      case "USDT":
        return 1 + (Math.random() * 0.01 - 0.005) // ~$1
      case "USDC":
        return 1 + (Math.random() * 0.01 - 0.005) // ~$1
      case "DAI":
        return 1 + (Math.random() * 0.01 - 0.005) // ~$1
      case "LINK":
        return 15 + (Math.random() * 1 - 0.5) // ~$15
      case "UNI":
        return 7 + (Math.random() * 0.5 - 0.25) // ~$7
      case "AAVE":
        return 90 + (Math.random() * 5 - 2.5) // ~$90
      case "SUSHI":
        return 1.2 + (Math.random() * 0.1 - 0.05) // ~$1.2
      case "COMP":
        return 60 + (Math.random() * 3 - 1.5) // ~$60
      default:
        return 1
    }
  }

  // Format currency values
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
      maximumFractionDigits: value < 10 ? 4 : 2,
    }).format(value)
  }

  // Format large numbers with abbreviations
  const formatNumber = (value: number) => {
    if (value >= 1e9) return `${(value / 1e9).toFixed(2)}B`
    if (value >= 1e6) return `${(value / 1e6).toFixed(2)}M`
    if (value >= 1e3) return `${(value / 1e3).toFixed(2)}K`
    return value.toFixed(2)
  }

  // Initial data fetch
  useEffect(() => {
    fetchPriceData()
  }, [])

  // Auto-refresh every 30 seconds
  useEffect(() => {
    let intervalId: NodeJS.Timeout | null = null

    if (autoRefresh) {
      intervalId = setInterval(() => {
        fetchPriceData()
      }, 30000) // 30 seconds
    }

    return () => {
      if (intervalId) clearInterval(intervalId)
    }
  }, [autoRefresh])

  // Find the token with the logo
  const getTokenLogo = (symbol: string) => {
    const token = tokens.find((t) => t.symbol === symbol)
    return token ? token.logo : ""
  }

  // Find the DEX with the logo
  const getDexLogo = (id: string) => {
    const dex = dexes.find((d) => d.id === id)
    return dex ? dex.logo : ""
  }

  // Find the DEX name
  const getDexName = (id: string) => {
    const dex = dexes.find((d) => d.id === id)
    return dex ? dex.name : id
  }

  // Find the largest price difference for a token
  const getLargestPriceDifference = (token: PriceData) => {
    let maxDiff = 0
    let maxDexes: string[] = []

    // Find all DEX pairs and their price differences
    const dexIds = Object.keys(token.prices)
    for (let i = 0; i < dexIds.length; i++) {
      for (let j = i + 1; j < dexIds.length; j++) {
        const dex1 = dexIds[i]
        const dex2 = dexIds[j]
        const price1 = token.prices[dex1].price
        const price2 = token.prices[dex2].price

        // Calculate absolute percentage difference
        const diff = Math.abs((price1 / price2 - 1) * 100)

        if (diff > maxDiff) {
          maxDiff = diff
          maxDexes = [dex1, dex2]
        }
      }
    }

    return {
      difference: maxDiff,
      dexes: maxDexes,
      buy:
        maxDexes.length === 2
          ? token.prices[maxDexes[0]].price < token.prices[maxDexes[1]].price
            ? maxDexes[0]
            : maxDexes[1]
          : "",
      sell:
        maxDexes.length === 2
          ? token.prices[maxDexes[0]].price > token.prices[maxDexes[1]].price
            ? maxDexes[0]
            : maxDexes[1]
          : "",
    }
  }

  return (
    <Card className="glassmorphism">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <div>
          <CardTitle>Real-Time Price Feed</CardTitle>
          <CardDescription>
            Live token prices across different DEXs
            {lastUpdated && <span className="ml-2 text-xs">Last updated: {lastUpdated.toLocaleTimeString()}</span>}
          </CardDescription>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setAutoRefresh(!autoRefresh)}
            className={autoRefresh ? "bg-primary/10" : ""}
          >
            Auto-Refresh
          </Button>
          <Button variant="outline" size="icon" onClick={fetchPriceData} disabled={isLoading}>
            <RefreshCw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="rounded-md border">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="text-left py-2 px-3">Token</th>
                  <th className="text-right py-2 px-3">Price</th>
                  <th className="text-right py-2 px-3">24h Change</th>
                  <th className="text-right py-2 px-3">24h Volume</th>
                  <th className="text-left py-2 px-3">Arbitrage Opportunity</th>
                </tr>
              </thead>
              <tbody>
                {isLoading
                  ? // Loading skeletons
                    Array(5)
                      .fill(0)
                      .map((_, index) => (
                        <tr key={`skeleton-${index}`} className="border-b">
                          <td className="py-3 px-3">
                            <Skeleton className="h-6 w-24" />
                          </td>
                          <td className="py-3 px-3 text-right">
                            <Skeleton className="h-6 w-20 ml-auto" />
                          </td>
                          <td className="py-3 px-3 text-right">
                            <Skeleton className="h-6 w-16 ml-auto" />
                          </td>
                          <td className="py-3 px-3 text-right">
                            <Skeleton className="h-6 w-20 ml-auto" />
                          </td>
                          <td className="py-3 px-3">
                            <Skeleton className="h-6 w-40" />
                          </td>
                        </tr>
                      ))
                  : priceData
                      .sort((a, b) => {
                        // Sort by arbitrage opportunity size (largest first)
                        const diffA = getLargestPriceDifference(a).difference
                        const diffB = getLargestPriceDifference(b).difference
                        return diffB - diffA
                      })
                      .map((token) => {
                        const priceDiff = getLargestPriceDifference(token)
                        return (
                          <tr key={token.symbol} className="border-b hover:bg-muted/50">
                            <td className="py-3 px-3">
                              <div className="flex items-center">
                                <span className="mr-2">{getTokenLogo(token.symbol)}</span>
                                <span className="font-medium">{token.symbol}</span>
                              </div>
                            </td>
                            <td className="py-3 px-3 text-right font-medium">{formatCurrency(token.price)}</td>
                            <td className="py-3 px-3 text-right">
                              <div className="flex items-center justify-end">
                                {token.change24h > 0 ? (
                                  <TrendingUp className="h-4 w-4 mr-1 text-green-500" />
                                ) : (
                                  <TrendingDown className="h-4 w-4 mr-1 text-red-500" />
                                )}
                                <span className={token.change24h > 0 ? "text-green-500" : "text-red-500"}>
                                  {token.change24h > 0 ? "+" : ""}
                                  {token.change24h.toFixed(2)}%
                                </span>
                              </div>
                            </td>
                            <td className="py-3 px-3 text-right">${formatNumber(token.volume24h)}</td>
                            <td className="py-3 px-3">
                              {priceDiff.difference > 0.1 ? (
                                <TooltipProvider>
                                  <Tooltip>
                                    <TooltipTrigger asChild>
                                      <div className="flex items-center">
                                        <Badge
                                          className={`
                                          ${
                                            priceDiff.difference > 0.5
                                              ? "bg-green-500/20 text-green-500"
                                              : "bg-amber-500/20 text-amber-500"
                                          }
                                        `}
                                        >
                                          {priceDiff.difference.toFixed(2)}% Spread
                                        </Badge>
                                        <span className="ml-2 text-xs">
                                          {getDexLogo(priceDiff.buy)} → {getDexLogo(priceDiff.sell)}
                                        </span>
                                      </div>
                                    </TooltipTrigger>
                                    <TooltipContent>
                                      <p>
                                        Buy on {getDexName(priceDiff.buy)} at{" "}
                                        {formatCurrency(token.prices[priceDiff.buy].price)}
                                      </p>
                                      <p>
                                        Sell on {getDexName(priceDiff.sell)} at{" "}
                                        {formatCurrency(token.prices[priceDiff.sell].price)}
                                      </p>
                                      <p className="text-green-500 font-medium mt-1">
                                        Potential profit: {priceDiff.difference.toFixed(2)}%
                                      </p>
                                    </TooltipContent>
                                  </Tooltip>
                                </TooltipProvider>
                              ) : (
                                <span className="text-muted-foreground text-sm">No significant opportunity</span>
                              )}
                            </td>
                          </tr>
                        )
                      })}
              </tbody>
            </table>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
