"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Slider } from "@/components/ui/slider"
import { Plus, Trash2, Save, Play, Settings2 } from 'lucide-react'
import { Separator } from "@/components/ui/separator"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"

interface Strategy {
  id: number
  name: string
  description: string
  trigger: string
  action: string
  isActive: boolean
  parameters: { [key: string]: any }
}

export function StrategyBuilder() {
  const [strategies, setStrategies] = useState<Strategy[]>([])
  const [newStrategy, setNewStrategy] = useState<Partial<Strategy>>({
    name: "",
    description: "",
    trigger: "price_discrepancy",
    action: "execute_arbitrage",
    isActive: false,
    parameters: {},
  })
  const [editingStrategyId, setEditingStrategyId] = useState<number | null>(null)

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setNewStrategy((prev) => ({ ...prev, [name]: value }))
  }

  const handleSelectChange = (name: string, value: string) => {
    setNewStrategy((prev) => ({ ...prev, [name]: value }))
  }

  const handleParameterChange = (key: string, value: any) => {
    setNewStrategy((prev) => ({
      ...prev,
      parameters: { ...prev.parameters, [key]: value },
    }))
  }

  const addStrategy = () => {
    if (newStrategy.name && newStrategy.trigger && newStrategy.action) {
      const strategyToAdd: Strategy = {
        ...newStrategy,
        id: strategies.length > 0 ? Math.max(...strategies.map(s => s.id)) + 1 : 1,
        isActive: newStrategy.isActive ?? false,
        description: newStrategy.description ?? "",
        parameters: newStrategy.parameters ?? {},
      } as Strategy
      setStrategies((prev) => [...prev, strategyToAdd])
      setNewStrategy({
        name: "",
        description: "",
        trigger: "price_discrepancy",
        action: "execute_arbitrage",
        isActive: false,
        parameters: {},
      })
    }
  }

  const updateStrategy = () => {
    if (editingStrategyId !== null && newStrategy.name && newStrategy.trigger && newStrategy.action) {
      setStrategies((prev) =>
        prev.map((s) =>
          s.id === editingStrategyId
            ? {
                ...s,
                name: newStrategy.name!,
                description: newStrategy.description!,
                trigger: newStrategy.trigger!,
                action: newStrategy.action!,
                isActive: newStrategy.isActive ?? s.isActive,
                parameters: newStrategy.parameters ?? s.parameters,
              }
            : s
        )
      )
      setEditingStrategyId(null)
      setNewStrategy({
        name: "",
        description: "",
        trigger: "price_discrepancy",
        action: "execute_arbitrage",
        isActive: false,
        parameters: {},
      })
    }
  }

  const deleteStrategy = (id: number) => {
    setStrategies((prev) => prev.filter((s) => s.id !== id))
  }

  const toggleStrategyStatus = (id: number) => {
    setStrategies((prev) =>
      prev.map((s) => (s.id === id ? { ...s, isActive: !s.isActive } : s))
    )
  }

  const startEditing = (strategy: Strategy) => {
    setEditingStrategyId(strategy.id)
    setNewStrategy(strategy)
  }

  return (
    <div className="space-y-6">
      <Card className="glassmorphism">
        <CardHeader>
          <CardTitle>Create New Strategy</CardTitle>
          <CardDescription>Define automated rules for arbitrage execution.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-2">
            <Label htmlFor="name">Strategy Name</Label>
            <Input
              id="name"
              name="name"
              value={newStrategy.name || ""}
              onChange={handleInputChange}
              placeholder="e.g., ETH/USDT Flash Arbitrage"
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              name="description"
              value={newStrategy.description || ""}
              onChange={handleInputChange}
              placeholder="Briefly describe what this strategy does."
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="trigger">Trigger Condition</Label>
            <Select
              name="trigger"
              value={newStrategy.trigger || "price_discrepancy"}
              onValueChange={(value) => handleSelectChange("trigger", value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select a trigger" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="price_discrepancy">Price Discrepancy Detected</SelectItem>
                <SelectItem value="gas_price_low">Gas Price Low</SelectItem>
                <SelectItem value="volume_spike">Volume Spike</SelectItem>
              </SelectContent>
            </Select>
          </div>
          {newStrategy.trigger === "price_discrepancy" && (
            <div className="grid gap-2">
              <Label htmlFor="min_profit_percent">Minimum Profit %</Label>
              <Input
                id="min_profit_percent"
                type="number"
                value={newStrategy.parameters?.min_profit_percent || ""}
                onChange={(e) => handleParameterChange("min_profit_percent", parseFloat(e.target.value))}
                placeholder="e.g., 0.5"
              />
            </div>
          )}
          <div className="grid gap-2">
            <Label htmlFor="action">Action</Label>
            <Select
              name="action"
              value={newStrategy.action || "execute_arbitrage"}
              onValueChange={(value) => handleSelectChange("action", value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select an action" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="execute_arbitrage">Execute Arbitrage</SelectItem>
                <SelectItem value="send_alert">Send Alert</SelectItem>
                <SelectItem value="log_opportunity">Log Opportunity</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center space-x-2">
            <Switch
              id="isActive"
              checked={newStrategy.isActive}
              onCheckedChange={(checked) => setNewStrategy((prev) => ({ ...prev, isActive: checked }))}
            />
            <Label htmlFor="isActive">Activate Strategy</Label>
          </div>
          <Button onClick={editingStrategyId !== null ? updateStrategy : addStrategy} className="w-full">
            {editingStrategyId !== null ? (
              <>
                <Save className="mr-2 h-4 w-4" /> Update Strategy
              </>
            ) : (
              <>
                <Plus className="mr-2 h-4 w-4" /> Add Strategy
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      <Card className="glassmorphism">
        <CardHeader>
          <CardTitle>Active Strategies</CardTitle>
          <CardDescription>Manage your automated arbitrage strategies.</CardDescription>
        </CardHeader>
        <CardContent>
          {strategies.length === 0 ? (
            <p className="text-muted-foreground text-center py-4">No strategies defined yet.</p>
          ) : (
            <div className="space-y-4">
              {strategies.map((strategy) => (
                <div key={strategy.id} className="border rounded-md p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="flex-1">
                    <h3 className="font-semibold text-lg">{strategy.name}</h3>
                    <p className="text-sm text-muted-foreground">{strategy.description}</p>
                    <div className="mt-2 text-xs text-muted-foreground space-y-1">
                      <p>
                        <strong>Trigger:</strong> {strategy.trigger.replace(/_/g, " ")}
                        {strategy.parameters?.min_profit_percent && ` (Min Profit: ${strategy.parameters.min_profit_percent}%)`}
                      </p>
                      <p>
                        <strong>Action:</strong> {strategy.action.replace(/_/g, " ")}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => startEditing(strategy)}
                          >
                            <Settings2 className="h-4 w-4" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>Edit Strategy</TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                    <Switch
                      checked={strategy.isActive}
                      onCheckedChange={() => toggleStrategyStatus(strategy.id)}
                      aria-label={`Toggle ${strategy.name} status`}
                    />
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => deleteStrategy(strategy.id)}
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>Delete Strategy</TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
