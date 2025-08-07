"use client"

import { useState } from "react"
import { ArrowDownUp, Calendar, Check, ChevronDown, Download, Filter, Search, X } from "lucide-react"
import { format } from "date-fns"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"
import { Badge } from "@/components/ui/badge"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Calendar as CalendarComponent } from "@/components/ui/calendar"

// Mock transaction data
const mockTransactions = [
  {
    id: "tx-1",
    date: new Date(2023, 4, 15, 9, 30),
    type: "Arbitrage",
    path: "ETH → USDC → WBTC → ETH",
    exchanges: "Uniswap, SushiSwap, Curve",
    amount: "2.5 ETH",
    profit: "+0.12 ETH",
    profitUsd: "+$240.56",
    status: "Completed",
    gasUsed: "0.012 ETH",
    txHash: "0x1a2b3c...",
  },
  {
    id: "tx-2",
    date: new Date(2023, 4, 15, 10, 45),
    type: "Arbitrage",
    path: "ETH → DAI → USDT → ETH",
    exchanges: "Uniswap, Balancer, SushiSwap",
    amount: "5.0 ETH",
    profit: "+0.08 ETH",
    profitUsd: "+$160.32",
    status: "Completed",
    gasUsed: "0.015 ETH",
    txHash: "0x4d5e6f...",
  },
  {
    id: "tx-3",
    date: new Date(2023, 4, 14, 14, 20),
    type: "Arbitrage",
    path: "ETH → LINK → UNI → ETH",
    exchanges: "Uniswap, SushiSwap, 1inch",
    amount: "3.2 ETH",
    profit: "-0.02 ETH",
    profitUsd: "-$40.12",
    status: "Failed",
    gasUsed: "0.008 ETH",
    txHash: "0x7g8h9i...",
  },
  {
    id: "tx-4",
    date: new Date(2023, 4, 14, 16, 15),
    type: "Arbitrage",
    path: "ETH → USDC → DAI → ETH",
    exchanges: "Uniswap, Curve, SushiSwap",
    amount: "1.8 ETH",
    profit: "+0.05 ETH",
    profitUsd: "+$100.25",
    status: "Completed",
    gasUsed: "0.009 ETH",
    txHash: "0xj0k1l2...",
  },
  {
    id: "tx-5",
    date: new Date(2023, 4, 13, 11, 10),
    type: "Arbitrage",
    path: "ETH → WBTC → USDC → ETH",
    exchanges: "Uniswap, SushiSwap, Balancer",
    amount: "4.0 ETH",
    profit: "+0.15 ETH",
    profitUsd: "+$300.75",
    status: "Completed",
    gasUsed: "0.011 ETH",
    txHash: "0xm3n4o5...",
  },
]

export function HistoryDashboard() {
  const [searchQuery, setSearchQuery] = useState("")
  const [date, setDate] = useState<Date>()
  const [isCalendarOpen, setIsCalendarOpen] = useState(false)

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Transaction Filters</CardTitle>
          <CardDescription>Filter your transaction history by various parameters</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-4 md:flex-row md:items-center">
            <div className="relative flex-1">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search transactions..."
                className="pl-8"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <div className="flex flex-col gap-2 sm:flex-row">
              <Popover open={isCalendarOpen} onOpenChange={setIsCalendarOpen}>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="w-full justify-start text-left font-normal sm:w-auto">
                    <Calendar className="mr-2 h-4 w-4" />
                    {date ? format(date, "PPP") : "Pick a date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <CalendarComponent
                    mode="single"
                    selected={date}
                    onSelect={(date) => {
                      setDate(date)
                      setIsCalendarOpen(false)
                    }}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>

              <Select>
                <SelectTrigger className="w-full sm:w-[180px]">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="failed">Failed</SelectItem>
                </SelectContent>
              </Select>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" className="w-full sm:w-auto">
                    <Filter className="mr-2 h-4 w-4" />
                    More Filters
                    <ChevronDown className="ml-2 h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-[200px]">
                  <DropdownMenuItem>Profit Range</DropdownMenuItem>
                  <DropdownMenuItem>Gas Used</DropdownMenuItem>
                  <DropdownMenuItem>Exchange</DropdownMenuItem>
                  <DropdownMenuItem>Token Path</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              <Button variant="outline" className="w-full sm:w-auto">
                <ArrowDownUp className="mr-2 h-4 w-4" />
                Sort
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Transaction History</CardTitle>
            <CardDescription>Showing {mockTransactions.length} transactions</CardDescription>
          </div>
          <Button variant="outline" size="sm">
            <Download className="mr-2 h-4 w-4" />
            Export
          </Button>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Path</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Profit</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Gas Used</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {mockTransactions.map((tx) => (
                  <TableRow key={tx.id}>
                    <TableCell className="font-medium">{format(tx.date, "MMM d, yyyy HH:mm")}</TableCell>
                    <TableCell>
                      <div className="max-w-[200px] truncate" title={tx.path}>
                        {tx.path}
                      </div>
                      <div className="text-xs text-muted-foreground">{tx.exchanges}</div>
                    </TableCell>
                    <TableCell>{tx.amount}</TableCell>
                    <TableCell>
                      <span className={tx.profit.startsWith("+") ? "text-green-500" : "text-red-500"}>{tx.profit}</span>
                      <div className="text-xs text-muted-foreground">{tx.profitUsd}</div>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          tx.status === "Completed" ? "default" : tx.status === "Pending" ? "outline" : "destructive"
                        }
                        className="capitalize"
                      >
                        {tx.status === "Completed" && <Check className="mr-1 h-3 w-3" />}
                        {tx.status === "Failed" && <X className="mr-1 h-3 w-3" />}
                        {tx.status}
                      </Badge>
                    </TableCell>
                    <TableCell>{tx.gasUsed}</TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="sm">
                        Details
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <div className="mt-4">
            <Pagination>
              <PaginationContent>
                <PaginationItem>
                  <PaginationPrevious href="#" />
                </PaginationItem>
                <PaginationItem>
                  <PaginationLink href="#" isActive>
                    1
                  </PaginationLink>
                </PaginationItem>
                <PaginationItem>
                  <PaginationLink href="#">2</PaginationLink>
                </PaginationItem>
                <PaginationItem>
                  <PaginationLink href="#">3</PaginationLink>
                </PaginationItem>
                <PaginationItem>
                  <PaginationEllipsis />
                </PaginationItem>
                <PaginationItem>
                  <PaginationNext href="#" />
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
