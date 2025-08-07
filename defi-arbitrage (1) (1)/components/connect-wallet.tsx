"use client"

import { useState, useEffect } from "react"
import { Wallet, ExternalLink } from 'lucide-react'
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { useArbitrageContract } from "@/hooks/use-contract"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"

export function ConnectWallet() {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [walletAddress, setWalletAddress] = useState("")
  const [networkName, setNetworkName] = useState("")
  const [networkError, setNetworkError] = useState(false)

  const { provider, isConnected, connectWallet, isLoading, error, contractAddress } = useArbitrageContract()

  // Get wallet address and network when connected
  useEffect(() => {
    const getWalletInfo = async () => {
      if (provider && isConnected) {
        try {
          const signer = provider.getSigner()
          const address = await signer.getAddress()
          setWalletAddress(address)

          const network = await provider.getNetwork()
          setNetworkName(network.name)

          // Check if we're on the correct network (e.g., mainnet or a specific testnet)
          // This would depend on your deployment environment
          const isCorrectNetwork = network.chainId === 1 // Ethereum mainnet
          setNetworkError(!isCorrectNetwork)
        } catch (err) {
          console.error("Failed to get wallet info:", err)
        }
      }
    }

    getWalletInfo()
  }, [provider, isConnected])

  const handleConnect = async () => {
    await connectWallet()
    setIsDialogOpen(false)
  }

  const formatAddress = (address: string) => {
    return address ? `${address.substring(0, 6)}...${address.substring(address.length - 4)}` : ""
  }

  if (isConnected && walletAddress) {
    return (
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="outline" className={`text-xs ${networkError ? "border-red-500 text-red-500" : ""}`}>
              <Wallet className="mr-2 h-3 w-3" />
              {formatAddress(walletAddress)}
              {networkError && " (Wrong Network)"}
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            <div className="space-y-2 p-1">
              <p className="text-xs">Connected to {networkName}</p>
              <p className="text-xs">Contract: {formatAddress(contractAddress)}</p>
              <a
                href={`https://etherscan.io/address/${walletAddress}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center text-xs text-primary hover:underline"
              >
                View on Etherscan
                <ExternalLink className="ml-1 h-3 w-3" />
              </a>
            </div>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    )
  }

  return (
    <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <Wallet className="mr-2 h-3 w-3" />
          Connect
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Connect Wallet</DialogTitle>
          <DialogDescription>Connect your wallet to access all features</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          {error && <div className="bg-red-500/10 text-red-500 p-3 rounded-md text-sm">{error}</div>}
          <Button onClick={handleConnect} disabled={isLoading} className="w-full">
            {isLoading ? "Connecting..." : "MetaMask"}
          </Button>
          <Button onClick={handleConnect} disabled={isLoading} className="w-full">
            {isLoading ? "Connecting..." : "WalletConnect"}
          </Button>
          <Button onClick={handleConnect} disabled={isLoading} className="w-full">
            {isLoading ? "Connecting..." : "Coinbase Wallet"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
