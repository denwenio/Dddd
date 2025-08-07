"use client"

import { useState } from "react"
import { Bell, Check, ChevronDown, Edit, Plus, Trash, X } from 'lucide-react'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

// Mock alert data
const mockAlerts = [
  {
    id: "alert-1",
    name: "High Profit ETH/USDC",
    description: "Alert when ETH/USDC arbitrage profit exceeds 0.5%",
    type: "Profit Threshold",
    condition: "Profit > 0.5%",
    tokens: ["ETH", "USDC"],
    exchanges: ["Uniswap", "SushiSwap"],
    status: "Active",
    notifications: ["Email", "Browser"],
    lastTriggered: "2 hours ago",
  },
  {
    id: "alert-2",
    name: "WBTC Price Drop",
    description: "Alert when WBTC price drops more than 2% in 5 minutes",
    type: "Price Movement",
    condition: "Price Change < -2% in 5m",
    tokens: ["WBTC"],
    exchanges: ["All"],
    status: "Active",
    notifications: ["Email", "Browser", "Telegram"],
    lastTriggered: "1 day ago",
  },
  {
    id: "alert-3",
    name: "DAI/USDC Spread",
    description: "Alert when DAI/USDC spread exceeds 0.2%",
    type: "Price Discrepancy",
    condition: "Spread > 0.2%",
    tokens: ["DAI", "USDC"],
    exchanges: ["Curve", "Uniswap"],
    status: "Inactive",
    notifications: ["Email"],
    lastTriggered: "Never",
  },
  {
    id: "alert-4",
    name: "ETH Gas Price Low",
    description: "Alert when ETH gas price falls below 20 gwei",
    type: "Network Condition",
    condition: "Gas Price < 20 gwei",
    tokens: ["ETH"],
    exchanges: ["All"],
    status: "Active",
    notifications: ["Browser", "Telegram"],
    lastTriggered: "3 hours ago",
  },
  {
    id: "alert-5",
    name: "UNI/SUSHI Arbitrage",
    description: "Alert on UNI/SUSHI arbitrage opportunities > 0.8%",
    type: "Profit Threshold",
    condition: "Profit > 0.8%",
    tokens: ["UNI", "SUSHI"],
    exchanges: ["Uniswap", "SushiSwap"],
    status: "Active",
    notifications: ["Email", "Browser"],
    lastTriggered: "12 hours ago",
  },
]

// Mock notification history
const notificationHistory = [
  {
    id: "notif-1",
    alertName: "High Profit ETH/USDC",
    message: "ETH/USDC arbitrage profit reached 0.72%",
    time: "2 hours ago",
    read: true,
  },
  {
    id: "notif-2",
    alertName: "ETH Gas Price Low",
    message: "ETH gas price is now 18 gwei",
    time: "3 hours ago",
    read: true,
  },
  {
    id: "notif-3",
    alertName: "WBTC Price Drop",
    message: "WBTC price dropped 2.5% in the last 5 minutes",
    time: "1 day ago",
    read: true,
  },
  {
    id: "notif-4",
    alertName: "High Profit ETH/USDC",
    message: "ETH/USDC arbitrage profit reached 0.65%",
    time: "2 days ago",
    read: false,
  },
  {
    id: "notif-5",
    alertName: "UNI/SUSHI Arbitrage",
    message: "UNI/SUSHI arbitrage opportunity detected with 0.92% profit",
    time: "12 hours ago",
    read: false,
  },
]

export function AlertsDashboard() {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [alerts, setAlerts] = useState(mockAlerts)
  const [notifications, setNotifications] = useState(notificationHistory)

  const toggleAlertStatus = (id: string) => {
    setAlerts(
      alerts.map((alert) =>
        alert.id === id ? { ...alert, status: alert.status === "Active" ? "Inactive" : "Active" } : alert,
      ),
    )
  }

  const deleteAlert = (id: string) => {
    setAlerts(alerts.filter((alert) => alert.id !== id))
  }

  const markAllAsRead = () => {
    setNotifications(notifications.map((notif) => ({ ...notif, read: true })))
  }

  const unreadCount = notifications.filter((n) => !n.read).length

  return (
    <div className="space-y-6">
      <Tabs defaultValue="active">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-4">
          <TabsList className="mb-4 sm:mb-0">
            <TabsTrigger value="active">Active Alerts</TabsTrigger>
            <TabsTrigger value="notifications">
              Notifications
              {unreadCount > 0 && (
                <Badge variant="secondary" className="ml-2">
                  {unreadCount}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
          </TabsList>

          <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Create Alert
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
              <DialogHeader>
                <DialogTitle>Create New Alert</DialogTitle>
                <DialogDescription>
                  Configure a new alert for arbitrage opportunities or market conditions.
                </DialogDescription>
              </DialogHeader>

              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label htmlFor="alert-name">Alert Name</Label>
                  <Input id="alert-name" placeholder="Enter alert name" />
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="alert-description">Description</Label>
                  <Input id="alert-description" placeholder="Enter alert description" />
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="alert-type">Alert Type</Label>
                  <Select>
                    <SelectTrigger id="alert-type">
                      <SelectValue placeholder="Select alert type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="profit">Profit Threshold</SelectItem>
                      <SelectItem value="price">Price Movement</SelectItem>
                      <SelectItem value="spread">Price Discrepancy</SelectItem>
                      <SelectItem value="gas">Network Condition</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="token-pair">Token Pair</Label>
                    <Select>
                      <SelectTrigger id="token-pair">
                        <SelectValue placeholder="Select tokens" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="eth-usdc">ETH/USDC</SelectItem>
                        <SelectItem value="eth-wbtc">ETH/WBTC</SelectItem>
                        <SelectItem value="dai-usdc">DAI/USDC</SelectItem>
                        <SelectItem value="uni-sushi">UNI/SUSHI</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="grid gap-2">
                    <Label htmlFor="exchanges">Exchanges</Label>
                    <Select>
                      <SelectTrigger id="exchanges">
                        <SelectValue placeholder="Select exchanges" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Exchanges</SelectItem>
                        <SelectItem value="uniswap">Uniswap</SelectItem>
                        <SelectItem value="sushiswap">SushiSwap</SelectItem>
                        <SelectItem value="curve">Curve</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="condition">Condition</Label>
                  <div className="flex gap-2">
                    <Select defaultValue="greater">
                      <SelectTrigger className="w-[120px]">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="greater">Greater than</SelectItem>
                        <SelectItem value="less">Less than</SelectItem>
                        <SelectItem value="equal">Equal to</SelectItem>
                      </SelectContent>
                    </Select>
                    <Input type="number" placeholder="Value" className="flex-1" />
                    <Select defaultValue="percent">
                      <SelectTrigger className="w-[100px]">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="percent">%</SelectItem>
                        <SelectItem value="usd">USD</SelectItem>
                        <SelectItem value="eth">ETH</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid gap-2">
                  <Label>Notification Methods</Label>
                  <div className="flex flex-wrap gap-4">
                    <div className="flex items-center gap-2">
                      <Switch id="email" />
                      <Label htmlFor="email">Email</Label>
                    </div>
                    <div className="flex items-center gap-2">
                      <Switch id="browser" defaultChecked />
                      <Label htmlFor="browser">Browser</Label>
                    </div>
                    <div className="flex items-center gap-2">
                      <Switch id="telegram" />
                      <Label htmlFor="telegram">Telegram</Label>
                    </div>
                  </div>
                </div>
              </div>

              <DialogFooter>
                <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={() => setIsCreateDialogOpen(false)}>Create Alert</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        <TabsContent value="active" className="space-y-4">
          {alerts.map((alert) => (
            <Card key={alert.id}>
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-lg">{alert.name}</CardTitle>
                    <CardDescription>{alert.description}</CardDescription>
                  </div>
                  <div className="flex items-center gap-2">
                    <Switch checked={alert.status === "Active"} onCheckedChange={() => toggleAlertStatus(alert.id)} />
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <ChevronDown className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem>
                          <Edit className="mr-2 h-4 w-4" />
                          Edit Alert
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <Bell className="mr-2 h-4 w-4" />
                          Test Alert
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          className="text-destructive focus:text-destructive"
                          onClick={() => deleteAlert(alert.id)}
                        >
                          <Trash className="mr-2 h-4 w-4" />
                          Delete Alert
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <h4 className="text-sm font-medium text-muted-foreground mb-1">Alert Type</h4>
                    <p>{alert.type}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-muted-foreground mb-1">Condition</h4>
                    <p>{alert.condition}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-muted-foreground mb-1">Last Triggered</h4>
                    <p>{alert.lastTriggered}</p>
                  </div>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  {alert.tokens.map((token) => (
                    <Badge key={token} variant="outline">
                      {token}
                    </Badge>
                  ))}
                  {alert.exchanges.map((exchange) => (
                    <Badge key={exchange} variant="secondary">
                      {exchange}
                    </Badge>
                  ))}
                  {alert.notifications.map((notification) => (
                    <Badge key={notification} variant="outline" className="bg-primary/10 text-primary">
                      {notification}
                    </Badge>
                  ))}
                  <Badge variant={alert.status === "Active" ? "default" : "secondary"}>
                    {alert.status === "Active" ? (
                      <>
                        <Check className="mr-1 h-3 w-3" />
                        Active
                      </>
                    ) : (
                      <>
                        <X className="mr-1 h-3 w-3" />
                        Inactive
                      </>
                    )}
                  </Badge>
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="notifications">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Notification History</CardTitle>
                <CardDescription>Recent alerts and notifications</CardDescription>
              </div>
              <Button variant="outline" size="sm" onClick={markAllAsRead}>
                Mark all as read
              </Button>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {notifications.map((notification) => (
                  <div
                    key={notification.id}
                    className={`flex items-start gap-4 rounded-lg border p-4 ${
                      !notification.read ? "bg-primary/5 border-primary/20" : ""
                    }`}
                  >
                    <Bell
                      className={`h-5 w-5 mt-0.5 ${!notification.read ? "text-primary" : "text-muted-foreground"}`}
                    />
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <h4 className="font-medium">{notification.alertName}</h4>
                        <span className="text-sm text-muted-foreground">{notification.time}</span>
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">{notification.message}</p>
                    </div>
                    {!notification.read && (
                      <Badge variant="outline" className="bg-primary/10 text-primary">
                        New
                      </Badge>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="settings">
          <Card>
            <CardHeader>
              <CardTitle>Alert Settings</CardTitle>
              <CardDescription>Configure your notification preferences and alert settings</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <Accordion type="single" collapsible className="w-full">
                <AccordionItem value="notification-methods">
                  <AccordionTrigger>Notification Methods</AccordionTrigger>
                  <AccordionContent>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-medium">Email Notifications</h4>
                          <p className="text-sm text-muted-foreground">Receive alert notifications via email</p>
                        </div>
                        <Switch defaultChecked />
                      </div>

                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-medium">Browser Notifications</h4>
                          <p className="text-sm text-muted-foreground">Receive alert notifications in your browser</p>
                        </div>
                        <Switch defaultChecked />
                      </div>

                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-medium">Telegram Notifications</h4>
                          <p className="text-sm text-muted-foreground">Receive alert notifications via Telegram</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button variant="outline" size="sm">
                            Connect
                          </Button>
                          <Switch />
                        </div>
                      </div>
                    </div>
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="alert-thresholds">
                  <AccordionTrigger>Default Alert Thresholds</AccordionTrigger>
                  <AccordionContent>
                    <div className="space-y-4">
                      <div className="grid gap-2">
                        <Label htmlFor="profit-threshold">Minimum Profit Threshold (%)</Label>
                        <div className="flex gap-2">
                          <Input id="profit-threshold" type="number" defaultValue="0.5" />
                          <Button variant="outline">Apply</Button>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          Only alert on opportunities with profit greater than this percentage
                        </p>
                      </div>

                      <div className="grid gap-2">
                        <Label htmlFor="gas-threshold">Maximum Gas Price (gwei)</Label>
                        <div className="flex gap-2">
                          <Input id="gas-threshold" type="number" defaultValue="50" />
                          <Button variant="outline">Apply</Button>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          Only alert when gas price is below this threshold
                        </p>
                      </div>
                    </div>
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="notification-frequency">
                  <AccordionTrigger>Notification Frequency</AccordionTrigger>
                  <AccordionContent>
                    <div className="space-y-4">
                      <div className="grid gap-2">
                        <Label htmlFor="cooldown-period">Alert Cooldown Period (minutes)</Label>
                        <div className="flex gap-2">
                          <Input id="cooldown-period" type="number" defaultValue="15" />
                          <Button variant="outline">Apply</Button>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          Minimum time between repeated alerts of the same type
                        </p>
                      </div>

                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-medium">Quiet Hours</h4>
                          <p className="text-sm text-muted-foreground">Disable notifications during specified hours</p>
                        </div>
                        <Switch />
                      </div>
                    </div>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </CardContent>
            <CardFooter>
              <Button className="ml-auto">Save Settings</Button>
            </CardFooter>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
