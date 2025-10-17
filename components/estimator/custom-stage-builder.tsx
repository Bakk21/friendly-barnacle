"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Plus, Trash2, Calculator, Hammer } from "lucide-react"
import type { Stage, Item } from "@/lib/types"

interface CustomStageBuilderProps {
  onCreateStage: (stage: Stage) => void
  onClose: () => void
  settings: any
}

interface StageItem {
  id: string
  description: string
  quantity: number
  unit: string
  unitCost: number
  category: string
}

export function CustomStageBuilder({ onCreateStage, onClose, settings }: CustomStageBuilderProps) {
  const [stageName, setStageName] = useState("Custom Stage")
  const [stageCategory, setStageCategory] = useState("General")
  const [items, setItems] = useState<StageItem[]>([])
  const [newItem, setNewItem] = useState<StageItem>({
    id: "",
    description: "",
    quantity: 1,
    unit: "each",
    unitCost: 0,
    category: "Material",
  })

  // Safe number parsing
  const safeNumber = (value: any) => {
    const num = Number.parseFloat(value)
    return Number.isNaN(num) ? 0 : num
  }

  const handleAddItem = () => {
    if (!newItem.description.trim()) return

    const item: StageItem = {
      ...newItem,
      id: `item-${Date.now()}`,
      quantity: safeNumber(newItem.quantity),
      unitCost: safeNumber(newItem.unitCost),
    }

    setItems([...items, item])
    setNewItem({
      id: "",
      description: "",
      quantity: 1,
      unit: "each",
      unitCost: 0,
      category: "Material",
    })
  }

  const handleRemoveItem = (itemId: string) => {
    setItems(items.filter((item) => item.id !== itemId))
  }

  const handleUpdateItem = (itemId: string, field: string, value: any) => {
    setItems(
      items.map((item) =>
        item.id === itemId
          ? { ...item, [field]: field === "quantity" || field === "unitCost" ? safeNumber(value) : value }
          : item,
      ),
    )
  }

  const calculateTotal = () => {
    return items.reduce((sum, item) => sum + safeNumber(item.quantity) * safeNumber(item.unitCost), 0)
  }

  const handleCreateStage = () => {
    if (!stageName.trim() || items.length === 0) return

    const stageItems: Item[] = items.map((item) => ({
      id: item.id,
      description: item.description,
      quantity: safeNumber(item.quantity),
      unit: item.unit,
      unitCost: safeNumber(item.unitCost),
      total: safeNumber(item.quantity) * safeNumber(item.unitCost),
      category: item.category,
    }))

    const stage: Stage = {
      id: `custom-${Date.now()}`,
      name: stageName,
      category: stageCategory,
      items: stageItems,
    }

    onCreateStage(stage)
    onClose()
  }

  const total = calculateTotal()

  return (
    <div className="w-full max-w-4xl mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Hammer className="h-6 w-6 text-primary" />
          <div>
            <h2 className="text-2xl font-bold">Custom Stage Builder</h2>
            <p className="text-muted-foreground">Create a custom stage with your own items</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Stage Details */}
          <Card>
            <CardHeader>
              <CardTitle>Stage Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="stage-name">Stage Name</Label>
                  <Input
                    id="stage-name"
                    value={stageName}
                    onChange={(e) => setStageName(e.target.value)}
                    placeholder="Enter stage name"
                  />
                </div>
                <div>
                  <Label htmlFor="stage-category">Category</Label>
                  <Select value={stageCategory} onValueChange={setStageCategory}>
                    <SelectTrigger id="stage-category">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="General">General</SelectItem>
                      <SelectItem value="Interior">Interior</SelectItem>
                      <SelectItem value="Exterior">Exterior</SelectItem>
                      <SelectItem value="Plumbing">Plumbing</SelectItem>
                      <SelectItem value="Electrical">Electrical</SelectItem>
                      <SelectItem value="Structural">Structural</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Add New Item */}
          <Card>
            <CardHeader>
              <CardTitle>Add Item</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <Label htmlFor="item-description">Description</Label>
                  <Input
                    id="item-description"
                    value={newItem.description}
                    onChange={(e) => setNewItem({ ...newItem, description: e.target.value })}
                    placeholder="Item description"
                  />
                </div>
                <div>
                  <Label htmlFor="item-quantity">Quantity</Label>
                  <Input
                    id="item-quantity"
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={newItem.quantity}
                    onChange={(e) => setNewItem({ ...newItem, quantity: safeNumber(e.target.value) })}
                  />
                </div>
                <div>
                  <Label htmlFor="item-unit">Unit</Label>
                  <Select value={newItem.unit} onValueChange={(value) => setNewItem({ ...newItem, unit: value })}>
                    <SelectTrigger id="item-unit">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="each">each</SelectItem>
                      <SelectItem value="m²">m²</SelectItem>
                      <SelectItem value="m">m</SelectItem>
                      <SelectItem value="hours">hours</SelectItem>
                      <SelectItem value="days">days</SelectItem>
                      <SelectItem value="kg">kg</SelectItem>
                      <SelectItem value="litres">litres</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="item-cost">Unit Cost (£)</Label>
                  <Input
                    id="item-cost"
                    type="number"
                    min="0"
                    step="0.01"
                    value={newItem.unitCost}
                    onChange={(e) => setNewItem({ ...newItem, unitCost: safeNumber(e.target.value) })}
                  />
                </div>
                <div>
                  <Label htmlFor="item-category">Category</Label>
                  <Select
                    value={newItem.category}
                    onValueChange={(value) => setNewItem({ ...newItem, category: value })}
                  >
                    <SelectTrigger id="item-category">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Material">Material</SelectItem>
                      <SelectItem value="Labour">Labour</SelectItem>
                      <SelectItem value="Plant">Plant</SelectItem>
                      <SelectItem value="Other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <Button onClick={handleAddItem} className="w-full">
                <Plus className="h-4 w-4 mr-2" />
                Add Item
              </Button>
            </CardContent>
          </Card>

          {/* Items List */}
          <Card>
            <CardHeader>
              <CardTitle>Stage Items ({items.length})</CardTitle>
            </CardHeader>
            <CardContent>
              {items.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">No items added yet</p>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Description</TableHead>
                        <TableHead className="text-right">Qty</TableHead>
                        <TableHead>Unit</TableHead>
                        <TableHead className="text-right">Unit Cost</TableHead>
                        <TableHead>Category</TableHead>
                        <TableHead className="text-right">Total</TableHead>
                        <TableHead className="w-[50px]"></TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {items.map((item) => (
                        <TableRow key={item.id}>
                          <TableCell>
                            <Input
                              value={item.description}
                              onChange={(e) => handleUpdateItem(item.id, "description", e.target.value)}
                              className="border-0 p-0 h-auto"
                            />
                          </TableCell>
                          <TableCell className="text-right">
                            <Input
                              type="number"
                              min="0.01"
                              step="0.01"
                              value={item.quantity}
                              onChange={(e) => handleUpdateItem(item.id, "quantity", e.target.value)}
                              className="border-0 p-0 h-auto text-right w-20"
                            />
                          </TableCell>
                          <TableCell>{item.unit}</TableCell>
                          <TableCell className="text-right">
                            <Input
                              type="number"
                              min="0"
                              step="0.01"
                              value={item.unitCost}
                              onChange={(e) => handleUpdateItem(item.id, "unitCost", e.target.value)}
                              className="border-0 p-0 h-auto text-right w-24"
                            />
                          </TableCell>
                          <TableCell>{item.category}</TableCell>
                          <TableCell className="text-right font-medium">
                            {settings.currency}
                            {(safeNumber(item.quantity) * safeNumber(item.unitCost)).toFixed(2)}
                          </TableCell>
                          <TableCell>
                            <Button
                              size="icon"
                              variant="ghost"
                              onClick={() => handleRemoveItem(item.id)}
                              className="h-8 w-8"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Summary Panel */}
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calculator className="h-5 w-5" />
                Stage Summary
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span>Total Items:</span>
                  <span>{items.length}</span>
                </div>
                <div className="flex justify-between">
                  <span>Materials:</span>
                  <span>{items.filter((item) => item.category === "Material").length}</span>
                </div>
                <div className="flex justify-between">
                  <span>Labour:</span>
                  <span>{items.filter((item) => item.category === "Labour").length}</span>
                </div>
                <div className="flex justify-between">
                  <span>Plant:</span>
                  <span>{items.filter((item) => item.category === "Plant").length}</span>
                </div>
                <div className="border-t pt-2">
                  <div className="flex justify-between font-bold text-lg">
                    <span>Total:</span>
                    <span>
                      {settings.currency}
                      {total.toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="flex gap-2">
            <Button onClick={handleCreateStage} className="flex-1" disabled={!stageName.trim() || items.length === 0}>
              Create Stage
            </Button>
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
