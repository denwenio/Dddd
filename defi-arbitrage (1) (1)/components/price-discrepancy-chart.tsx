"use client"

import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"
import { Card, CardContent } from "@/components/ui/card"

const data = [
  {
    pair: "ETH/USDT",
    discrepancy: 0.32,
  },
  {
    pair: "WBTC/USDC",
    discrepancy: 0.21,
  },
  {
    pair: "LINK/ETH",
    discrepancy: 0.45,
  },
  {
    pair: "UNI/USDT",
    discrepancy: 0.28,
  },
  {
    pair: "AAVE/ETH",
    discrepancy: 0.38,
  },
  {
    pair: "SUSHI/USDC",
    discrepancy: 0.25,
  },
  {
    pair: "COMP/ETH",
    discrepancy: 0.31,
  },
]

export function PriceDiscrepancyChart() {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={data}>
        <XAxis dataKey="pair" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
        <YAxis
          stroke="#888888"
          fontSize={12}
          tickLine={false}
          axisLine={false}
          tickFormatter={(value) => `${value}%`}
        />
        <Tooltip
          content={({ active, payload }) => {
            if (active && payload && payload.length) {
              return (
                <Card className="border-primary/50 bg-background/80 backdrop-blur-sm">
                  <CardContent className="py-2 px-3">
                    <div className="text-sm font-bold text-primary">{payload[0].value}%</div>
                    <div className="text-xs text-muted-foreground">{payload[0].payload.pair}</div>
                  </CardContent>
                </Card>
              )
            }
            return null
          }}
        />
        <Bar dataKey="discrepancy" fill="#9a55ff" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  )
}
