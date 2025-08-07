import { ethers } from "ethers"

// This is a simplified ABI for an arbitrage contract
// In a real implementation, you would import the full ABI from a JSON file
export const ARBITRAGE_CONTRACT_ABI = [
  // View functions
  "function checkArbitrageOpportunity(address[] path, address[] dexes) view returns (bool, uint256)",
  "function calculateExpectedProfit(address[] path, uint256 amount, address[] dexes) view returns (uint256, uint256)",
  "function getMinProfitThreshold() view returns (uint256)",
  "function getMaxBorrowAmount() view returns (uint256)",
  "function getCooldownPeriod() view returns (uint256)",
  "function isTokenBlacklisted(address token) view returns (bool)",
  "function getMaxPriceImpact() view returns (uint256)",

  // Write functions
  "function executeArbitrage(address[] path, uint256 amount, address[] dexes, bytes[] swapData) returns (uint256)",
  "function executeMultiHopArbitrage(address[] path, uint256 amount, address[] dexes, bytes[] swapData) returns (uint256)",

  // Events
  "event ArbitrageExecuted(address indexed executor, address[] path, uint256 profit, uint256 timestamp)",
  "event ProfitGenerated(address indexed token, uint256 amount, uint256 timestamp)",
  "event PriceImpactExceeded(address[] path, uint256 priceImpact, uint256 maxAllowed)",
]

// Contract address - this would typically come from an environment variable
export const ARBITRAGE_CONTRACT_ADDRESS = "0x1234567890123456789012345678901234567890"

// Function to get a contract instance
export function getArbitrageContract(
  provider: ethers.providers.Web3Provider | ethers.providers.JsonRpcProvider,
  withSigner = false,
) {
  const contract = new ethers.Contract(ARBITRAGE_CONTRACT_ADDRESS, ARBITRAGE_CONTRACT_ABI, provider)

  if (withSigner) {
    return contract.connect(provider.getSigner())
  }

  return contract
}

// Types for contract interactions
export interface ArbitrageOpportunity {
  path: string[]
  dexes: string[]
  amount: string
  expectedProfit: string
  priceImpact: string
  swapData: string[]
}

export interface ArbitrageResult {
  success: boolean
  profit: string
  txHash: string
  error?: string
}

// Helper function to format token amounts from wei
export function formatTokenAmount(amount: string, decimals = 18): string {
  return ethers.utils.formatUnits(amount, decimals)
}

// Helper function to parse token amounts to wei
export function parseTokenAmount(amount: string, decimals = 18): ethers.BigNumber {
  return ethers.utils.parseUnits(amount, decimals)
}
