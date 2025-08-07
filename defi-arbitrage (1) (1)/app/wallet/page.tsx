import { DashboardShell } from "@/components/dashboard-shell"
import { WalletOverview } from "@/components/wallet-overview"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { ArrowRight, ExternalLink } from 'lucide-react'
import { Button } from "@/components/ui/button"

export default function WalletPage() {
  // Sample data for token holdings and recent transactions
  const tokenHoldings = [
    { id: 1, token: "ETH", balance: 2.543, value: 8250.75 },
    { id: 2, token: "USDT", balance: 5000.00, value: 5000.00 },
    { id: 3, token: "WBTC", balance: 0.05, value: 3100.00 },
    { id: 4, token: "LINK", balance: 150.00, value: 1050.00 },
  ]

  const recentTransactions = [
    { id: 1, type: "Deposit", amount: "0.5 ETH", status: "Success", txHash: "0xabc123...", date: "2023-10-26" },
    { id: 2, type: "Withdrawal", amount: "100 USDT", status: "Pending", txHash: "0xdef456...", date: "2023-10-25" },
    { id: 3, type: "Swap", amount: "0.01 WBTC", status: "Success", txHash: "0xghi789...", date: "2023-10-24" },
    { id: 4, type: "Arbitrage", amount: "0.02 ETH", status: "Success", txHash: "0xjkl012...", date: "2023-10-23" },
  ]

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Wallet Overview</h1>
          <p className="text-muted-foreground">Manage your connected wallet and monitor your assets.</p>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <WalletOverview />
          <Card className="glassmorphism col-span-2">
            <CardHeader>
              <CardTitle>Token Holdings</CardTitle>
              <CardDescription>Your current cryptocurrency balances.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Token</TableHead>
                      <TableHead>Balance</TableHead>
                      <TableHead className="text-right">Value (USD)</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {tokenHoldings.map((holding) => (
                      <TableRow key={holding.id}>
                        <TableCell className="font-medium">{holding.token}</TableCell>
                        <TableCell>{holding.balance.toFixed(4)}</TableCell>
                        <TableCell className="text-right">${holding.value.toFixed(2)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="glassmorphism">
          <CardHeader>
            <CardTitle>Recent Transactions</CardTitle>
            <CardDescription>A history of your wallet's recent activities.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Transaction Hash</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recentTransactions.map((tx) => (
                    <TableRow key={tx.id}>
                      <TableCell>{tx.date}</TableCell>
                      <TableCell>{tx.type}</TableCell>
                      <TableCell>{tx.amount}</TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            tx.status === "Success"
                              ? "default"
                              : tx.status === "Pending"
                                ? "secondary"
                                : "destructive"
                          }
                          className={
                            tx.status === "Success"
                              ? "bg-green-500/20 text-green-500 hover:bg-green-500/30"
                              : tx.status === "Pending"
                                ? "bg-amber-500/20 text-amber-500 hover:bg-amber-500/30"
                                : ""
                          }
                        >
                          {tx.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => window.open(`https://etherscan.io/tx/${tx.txHash}`, "_blank")}
                        >
                          <ExternalLink className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardShell>
  )
}
