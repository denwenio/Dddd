"use client"

import { useMemo } from "react"
import { Badge } from "@/components/ui/badge"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"

// Token data with logos
const tokens = [
  { symbol: "ETH", name: "Ethereum", logo: "🔷", color: "#627EEA" },
  { symbol: "WBTC", name: "Wrapped Bitcoin", logo: "₿", color: "#F7931A" },
  { symbol: "USDT", name: "Tether", logo: "💵", color: "#26A17B" },
  { symbol: "USDC", name: "USD Coin", logo: "💲", color: "#2775CA" },
  { symbol: "DAI", name: "Dai", logo: "🔶", color: "#F5AC37" },
  { symbol: "LINK", name: "Chainlink", logo: "🔗", color: "#2A5ADA" },
  { symbol: "UNI", name: "Uniswap", logo: "🦄", color: "#FF007A" },
  { symbol: "AAVE", name: "Aave", logo: "👻", color: "#B6509E" },
  { symbol: "SUSHI", name: "SushiSwap", logo: "🍣", color: "#FA52A0" },
  { symbol: "COMP", name: "Compound", logo: "🟢", color: "#00D395" },
]

// DEX data with logos
const dexes = [
  { id: "uniswap_v3", name: "Uniswap V3", logo: "🦄", color: "#FF007A" },
  { id: "sushiswap", name: "SushiSwap", logo: "🍣", color: "#FA52A0" },
  { id: "curve", name: "Curve", logo: "🔄", color: "#A5A4CE" },
  { id: "balancer", name: "Balancer", logo: "⚖️", color: "#1E1E1E" },
  { id: "dodo", name: "DODO", logo: "🐦", color: "#FFC700" },
]

// Get token details
const getToken = (symbol: string) => {
  return tokens.find((t) => t.symbol === symbol) || tokens[0]
}

// Get DEX details
const getDex = (id: string) => {
  return dexes.find((d) => d.id === id) || dexes[0]
}

interface SimulationPathVisualizerProps {
  path: {
    id: number
    name: string
    path: {
      token: string
      dex: string
      action: string
    }[]
    baseAmount: number
  }
}

export function SimulationPathVisualizer({ path }: SimulationPathVisualizerProps) {
  const nodeRadius = 30
  const nodeSpacing = 150
  const height = 200

  const nodes = useMemo(() => {
    return path.path.map((step, index) => {
      const token = getToken(step.token)
      return {
        id: index,
        x: 80 + index * nodeSpacing,
        y: height / 2,
        token: step.token,
        tokenName: token.name,
        logo: token.logo,
        color: token.color,
      }
    })
  }, [path])

  const edges = useMemo(() => {
    return path.path.slice(0, -1).map((step, index) => {
      const dex = getDex(step.dex)
      return {
        id: index,
        source: index,
        target: index + 1,
        dex: step.dex,
        dexName: dex.name,
        logo: dex.logo,
        color: dex.color,
      }
    })
  }, [path])

  const svgWidth = nodes.length > 1 ? nodes[nodes.length - 1].x + 80 : 160

  return (
    <div className="w-full overflow-x-auto">
      <div className="min-w-[500px]">
        <svg width={svgWidth} height={height} className="mx-auto">
          {/* Edges */}
          {edges.map((edge) => (
            <g key={`edge-${edge.id}`}>
              {/* Edge line */}
              <line
                x1={nodes[edge.source].x + nodeRadius}
                y1={nodes[edge.source].y}
                x2={nodes[edge.target].x - nodeRadius}
                y2={nodes[edge.target].y}
                stroke="currentColor"
                strokeOpacity={0.3}
                strokeWidth={2}
              />

              {/* Arrow */}
              <polygon
                points={`${nodes[edge.target].x - nodeRadius - 8},${nodes[edge.target].y - 5} ${nodes[edge.target].x - nodeRadius},${nodes[edge.target].y} ${nodes[edge.target].x - nodeRadius - 8},${nodes[edge.target].y + 5}`}
                fill="currentColor"
                fillOpacity={0.5}
              />

              {/* DEX label */}
              <foreignObject
                x={(nodes[edge.source].x + nodeRadius + (nodes[edge.target].x - nodeRadius)) / 2 - 40}
                y={nodes[edge.source].y - 15}
                width={80}
                height={30}
              >
                <div className="flex items-center justify-center h-full">
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Badge variant="outline" className="bg-background/80 backdrop-blur-sm">
                          {edge.logo} {edge.dexName}
                        </Badge>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Exchange: {edge.dexName}</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </div>
              </foreignObject>
            </g>
          ))}

          {/* Nodes */}
          {nodes.map((node) => (
            <g key={`node-${node.id}`}>
              {/* Node circle */}
              <circle
                cx={node.x}
                cy={node.y}
                r={nodeRadius}
                fill="currentColor"
                fillOpacity={0.05}
                stroke="currentColor"
                strokeOpacity={0.2}
                strokeWidth={2}
              />

              {/* Token symbol */}
              <foreignObject
                x={node.x - nodeRadius}
                y={node.y - nodeRadius}
                width={nodeRadius * 2}
                height={nodeRadius * 2}
              >
                <div className="flex items-center justify-center h-full text-xl">{node.logo}</div>
              </foreignObject>

              {/* Token name */}
              <foreignObject x={node.x - 50} y={node.y + nodeRadius + 5} width={100} height={20}>
                <div className="flex items-center justify-center h-full">
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <span className="text-sm font-medium">{node.token}</span>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>{node.tokenName}</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </div>
              </foreignObject>
            </g>
          ))}
        </svg>
      </div>
    </div>
  )
}
