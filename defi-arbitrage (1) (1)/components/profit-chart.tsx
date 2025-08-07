"use client"

import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"
import { Card, CardContent } from "@/components/ui/card"

const data = [
  {
    date: "Jan 1",
    profit: 0,
  },
  {
    date: "Jan 2",
    profit: 120,
  },
  {
    date: "Jan 3",
    profit: 285,
  },
  {
    date: "Jan 4",
    profit: 420,
  },
  {
    date: "Jan 5",
    profit: 530,
  },
  {
    date: "Jan 6",
    profit: 780,
  },
  {
    date: "Jan 7",
    profit: 950,
  },
  {
    date: "Jan 8",
    profit: 1200,
  },
  {
    date: "Jan 9",
    profit: 1450,
  },
  {
    date: "Jan 10",
    profit: 1650,
  },
  {
    date: "Jan 11",
    profit: 1890,
  },
  {
    date: "Jan 12",
    profit: 2100,
  },
]

export function ProfitChart() {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={data}>
        <XAxis dataKey="date" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
        <YAxis
          stroke="#888888"
          fontSize={12}
          tickLine={false}
          axisLine={false}
          tickFormatter={(value) => `$${value}`}
        />
        <Tooltip
          content={({ active, payload }) => {
            if (active && payload && payload.length) {
              return (
                <Card className="border-primary/50 bg-background/80 backdrop-blur-sm">
                  <CardContent className="py-2 px-3">
                    <div className="text-sm font-bold text-primary">${payload[0].value}</div>
                    <div className="text-xs text-muted-foreground">{payload[0].payload.date}</div>
                  </CardContent>
                </Card>
              )
            }
            return null
          }}
        />
        <Line
          type="monotone"
          dataKey="profit"
          stroke="#9a55ff"
          strokeWidth={3}
          dot={false}
          activeDot={{
            r: 6,
            style: { fill: "#9a55ff", opacity: 0.8 },
          }}
        />
      </LineChart>
    </ResponsiveContainer>
  )
}
