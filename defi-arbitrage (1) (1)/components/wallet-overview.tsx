"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { ArrowUpRight, Copy, RefreshCw, WalletIcon } from 'lucide-react'
import { useArbitrageContract } from "@/hooks/use-contract"
import { formatEther } from "ethers"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { useToast } from "@/hooks/use-toast"

export function WalletOverview() {
  const { address, balance, isConnected } = useArbitrageContract()
  const { toast } = useToast()

  const handleCopyAddress = () => {
    if (address) {
      navigator.clipboard.writeText(address)
      toast({
        title: "Address Copied!",
        description: "Your wallet address has been copied to clipboard.",
      })
    }
  }

  return (
    <Card className="glassmorphism">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">Wallet Overview</CardTitle>
        <WalletIcon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">
          {isConnected ? `${parseFloat(formatEther(balance || 0n)).toFixed(4)} ETH` : "Connect Wallet"}
        </div>
        <p className="text-xs text-muted-foreground">Current balance in connected wallet</p>

        <Separator className="my-4" />

        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Address:</span>
            {isConnected ? (
              <div className="flex items-center gap-2">
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <span className="font-mono text-xs truncate max-w-[120px] sm:max-w-none">
                        {address?.slice(0, 6)}...{address?.slice(-4)}
                      </span>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>{address}</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
                <Button variant="ghost" size="icon" className="h-6 w-6" onClick={handleCopyAddress}>
                  <Copy className="h-3 w-3" />
                </Button>
              </div>
            ) : (
              <span className="text-muted-foreground">N/A</span>
            )}
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Network:</span>
            <span>{isConnected ? "Ethereum Mainnet" : "N/A"}</span> {/* Placeholder, ideally dynamic */}
          </div>
        </div>

        <div className="mt-4 flex gap-2">
          <Button variant="outline" size="sm" className="flex-1" disabled={!isConnected}>
            <RefreshCw className="mr-2 h-3.5 w-3.5" />
            Refresh Balance
          </Button>
          <Button variant="outline" size="sm" className="flex-1" disabled={!isConnected}>
            <ArrowUpRight className="mr-2 h-3.5 w-3.5" />
            View on Etherscan
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
