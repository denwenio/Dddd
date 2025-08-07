"use client"

import { useEffect, useState } from "react"
import { AlertCircle, CheckCircle, Info } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { useArbitrageContract } from "@/hooks/use-contract"

export function ContractStatus() {
  const { isConnected, contractSettings, contractAddress, error } = useArbitrageContract()

  const [gasPrice, setGasPrice] = useState<string | null>(null)

  // Fetch current gas price
  useEffect(() => {
    const fetchGasPrice = async () => {
      try {
        // Try primary API first
        const response = await fetch("https://api.etherscan.io/api?module=gastracker&action=gasoracle&apikey=YourApiKeyToken")
        const data = await response.json()
        if (data.status === "1") {
          setGasPrice(data.result.ProposeGasPrice)
          return
        }
        
        // Fallback to alternative API
        const fallbackResponse = await fetch("https://gasstation-mainnet.matic.network/v2")
        const fallbackData = await fallbackResponse.json()
        if (fallbackData.standard) {
          setGasPrice(Math.round(fallbackData.standard.maxFee))
          return
        }
        
        // If both fail, use a reasonable default
        setGasPrice("30")
      } catch (err) {
        console.warn("Gas price APIs unavailable, using default value")
        setGasPrice("30") // Default fallback value
      }
    }

    fetchGasPrice()
    const interval = setInterval(fetchGasPrice, 30000) // Update every 30 seconds

    return () => clearInterval(interval)
  }, [])

  if (!isConnected) {
    return (
      <Card className="glassmorphism border-amber-500/30">
        <CardHeader className="flex flex-row items-center space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Contract Status</CardTitle>
          <Badge variant="outline" className="ml-auto bg-amber-500/20 text-amber-500">
            Not Connected
          </Badge>
        </CardHeader>
        <CardContent>
          <div className="flex items-center text-amber-500">
            <AlertCircle className="mr-2 h-4 w-4" />
            <p className="text-sm">Connect your wallet to interact with the contract</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (error) {
    return (
      <Card className="glassmorphism border-red-500/30">
        <CardHeader className="flex flex-row items-center space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Contract Status</CardTitle>
          <Badge variant="outline" className="ml-auto bg-red-500/20 text-red-500">
            Error
          </Badge>
        </CardHeader>
        <CardContent>
          <div className="flex items-center text-red-500">
            <AlertCircle className="mr-2 h-4 w-4" />
            <p className="text-sm">{error}</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="glassmorphism border-green-500/30">
      <CardHeader className="flex flex-row items-center space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">Contract Status</CardTitle>
        <Badge variant="outline" className="ml-auto bg-green-500/20 text-green-500">
          Connected
        </Badge>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center text-green-500">
          <CheckCircle className="mr-2 h-4 w-4" />
          <p className="text-sm">Contract ready for arbitrage execution</p>
        </div>

        <div className="grid grid-cols-2 gap-2 text-xs">
          <div>
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <div className="flex items-center">
                    <span className="text-muted-foreground">Min Profit:</span>
                    <Info className="ml-1 h-3 w-3 text-muted-foreground" />
                  </div>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Minimum profit required to execute an arbitrage</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
            <p className="font-medium">${contractSettings.minProfitThreshold}</p>
          </div>

          <div>
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <div className="flex items-center">
                    <span className="text-muted-foreground">Max Borrow:</span>
                    <Info className="ml-1 h-3 w-3 text-muted-foreground" />
                  </div>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Maximum amount that can be borrowed for flashloans</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
            <p className="font-medium">${contractSettings.maxBorrowAmount}</p>
          </div>

          <div>
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <div className="flex items-center">
                    <span className="text-muted-foreground">Cooldown:</span>
                    <Info className="ml-1 h-3 w-3 text-muted-foreground" />
                  </div>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Cooldown period between arbitrage executions (seconds)</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
            <p className="font-medium">{contractSettings.cooldownPeriod}s</p>
          </div>

          <div>
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <div className="flex items-center">
                    <span className="text-muted-foreground">Max Impact:</span>
                    <Info className="ml-1 h-3 w-3 text-muted-foreground" />
                  </div>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Maximum allowed price impact for trades</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
            <p className="font-medium">{contractSettings.maxPriceImpact}%</p>
          </div>
        </div>

        <div className="flex justify-between items-center text-xs pt-2 border-t border-border">
          <div>
            <span className="text-muted-foreground">Contract:</span>
            <a
              href={`https://etherscan.io/address/${contractAddress}`}
              target="_blank"
              rel="noopener noreferrer"
              className="ml-1 font-medium text-primary hover:underline"
            >
              {contractAddress.substring(0, 6)}...{contractAddress.substring(contractAddress.length - 4)}
            </a>
          </div>

          {gasPrice && (
            <div>
              <span className="text-muted-foreground">Gas:</span>
              <span className="ml-1 font-medium">{gasPrice} Gwei</span>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
