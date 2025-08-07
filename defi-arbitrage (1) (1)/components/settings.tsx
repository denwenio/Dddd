"use client"

import type React from "react"

import { useState } from "react"
import { Info, Save, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"

export function Settings() {
  const [blacklistedTokens, setBlacklistedTokens] = useState(["SAFEMOON", "SQUID", "LUNA"])

  const removeToken = (token: string) => {
    setBlacklistedTokens(blacklistedTokens.filter((t) => t !== token))
  }

  const addToken = (e: React.FormEvent) => {
    e.preventDefault()
    const form = e.target as HTMLFormElement
    const input = form.elements.namedItem("token") as HTMLInputElement
    const token = input.value.trim().toUpperCase()

    if (token && !blacklistedTokens.includes(token)) {
      setBlacklistedTokens([...blacklistedTokens, token])
      input.value = ""
    }
  }

  return (
    <Tabs defaultValue="general" className="space-y-4">
      <TabsList>
        <TabsTrigger value="general">General</TabsTrigger>
        <TabsTrigger value="execution">Execution</TabsTrigger>
        <TabsTrigger value="security">Security</TabsTrigger>
        <TabsTrigger value="notifications">Notifications</TabsTrigger>
      </TabsList>

      <TabsContent value="general" className="space-y-4">
        <Card className="glassmorphism">
          <CardHeader>
            <CardTitle>General Settings</CardTitle>
            <CardDescription>Configure general platform settings</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="refresh-rate">Data Refresh Rate (seconds)</Label>
              <Input id="refresh-rate" type="number" defaultValue="5" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="theme">Theme</Label>
              <Select defaultValue="dark">
                <SelectTrigger id="theme">
                  <SelectValue placeholder="Select theme" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="dark">Dark (Default)</SelectItem>
                  <SelectItem value="light">Light</SelectItem>
                  <SelectItem value="system">System</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="auto-refresh">Auto Refresh</Label>
                <div className="text-xs text-muted-foreground">Automatically refresh data</div>
              </div>
              <Switch id="auto-refresh" defaultChecked />
            </div>
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="dark-mode">Dark Mode</Label>
                <div className="text-xs text-muted-foreground">Use dark theme</div>
              </div>
              <Switch id="dark-mode" defaultChecked />
            </div>
          </CardContent>
          <CardFooter>
            <Button>
              <Save className="mr-2 h-4 w-4" />
              Save Changes
            </Button>
          </CardFooter>
        </Card>
      </TabsContent>

      <TabsContent value="execution" className="space-y-4">
        <Card className="glassmorphism">
          <CardHeader>
            <CardTitle>Execution Settings</CardTitle>
            <CardDescription>Configure arbitrage execution parameters</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Label htmlFor="min-profit">Minimum Profit Threshold ($)</Label>
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Info className="h-4 w-4 text-muted-foreground" />
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Minimum profit required to execute an arbitrage</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </div>
              <Input id="min-profit" type="number" defaultValue="20" />
            </div>
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Label htmlFor="max-price-impact">Maximum Price Impact (%)</Label>
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Info className="h-4 w-4 text-muted-foreground" />
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Maximum allowed price impact for trades</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </div>
              <Input id="max-price-impact" type="number" defaultValue="2.5" step="0.1" />
            </div>
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Label htmlFor="max-capital">Maximum Capital per Trade ($)</Label>
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Info className="h-4 w-4 text-muted-foreground" />
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Maximum capital to use for a single arbitrage</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </div>
              <Input id="max-capital" type="number" defaultValue="50000" />
            </div>
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Label htmlFor="gas-price-multiplier">Gas Price Multiplier</Label>
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Info className="h-4 w-4 text-muted-foreground" />
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Multiplier for gas price to ensure transaction inclusion</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </div>
              <Input id="gas-price-multiplier" type="number" defaultValue="1.2" step="0.1" />
            </div>
            <Separator />
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="auto-execute">Auto-Execute</Label>
                <div className="text-xs text-muted-foreground">Automatically execute profitable arbitrages</div>
              </div>
              <Switch id="auto-execute" defaultChecked />
            </div>
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="use-flashloans">Use Flashloans</Label>
                <div className="text-xs text-muted-foreground">Use flashloans for capital efficiency</div>
              </div>
              <Switch id="use-flashloans" defaultChecked />
            </div>
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="use-mev">Use MEV Protection</Label>
                <div className="text-xs text-muted-foreground">Submit transactions via private mempools</div>
              </div>
              <Switch id="use-mev" defaultChecked />
            </div>
          </CardContent>
          <CardFooter>
            <Button>
              <Save className="mr-2 h-4 w-4" />
              Save Changes
            </Button>
          </CardFooter>
        </Card>
      </TabsContent>

      <TabsContent value="security" className="space-y-4">
        <Card className="glassmorphism">
          <CardHeader>
            <CardTitle>Security Settings</CardTitle>
            <CardDescription>Configure security and risk management settings</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label className="mb-2 block">Blacklisted Tokens</Label>
              <div className="flex flex-wrap gap-2 mb-4">
                {blacklistedTokens.map((token) => (
                  <Badge key={token} variant="secondary" className="flex items-center gap-1">
                    {token}
                    <Button variant="ghost" size="icon" className="h-4 w-4 p-0 ml-1" onClick={() => removeToken(token)}>
                      <X className="h-3 w-3" />
                    </Button>
                  </Badge>
                ))}
              </div>
              <form onSubmit={addToken} className="flex gap-2">
                <Input name="token" placeholder="Add token symbol..." />
                <Button type="submit">Add</Button>
              </form>
            </div>
            <Separator />
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Label htmlFor="cooldown-period">Cooldown Period (seconds)</Label>
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Info className="h-4 w-4 text-muted-foreground" />
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Minimum time between consecutive trades</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </div>
              <Input id="cooldown-period" type="number" defaultValue="30" />
            </div>
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="sandwich-protection">Sandwich Attack Protection</Label>
                <div className="text-xs text-muted-foreground">Protect against sandwich attacks</div>
              </div>
              <Switch id="sandwich-protection" defaultChecked />
            </div>
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="slippage-protection">Slippage Protection</Label>
                <div className="text-xs text-muted-foreground">Cancel trades if slippage exceeds threshold</div>
              </div>
              <Switch id="slippage-protection" defaultChecked />
            </div>
          </CardContent>
          <CardFooter>
            <Button>
              <Save className="mr-2 h-4 w-4" />
              Save Changes
            </Button>
          </CardFooter>
        </Card>
      </TabsContent>

      <TabsContent value="notifications" className="space-y-4">
        <Card className="glassmorphism">
          <CardHeader>
            <CardTitle>Notification Settings</CardTitle>
            <CardDescription>Configure alerts and notifications</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email Address</Label>
              <Input id="email" type="email" placeholder="your@email.com" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="telegram">Telegram Bot Token</Label>
              <Input id="telegram" type="text" placeholder="Bot token" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="discord">Discord Webhook URL</Label>
              <Input id="discord" type="text" placeholder="Webhook URL" />
            </div>
            <Separator />
            <div className="space-y-4">
              <h3 className="text-sm font-medium">Notification Types</h3>
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="notify-opportunities">New Opportunities</Label>
                  <div className="text-xs text-muted-foreground">Alert on new arbitrage opportunities</div>
                </div>
                <Switch id="notify-opportunities" defaultChecked />
              </div>
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="notify-executions">Trade Executions</Label>
                  <div className="text-xs text-muted-foreground">Alert on successful trade executions</div>
                </div>
                <Switch id="notify-executions" defaultChecked />
              </div>
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="notify-errors">Errors & Warnings</Label>
                  <div className="text-xs text-muted-foreground">Alert on system errors and warnings</div>
                </div>
                <Switch id="notify-errors" defaultChecked />
              </div>
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="notify-profit">Profit Thresholds</Label>
                  <div className="text-xs text-muted-foreground">Alert when profit exceeds thresholds</div>
                </div>
                <Switch id="notify-profit" defaultChecked />
              </div>
            </div>
          </CardContent>
          <CardFooter>
            <Button>
              <Save className="mr-2 h-4 w-4" />
              Save Changes
            </Button>
          </CardFooter>
        </Card>
      </TabsContent>
    </Tabs>
  )
}
