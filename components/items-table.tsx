"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { PlusCircle, Trash2, Edit, Save } from "lucide-react"
import type { Stage, Item } from "@/lib/types"

interface ItemsTableProps {
  stage: Stage
  onAddItem: (item: Item) => void
  onUpdateItem: (itemId: string, item: Partial<Item>) => void
  onDeleteItem: (itemId: string) => void
}

export default function ItemsTable({ stage, onAddItem, onUpdateItem, onDeleteItem }: ItemsTableProps) {
  const [newItemDialogOpen, setNewItemDialogOpen] = useState(false)
  const [editingItemId, setEditingItemId] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<string>("all")

  const [newItem, setNewItem] = useState<Omit<Item, "id">>({
    description: "",
    category: "Material",
    unit: "each",
    quantity: 1,
    unitPrice: 0,
  })

  const resetNewItem = () => {
    setNewItem({
      description: "",
      category: "Material",
      unit: "each",
      quantity: 1,
      unitPrice: 0,
    })
  }

  const handleAddItem = () => {
    if (!newItem.description.trim()) return

    onAddItem(newItem as Item)
    resetNewItem()
    setNewItemDialogOpen(false)
  }

  const filteredItems =
    activeTab === "all" ? stage.items : stage.items.filter((item) => item.category.toLowerCase() === activeTab)

  const categories = ["Material", "Labour", "Preparation"]
  const units = ["each", "m²", "m", "kg", "litre", "hour", "day"]

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>{stage.name} Items</CardTitle>
        <Dialog open={newItemDialogOpen} onOpenChange={setNewItemDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <PlusCircle className="mr-2 h-4 w-4" />
              Add Item
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Item</DialogTitle>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="item-description">Description</Label>
                <Input
                  id="item-description"
                  value={newItem.description}
                  onChange={(e) => setNewItem({ ...newItem, description: e.target.value })}
                  placeholder="e.g. Thistle Multi Finish Plaster"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="item-category">Category</Label>
                  <Select
                    value={newItem.category}
                    onValueChange={(value) => setNewItem({ ...newItem, category: value })}
                  >
                    <SelectTrigger id="item-category">
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((category) => (
                        <SelectItem key={category} value={category}>
                          {category}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="item-unit">Unit</Label>
                  <Select value={newItem.unit} onValueChange={(value) => setNewItem({ ...newItem, unit: value })}>
                    <SelectTrigger id="item-unit">
                      <SelectValue placeholder="Select unit" />
                    </SelectTrigger>
                    <SelectContent>
                      {units.map((unit) => (
                        <SelectItem key={unit} value={unit}>
                          {unit}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="item-quantity">Quantity</Label>
                  <Input
                    id="item-quantity"
                    type="number"
                    min="0"
                    step="0.01"
                    value={newItem.quantity}
                    onChange={(e) => setNewItem({ ...newItem, quantity: Number.parseFloat(e.target.value) || 0 })}
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="item-price">Unit Price (£)</Label>
                  <Input
                    id="item-price"
                    type="number"
                    min="0"
                    step="0.01"
                    value={newItem.unitPrice}
                    onChange={(e) => setNewItem({ ...newItem, unitPrice: Number.parseFloat(e.target.value) || 0 })}
                  />
                </div>
              </div>
            </div>
            <Button onClick={handleAddItem}>Add Item</Button>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="all" value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="mb-4">
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="material">Materials</TabsTrigger>
            <TabsTrigger value="labour">Labour</TabsTrigger>
            <TabsTrigger value="preparation">Preparation</TabsTrigger>
          </TabsList>

          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[300px]">Description</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Unit</TableHead>
                  <TableHead className="text-right">Quantity</TableHead>
                  <TableHead className="text-right">Unit Price</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                  <TableHead className="w-[100px]">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredItems.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="h-24 text-center">
                      No items found.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredItems.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell className="font-medium">
                        {editingItemId === item.id ? (
                          <Input
                            value={item.description}
                            onChange={(e) => onUpdateItem(item.id, { description: e.target.value })}
                          />
                        ) : (
                          item.description
                        )}
                      </TableCell>
                      <TableCell>
                        {editingItemId === item.id ? (
                          <Select
                            value={item.category}
                            onValueChange={(value) => onUpdateItem(item.id, { category: value })}
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {categories.map((category) => (
                                <SelectItem key={category} value={category}>
                                  {category}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        ) : (
                          item.category
                        )}
                      </TableCell>
                      <TableCell>
                        {editingItemId === item.id ? (
                          <Select value={item.unit} onValueChange={(value) => onUpdateItem(item.id, { unit: value })}>
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {units.map((unit) => (
                                <SelectItem key={unit} value={unit}>
                                  {unit}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        ) : (
                          item.unit
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        {editingItemId === item.id ? (
                          <Input
                            type="number"
                            min="0"
                            step="0.01"
                            value={item.quantity}
                            onChange={(e) =>
                              onUpdateItem(item.id, { quantity: Number.parseFloat(e.target.value) || 0 })
                            }
                            className="w-20 ml-auto"
                          />
                        ) : (
                          item.quantity
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        {editingItemId === item.id ? (
                          <Input
                            type="number"
                            min="0"
                            step="0.01"
                            value={item.unitPrice}
                            onChange={(e) =>
                              onUpdateItem(item.id, { unitPrice: Number.parseFloat(e.target.value) || 0 })
                            }
                            className="w-24 ml-auto"
                          />
                        ) : (
                          `£${item.unitPrice.toFixed(2)}`
                        )}
                      </TableCell>
                      <TableCell className="text-right font-medium">
                        £{(item.quantity * item.unitPrice).toFixed(2)}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center justify-end gap-2">
                          {editingItemId === item.id ? (
                            <Button size="icon" variant="ghost" onClick={() => setEditingItemId(null)}>
                              <Save className="h-4 w-4" />
                            </Button>
                          ) : (
                            <Button size="icon" variant="ghost" onClick={() => setEditingItemId(item.id)}>
                              <Edit className="h-4 w-4" />
                            </Button>
                          )}
                          <Button size="icon" variant="ghost" onClick={() => onDeleteItem(item.id)}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </Tabs>
      </CardContent>
    </Card>
  )
}
