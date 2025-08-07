"use client"

import { useEffect, useState } from "react"
import { ArrowRight, ExternalLink } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"

interface MempoolEvent {
  id: number
  type: "swap" | "liquidity"
  pair: string
  exchange: string
  amount: string
  time: string
}

const initialEvents: MempoolEvent[] = [
  {
    id: 1,
    type: "swap",
    pair: "ETH/USDT",
    exchange: "Uniswap V3",
    amount: "$125,000",
    time: "2s ago",
  },
  {
    id: 2,
    type: "liquidity",
    pair: "WBTC/USDC",
    exchange: "Curve",
    amount: "$250,000",
    time: "15s ago",
  },
  {
    id: 3,
    type: "swap",
    pair: "LINK/ETH",
    exchange: "SushiSwap",
    amount: "$42,000",
    time: "28s ago",
  },
  {
    id: 4,
    type: "swap",
    pair: "UNI/USDT",
    exchange: "DODO",
    amount: "$85,000",
    time: "45s ago",
  },
  {
    id: 5,
    type: "liquidity",
    pair: "AAVE/ETH",
    exchange: "Balancer",
    amount: "$120,000",
    time: "1m ago",
  },
]

export function MempoolFeed() {
  const [events, setEvents] = useState<MempoolEvent[]>(initialEvents)

  // Simulate new events coming in
  useEffect(() => {
    const interval = setInterval(() => {
      const newEvent: MempoolEvent = {
        id: Date.now(),
        type: Math.random() > 0.3 ? "swap" : "liquidity",
        pair: ["ETH/USDT", "WBTC/USDC", "LINK/ETH", "UNI/USDT", "AAVE/ETH"][Math.floor(Math.random() * 5)],
        exchange: ["Uniswap V3", "SushiSwap", "Curve", "Balancer", "DODO"][Math.floor(Math.random() * 5)],
        amount: `$${(Math.floor(Math.random() * 200) + 20).toLocaleString()},000`,
        time: "just now",
      }

      setEvents((prev) => [newEvent, ...prev.slice(0, 4)])
    }, 5000)

    return () => clearInterval(interval)
  }, [])

  return (
    <ScrollArea className="h-[240px]">
      <div className="space-y-4">
        {events.map((event) => (
          <div key={event.id} className="flex items-center justify-between mempool-item">
            <div>
              <div className="flex items-center gap-2">
                <Badge
                  variant="outline"
                  className={
                    event.type === "swap"
                      ? "bg-primary/10 text-primary border-primary/20"
                      : "bg-amber-500/10 text-amber-500 border-amber-500/20"
                  }
                >
                  {event.type === "swap" ? "SWAP" : "LIQ"}
                </Badge>
                <span className="font-medium">{event.pair}</span>
              </div>
              <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                <span>{event.exchange}</span>
                <ArrowRight className="h-3 w-3" />
                <span>{event.amount}</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground">{event.time}</span>
              <ExternalLink className="h-3 w-3 text-muted-foreground" />
            </div>
          </div>
        ))}
      </div>
    </ScrollArea>
  )
}
