"use client"

import { useState, useEffect, useCallback } from "react"
import { ethers } from "ethers"
import {
  getArbitrageContract,
  ARBITRAGE_CONTRACT_ADDRESS,
  type ArbitrageOpportunity,
  type ArbitrageResult,
  formatTokenAmount,
  parseTokenAmount,
} from "@/lib/contract"

export function useArbitrageContract() {
  const [provider, setProvider] = useState<ethers.providers.Web3Provider | null>(null)
  const [contract, setContract] = useState<ethers.Contract | null>(null)
  const [contractWithSigner, setContractWithSigner] = useState<ethers.Contract | null>(null)
  const [isConnected, setIsConnected] = useState(false)
  const [contractSettings, setContractSettings] = useState({
    minProfitThreshold: "0",
    maxBorrowAmount: "0",
    cooldownPeriod: "0",
    maxPriceImpact: "0",
  })
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Initialize provider and contract when window is available
  useEffect(() => {
    const init = async () => {
      if (typeof window !== "undefined" && window.ethereum) {
        try {
          // Create a provider from browser ethereum object
          const provider = new ethers.providers.Web3Provider(window.ethereum)
          setProvider(provider)

          // Create contract instance
          const contract = getArbitrageContract(provider)
          setContract(contract)

          // Check if already connected
          const accounts = await provider.listAccounts()
          if (accounts.length > 0) {
            const contractWithSigner = getArbitrageContract(provider, true)
            setContractWithSigner(contractWithSigner)
            setIsConnected(true)
            await loadContractSettings(contract)
          }
        } catch (err) {
          console.error("Failed to initialize contract:", err)
          setError("Failed to initialize contract connection")
        }
      }
    }

    init()
  }, [])

  // Load contract settings
  const loadContractSettings = async (contract: ethers.Contract) => {
    try {
      const [minProfitThreshold, maxBorrowAmount, cooldownPeriod, maxPriceImpact] = await Promise.all([
        contract.getMinProfitThreshold(),
        contract.getMaxBorrowAmount(),
        contract.getCooldownPeriod(),
        contract.getMaxPriceImpact(),
      ])

      setContractSettings({
        minProfitThreshold: formatTokenAmount(minProfitThreshold.toString()),
        maxBorrowAmount: formatTokenAmount(maxBorrowAmount.toString()),
        cooldownPeriod: cooldownPeriod.toString(),
        maxPriceImpact: (Number(maxPriceImpact.toString()) / 100).toString(), // Assuming stored as basis points
      })
    } catch (err) {
      console.error("Failed to load contract settings:", err)
      setError("Failed to load contract settings")
    }
  }

  // Connect wallet and get signer
  const connectWallet = useCallback(async () => {
    if (!provider) return

    try {
      setIsLoading(true)
      setError(null)

      // Request account access
      await provider.send("eth_requestAccounts", [])

      // Get contract with signer
      const contractWithSigner = getArbitrageContract(provider, true)
      setContractWithSigner(contractWithSigner)
      setIsConnected(true)

      // Load contract settings
      if (contract) {
        await loadContractSettings(contract)
      }
    } catch (err) {
      console.error("Failed to connect wallet:", err)
      setError("Failed to connect wallet")
    } finally {
      setIsLoading(false)
    }
  }, [provider, contract])

  // Check if an arbitrage opportunity is profitable
  const checkArbitrageOpportunity = useCallback(
    async (path: string[], dexes: string[]): Promise<{ isProfitable: boolean; expectedProfit: string }> => {
      if (!contract) {
        throw new Error("Contract not initialized")
      }

      try {
        const [isProfitable, expectedProfit] = await contract.checkArbitrageOpportunity(path, dexes)
        return {
          isProfitable,
          expectedProfit: formatTokenAmount(expectedProfit.toString()),
        }
      } catch (err) {
        console.error("Failed to check arbitrage opportunity:", err)
        throw new Error("Failed to check arbitrage opportunity")
      }
    },
    [contract],
  )

  // Calculate expected profit for an arbitrage opportunity
  const calculateExpectedProfit = useCallback(
    async (path: string[], amount: string, dexes: string[]): Promise<{ profit: string; priceImpact: string }> => {
      if (!contract) {
        throw new Error("Contract not initialized")
      }

      try {
        const parsedAmount = parseTokenAmount(amount)
        const [profit, priceImpact] = await contract.calculateExpectedProfit(path, parsedAmount, dexes)

        return {
          profit: formatTokenAmount(profit.toString()),
          priceImpact: (Number(priceImpact.toString()) / 100).toFixed(2), // Assuming stored as basis points
        }
      } catch (err) {
        console.error("Failed to calculate expected profit:", err)
        throw new Error("Failed to calculate expected profit")
      }
    },
    [contract],
  )

  // Execute an arbitrage opportunity
  const executeArbitrage = useCallback(
    async (opportunity: ArbitrageOpportunity): Promise<ArbitrageResult> => {
      if (!contractWithSigner) {
        throw new Error("Contract with signer not initialized")
      }

      try {
        setIsLoading(true)
        setError(null)

        const parsedAmount = parseTokenAmount(opportunity.amount)

        // Execute the transaction
        const tx = await contractWithSigner.executeArbitrage(
          opportunity.path,
          parsedAmount,
          opportunity.dexes,
          opportunity.swapData,
        )

        // Wait for transaction to be mined
        const receipt = await tx.wait()

        // Find the ArbitrageExecuted event
        const event = receipt.events?.find((e: any) => e.event === "ArbitrageExecuted")

        // Extract profit from event
        const profit = event ? formatTokenAmount(event.args.profit.toString()) : "0"

        return {
          success: true,
          profit,
          txHash: receipt.transactionHash,
        }
      } catch (err: any) {
        console.error("Failed to execute arbitrage:", err)
        return {
          success: false,
          profit: "0",
          txHash: "",
          error: err.message || "Failed to execute arbitrage",
        }
      } finally {
        setIsLoading(false)
      }
    },
    [contractWithSigner],
  )

  // Execute a multi-hop arbitrage opportunity
  const executeMultiHopArbitrage = useCallback(
    async (opportunity: ArbitrageOpportunity): Promise<ArbitrageResult> => {
      if (!contractWithSigner) {
        throw new Error("Contract with signer not initialized")
      }

      try {
        setIsLoading(true)
        setError(null)

        const parsedAmount = parseTokenAmount(opportunity.amount)

        // Execute the transaction
        const tx = await contractWithSigner.executeMultiHopArbitrage(
          opportunity.path,
          parsedAmount,
          opportunity.dexes,
          opportunity.swapData,
        )

        // Wait for transaction to be mined
        const receipt = await tx.wait()

        // Find the ArbitrageExecuted event
        const event = receipt.events?.find((e: any) => e.event === "ArbitrageExecuted")

        // Extract profit from event
        const profit = event ? formatTokenAmount(event.args.profit.toString()) : "0"

        return {
          success: true,
          profit,
          txHash: receipt.transactionHash,
        }
      } catch (err: any) {
        console.error("Failed to execute multi-hop arbitrage:", err)
        return {
          success: false,
          profit: "0",
          txHash: "",
          error: err.message || "Failed to execute multi-hop arbitrage",
        }
      } finally {
        setIsLoading(false)
      }
    },
    [contractWithSigner],
  )

  // Check if a token is blacklisted
  const isTokenBlacklisted = useCallback(
    async (tokenAddress: string): Promise<boolean> => {
      if (!contract) {
        throw new Error("Contract not initialized")
      }

      try {
        return await contract.isTokenBlacklisted(tokenAddress)
      } catch (err) {
        console.error("Failed to check if token is blacklisted:", err)
        throw new Error("Failed to check if token is blacklisted")
      }
    },
    [contract],
  )

  return {
    provider,
    contract,
    contractWithSigner,
    isConnected,
    contractSettings,
    isLoading,
    error,
    connectWallet,
    checkArbitrageOpportunity,
    calculateExpectedProfit,
    executeArbitrage,
    executeMultiHopArbitrage,
    isTokenBlacklisted,
    contractAddress: ARBITRAGE_CONTRACT_ADDRESS,
  }
}
