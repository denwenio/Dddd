"use client"

import { useState } from "react"
import { AlertCircle, ArrowRight, CheckCircle, ExternalLink, Loader2, Play } from 'lucide-react'
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { useArbitrageContract } from "@/hooks/use-contract"
import type { ArbitrageOpportunity, ArbitrageResult } from "@/lib/contract"
import { DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"

interface ArbitrageExecutionProps {
  opportunity: {
    id: number
    pair: string
    sourceExchange: string
    targetExchange: string
    profit: number
    profitPercent: number
    requiredCapital: string
    priceImpact: number
    status: string
    buyPrice: number
    sellPrice: number
    gasEstimate: number
  }
  onClose: () => void
}

export function ArbitrageExecution({ opportunity, onClose }: ArbitrageExecutionProps) {
  const [executionStep, setExecutionStep] = useState(0)
  const [executionProgress, setExecutionProgress] = useState(0)
  const [executionResult, setExecutionResult] = useState<ArbitrageResult | null>(null)
  const [isSimulating, setIsSimulating] = useState(false)
  const [simulationResult, setSimulationResult] = useState<{ profit: string; priceImpact: string } | null>(null)

  const { isConnected, isLoading, executeArbitrage, calculateExpectedProfit } = useArbitrageContract()

  // Convert the UI opportunity to the format expected by the contract
  const prepareOpportunity = (): ArbitrageOpportunity => {
    // In a real implementation, these would be actual token addresses and DEX addresses
    // For this example, we're using placeholders
    const path = [
      `0x${opportunity.pair.split("/")[0].toLowerCase()}address`, // Token A address
      `0x${opportunity.pair.split("/")[1].toLowerCase()}address`, // Token B address
    ]

    const dexes = [
      `0x${opportunity.sourceExchange.replace(/\s+/g, "").toLowerCase()}address`, // Source DEX address
      `0x${opportunity.targetExchange.replace(/\s+/g, "").toLowerCase()}address`, // Target DEX address
    ]

    // In a real implementation, this would be the actual swap data required by the DEXes
    const swapData = [
      "0x", // Placeholder for source DEX swap data
      "0x", // Placeholder for target DEX swap data
    ]

    return {
      path,
      dexes,
      amount: opportunity.requiredCapital.replace(/,/g, ""), // Remove commas
      expectedProfit: opportunity.profit.toString(),
      priceImpact: opportunity.priceImpact.toString(),
      swapData,
    }
  }

  const handleSimulate = async () => {
    if (!isConnected) return

    try {
      setIsSimulating(true)

      const preparedOpportunity = prepareOpportunity()

      // Simulate by calculating expected profit
      const result = await calculateExpectedProfit(
        preparedOpportunity.path,
        preparedOpportunity.amount,
        preparedOpportunity.dexes,
      )

      setSimulationResult(result)
    } catch (err) {
      console.error("Simulation failed:", err)
    } finally {
      setIsSimulating(false)
    }
  }

  const handleExecute = async () => {
    if (!isConnected) return

    try {
      // Reset state
      setExecutionStep(1)
      setExecutionProgress(10)
      setExecutionResult(null)

      // Prepare the opportunity
      const preparedOpportunity = prepareOpportunity()

      // Update progress
      setExecutionProgress(30)
      setExecutionStep(2)

      // Execute the arbitrage
      setTimeout(async () => {
        try {
          setExecutionProgress(60)
          const result = await executeArbitrage(preparedOpportunity)

          // Update progress
          setExecutionProgress(100)
          setExecutionStep(3)
          setExecutionResult(result)
        } catch (err) {
          console.error("Execution failed:", err)
          setExecutionStep(4) // Error state
        }
      }, 1000) // Simulate some delay for better UX
    } catch (err) {
      console.error("Execution preparation failed:", err)
      setExecutionStep(4) // Error state
    }
  }

  return (
    <>
      <DialogHeader>
        <DialogTitle>Execute Arbitrage</DialogTitle>
        <DialogDescription>
          {opportunity.pair} - {opportunity.sourceExchange} to {opportunity.targetExchange}
        </DialogDescription>
      </DialogHeader>
      <Card className="glassmorphism border-0 shadow-none">
        <CardContent className="space-y-4 p-0">
          {!isConnected && (
            <div className="bg-amber-500/10 text-amber-500 p-3 rounded-md flex items-center">
              <AlertCircle className="h-4 w-4 mr-2" />
              <span>Please connect your wallet to execute arbitrage</span>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <h4 className="text-sm font-medium">Profit</h4>
              <p className="text-green-500">
                ${opportunity.profit} ({opportunity.profitPercent}%)
              </p>
            </div>
            <div>
              <h4 className="text-sm font-medium">Required Capital</h4>
              <p>${opportunity.requiredCapital}</p>
            </div>
            <div>
              <h4 className="text-sm font-medium">Price Impact</h4>
              <p className={opportunity.priceImpact > 2 ? "text-amber-500" : "text-green-500"}>
                {opportunity.priceImpact}%
              </p>
            </div>
            <div>
              <h4 className="text-sm font-medium">Gas Estimate</h4>
              <p>${opportunity.gasEstimate}</p>
            </div>
          </div>

          <div>
            <h4 className="text-sm font-medium mb-2">Route Details</h4>
            <div className="rounded-md bg-muted p-3 text-sm">
              <div className="flex items-center gap-2">
                <Badge variant="outline">{opportunity.sourceExchange}</Badge>
                <span>
                  Buy {opportunity.pair.split("/")[0]} at ${opportunity.buyPrice}
                </span>
              </div>
              <ArrowRight className="h-4 w-4 my-2 mx-auto" />
              <div className="flex items-center gap-2">
                <Badge variant="outline">{opportunity.targetExchange}</Badge>
                <span>
                  Sell {opportunity.pair.split("/")[0]} at ${opportunity.sellPrice}
                </span>
              </div>
            </div>
          </div>

          {simulationResult && (
            <div
              className={`rounded-md p-3 text-sm ${
                Number.parseFloat(simulationResult.profit) > 0
                  ? "bg-green-500/10 text-green-500"
                  : "bg-red-500/10 text-red-500"
              }`}
            >
              <h4 className="font-medium mb-1">Simulation Result</h4>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <span className="text-muted-foreground">Expected Profit:</span>
                  <span className="ml-1 font-medium">${simulationResult.profit}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Price Impact:</span>
                  <span className="ml-1 font-medium">{simulationResult.priceImpact}%</span>
                </div>
              </div>
            </div>
          )}

          {executionStep > 0 && (
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span>Execution Progress</span>
                <span>{executionProgress}%</span>
              </div>
              <Progress value={executionProgress} className="h-2" />

              <div className="space-y-2 mt-2">
                <div className="flex items-center">
                  <div className="w-5 h-5 rounded-full flex items-center justify-center bg-primary/20 mr-2">
                    {executionStep > 1 ? (
                      <CheckCircle className="h-4 w-4 text-primary" />
                    ) : executionStep === 1 ? (
                      <Loader2 className="h-4 w-4 text-primary animate-spin" />
                    ) : (
                      <span className="text-xs text-muted-foreground">1</span>
                    )}
                  </div>
                  <span className="text-sm">Preparing transaction</span>
                </div>

                <div className="flex items-center">
                  <div className="w-5 h-5 rounded-full flex items-center justify-center bg-primary/20 mr-2">
                    {executionStep > 2 ? (
                      <CheckCircle className="h-4 w-4 text-primary" />
                    ) : executionStep === 2 ? (
                      <Loader2 className="h-4 w-4 text-primary animate-spin" />
                    ) : (
                      <span className="text-xs text-muted-foreground">2</span>
                    )}
                  </div>
                  <span className="text-sm">Executing arbitrage</span>
                </div>

                <div className="flex items-center">
                  <div className="w-5 h-5 rounded-full flex items-center justify-center bg-primary/20 mr-2">
                    {executionStep > 3 ? (
                      <CheckCircle className="h-4 w-4 text-primary" />
                    ) : executionStep === 3 ? (
                      <Loader2 className="h-4 w-4 text-primary animate-spin" />
                    ) : (
                      <span className="text-xs text-muted-foreground">3</span>
                    )}
                  </div>
                  <span className="text-sm">Confirming transaction</span>
                </div>
              </div>
            </div>
          )}

          {executionResult && (
            <div
              className={`rounded-md p-3 text-sm ${
                executionResult.success ? "bg-green-500/10 text-green-500" : "bg-red-500/10 text-red-500"
              }`}
            >
              <h4 className="font-medium mb-1">
                {executionResult.success ? "Execution Successful" : "Execution Failed"}
              </h4>

              {executionResult.success ? (
                <div className="space-y-2">
                  <div>
                    <span className="text-muted-foreground">Profit:</span>
                    <span className="ml-1 font-medium">${executionResult.profit}</span>
                  </div>

                  <div>
                    <span className="text-muted-foreground">Transaction:</span>
                    <a
                      href={`https://etherscan.io/tx/${executionResult.txHash}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ml-1 font-medium hover:underline flex items-center"
                    >
                      View on Etherscan
                      <ExternalLink className="ml-1 h-3 w-3" />
                    </a>
                  </div>
                </div>
              ) : (
                <div>
                  <span className="text-muted-foreground">Error:</span>
                  <span className="ml-1 font-medium">{executionResult.error}</span>
                </div>
              )}
            </div>
          )}
        </CardContent>
        <CardFooter className="flex justify-between px-0">
          <Button variant="outline" onClick={onClose} disabled={isLoading || isSimulating}>
            Close
          </Button>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={handleSimulate}
              disabled={!isConnected || isLoading || isSimulating || executionStep > 0}
            >
              {isSimulating ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Simulating
                </>
              ) : (
                "Simulate"
              )}
            </Button>
            <Button onClick={handleExecute} disabled={!isConnected || isLoading || isSimulating || executionStep > 0}>
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Executing
                </>
              ) : (
                <>
                  <Play className="mr-2 h-4 w-4" />
                  Execute Now
                </>
              )}
            </Button>
          </div>
        </CardFooter>
      </Card>
    </>
  )
}
