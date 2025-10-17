"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Plus, Edit, Trash2, Search, Download, Upload } from "lucide-react"
import { generateId } from "./utils"

export function PriceLists({ priceLists, setPriceLists, settings }) {
  const [activeTab, setActiveTab] = useState("labour")
  const [showAddItemDialog, setShowAddItemDialog] = useState(false)
  const [showEditItemDialog, setShowEditItemDialog] = useState(false)
  const [itemToEdit, setItemToEdit] = useState(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [sortBy, setSortBy] = useState("name")
  const [sortDirection, setSortDirection] = useState("asc")
  const [newItem, setNewItem] = useState({
    name: "",
    tradesperson: "",
    unit: "m²",
    price: 0,
    quantity: 1,
  })

  const handleCreateItem = () => {
    if (!newItem.name.trim()) return

    const itemToAdd = {
      ...newItem,
      id: generateId(activeTab),
    }

    const updatedPriceLists = {
      ...priceLists,
      [activeTab]: [...priceLists[activeTab], itemToAdd],
    }

    setPriceLists(updatedPriceLists)

    // Reset form
    setNewItem({
      name: "",
      tradesperson: "",
      unit: "m²",
      price: 0,
      quantity: 1,
    })

    setShowAddItemDialog(false)
  }

  const handleUpdateItem = () => {
    if (!itemToEdit || !itemToEdit.name.trim()) return

    const updatedItems = priceLists[activeTab].map((item) =>
      item.id === itemToEdit.id ? { ...item, ...itemToEdit } : item,
    )

    const updatedPriceLists = {
      ...priceLists,
      [activeTab]: updatedItems,
    }

    setPriceLists(updatedPriceLists)
    setShowEditItemDialog(false)
  }

  const handleRemoveItem = (itemId) => {
    const updatedItems = priceLists[activeTab].filter((item) => item.id !== itemId)

    const updatedPriceLists = {
      ...priceLists,
      [activeTab]: updatedItems,
    }

    setPriceLists(updatedPriceLists)
  }

  const getUnitOptions = () => {
    switch (activeTab) {
      case "labour":
        return ["hour", "day", "m²", "m", "each"]
      case "material":
        return ["each", "bag", "m²", "m", "kg", "litre"]
      case "plant":
        return ["day", "week", "month", "each"]
      case "preparation":
        return ["m²", "m", "each"]
      default:
        return ["each"]
    }
  }

  // Filter and sort items
  const filteredItems = priceLists[activeTab]
    ?.filter(
      (item) =>
        item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (item.tradesperson && item.tradesperson.toLowerCase().includes(searchTerm.toLowerCase())) ||
        item.unit.toLowerCase().includes(searchTerm.toLowerCase()),
    )
    .sort((a, b) => {
      if (sortBy === "name") {
        return sortDirection === "asc" ? a.name.localeCompare(b.name) : b.name.localeCompare(a.name)
      } else if (sortBy === "price") {
        return sortDirection === "asc" ? a.price - b.price : b.price - a.price
      }
      return 0
    })

  const handleSort = (field) => {
    if (sortBy === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc")
    } else {
      setSortBy(field)
      setSortDirection("asc")
    }
  }

  const handleExportPriceList = () => {
    const exportData = JSON.stringify(priceLists, null, 2)

    // Create a blob and download it
    const blob = new Blob([exportData], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `price-lists-export-${new Date().toISOString().split("T")[0]}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  return (
    <div className={`p-4 ${settings?.darkMode ? "bg-gray-900" : "bg-gray-50"}`}>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold">Price Lists</h1>
          <p className={`${settings?.darkMode ? "text-gray-400" : "text-gray-500"}`}>
            Manage your price lists for labour, materials, plant, and preparation
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleExportPriceList}>
            <Download size={16} className="mr-1" /> Export
          </Button>
          <Button variant="outline">
            <Upload size={16} className="mr-1" /> Import
          </Button>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="labour">Labour</TabsTrigger>
          <TabsTrigger value="material">Material</TabsTrigger>
          <TabsTrigger value="plant">Plant</TabsTrigger>
          <TabsTrigger value="preparation">Preparation</TabsTrigger>
        </TabsList>

        <TabsContent value="labour" className="pt-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Labour Price List</CardTitle>
              <div className="flex gap-2">
                <div className="relative w-64">
                  <Search className="absolute left-2 top-2.5 h-4 w-4 text-gray-500" />
                  <Input
                    placeholder="Search labour items..."
                    className="pl-8"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <Button
                  onClick={() => {
                    setNewItem({
                      name: "",
                      tradesperson: "General",
                      unit: "hour",
                      price: 0,
                      quantity: 1,
                    })
                    setShowAddItemDialog(true)
                  }}
                >
                  <Plus size={16} className="mr-1" /> Add Labour Item
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[300px] cursor-pointer" onClick={() => handleSort("name")}>
                      Description {sortBy === "name" && (sortDirection === "asc" ? "↑" : "↓")}
                    </TableHead>
                    <TableHead>Tradesperson</TableHead>
                    <TableHead>Unit</TableHead>
                    <TableHead className="text-right cursor-pointer" onClick={() => handleSort("price")}>
                      Price {sortBy === "price" && (sortDirection === "asc" ? "↑" : "↓")}
                    </TableHead>
                    <TableHead className="w-[100px]">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredItems.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-4">
                        {searchTerm ? "No matching labour items found" : "No labour items added yet"}
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredItems.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell className="font-medium">{item.name}</TableCell>
                        <TableCell>{item.tradesperson}</TableCell>
                        <TableCell>{item.unit}</TableCell>
                        <TableCell className="text-right">
                          {settings.currency}
                          {item.price.toFixed(2)}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center justify-end gap-2">
                            <Button
                              size="icon"
                              variant="ghost"
                              onClick={() => {
                                setItemToEdit({ ...item })
                                setShowEditItemDialog(true)
                              }}
                            >
                              <Edit size={16} />
                            </Button>
                            <Button size="icon" variant="ghost" onClick={() => handleRemoveItem(item.id)}>
                              <Trash2 size={16} />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
              <div className="mt-4 text-sm text-gray-500">
                Showing {filteredItems.length} of {priceLists.labour.length} labour items
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="material" className="pt-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Material Price List</CardTitle>
              <div className="flex gap-2">
                <div className="relative w-64">
                  <Search className="absolute left-2 top-2.5 h-4 w-4 text-gray-500" />
                  <Input
                    placeholder="Search material items..."
                    className="pl-8"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <Button
                  onClick={() => {
                    setNewItem({
                      name: "",
                      tradesperson: "",
                      unit: "each",
                      price: 0,
                      quantity: 1,
                    })
                    setShowAddItemDialog(true)
                  }}
                >
                  <Plus size={16} className="mr-1" /> Add Material Item
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[300px] cursor-pointer" onClick={() => handleSort("name")}>
                      Description {sortBy === "name" && (sortDirection === "asc" ? "↑" : "↓")}
                    </TableHead>
                    <TableHead>Unit</TableHead>
                    <TableHead>Quantity</TableHead>
                    <TableHead className="text-right cursor-pointer" onClick={() => handleSort("price")}>
                      Price {sortBy === "price" && (sortDirection === "asc" ? "↑" : "↓")}
                    </TableHead>
                    <TableHead className="w-[100px]">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredItems.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-4">
                        {searchTerm ? "No matching material items found" : "No material items added yet"}
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredItems.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell className="font-medium">{item.name}</TableCell>
                        <TableCell>{item.unit}</TableCell>
                        <TableCell>{item.quantity || 1}</TableCell>
                        <TableCell className="text-right">
                          {settings.currency}
                          {item.price.toFixed(2)}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center justify-end gap-2">
                            <Button
                              size="icon"
                              variant="ghost"
                              onClick={() => {
                                setItemToEdit({ ...item })
                                setShowEditItemDialog(true)
                              }}
                            >
                              <Edit size={16} />
                            </Button>
                            <Button size="icon" variant="ghost" onClick={() => handleRemoveItem(item.id)}>
                              <Trash2 size={16} />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
              <div className="mt-4 text-sm text-gray-500">
                Showing {filteredItems.length} of {priceLists.material.length} material items
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="plant" className="pt-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Plant Price List</CardTitle>
              <div className="flex gap-2">
                <div className="relative w-64">
                  <Search className="absolute left-2 top-2.5 h-4 w-4 text-gray-500" />
                  <Input
                    placeholder="Search plant items..."
                    className="pl-8"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <Button
                  onClick={() => {
                    setNewItem({
                      name: "",
                      tradesperson: "",
                      unit: "day",
                      price: 0,
                      quantity: 1,
                    })
                    setShowAddItemDialog(true)
                  }}
                >
                  <Plus size={16} className="mr-1" /> Add Plant Item
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[300px] cursor-pointer" onClick={() => handleSort("name")}>
                      Description {sortBy === "name" && (sortDirection === "asc" ? "↑" : "↓")}
                    </TableHead>
                    <TableHead>Unit</TableHead>
                    <TableHead className="text-right cursor-pointer" onClick={() => handleSort("price")}>
                      Price {sortBy === "price" && (sortDirection === "asc" ? "↑" : "↓")}
                    </TableHead>
                    <TableHead className="w-[100px]">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredItems.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center py-4">
                        {searchTerm ? "No matching plant items found" : "No plant items added yet"}
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredItems.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell className="font-medium">{item.name}</TableCell>
                        <TableCell>{item.unit}</TableCell>
                        <TableCell className="text-right">
                          {settings.currency}
                          {item.price.toFixed(2)}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center justify-end gap-2">
                            <Button
                              size="icon"
                              variant="ghost"
                              onClick={() => {
                                setItemToEdit({ ...item })
                                setShowEditItemDialog(true)
                              }}
                            >
                              <Edit size={16} />
                            </Button>
                            <Button size="icon" variant="ghost" onClick={() => handleRemoveItem(item.id)}>
                              <Trash2 size={16} />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
              <div className="mt-4 text-sm text-gray-500">
                Showing {filteredItems.length} of {priceLists.plant.length} plant items
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="preparation" className="pt-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Preparation Price List</CardTitle>
              <div className="flex gap-2">
                <div className="relative w-64">
                  <Search className="absolute left-2 top-2.5 h-4 w-4 text-gray-500" />
                  <Input
                    placeholder="Search preparation items..."
                    className="pl-8"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <Button
                  onClick={() => {
                    setNewItem({
                      name: "",
                      tradesperson: "",
                      unit: "m²",
                      price: 0,
                      quantity: 1,
                    })
                    setShowAddItemDialog(true)
                  }}
                >
                  <Plus size={16} className="mr-1" /> Add Preparation Item
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[300px] cursor-pointer" onClick={() => handleSort("name")}>
                      Description {sortBy === "name" && (sortDirection === "asc" ? "↑" : "↓")}
                    </TableHead>
                    <TableHead>Unit</TableHead>
                    <TableHead className="text-right cursor-pointer" onClick={() => handleSort("price")}>
                      Price {sortBy === "price" && (sortDirection === "asc" ? "↑" : "↓")}
                    </TableHead>
                    <TableHead className="w-[100px]">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredItems.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center py-4">
                        {searchTerm ? "No matching preparation items found" : "No preparation items added yet"}
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredItems.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell className="font-medium">{item.name}</TableCell>
                        <TableCell>{item.unit}</TableCell>
                        <TableCell className="text-right">
                          {settings.currency}
                          {item.price.toFixed(2)}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center justify-end gap-2">
                            <Button
                              size="icon"
                              variant="ghost"
                              onClick={() => {
                                setItemToEdit({ ...item })
                                setShowEditItemDialog(true)
                              }}
                            >
                              <Edit size={16} />
                            </Button>
                            <Button size="icon" variant="ghost" onClick={() => handleRemoveItem(item.id)}>
                              <Trash2 size={16} />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
              <div className="mt-4 text-sm text-gray-500">
                Showing {filteredItems.length} of {priceLists.preparation.length} preparation items
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Add Item Dialog */}
      <Dialog open={showAddItemDialog} onOpenChange={setShowAddItemDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)} Item</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="item-name">Description</Label>
              <Input
                id="item-name"
                value={newItem.name}
                onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
                placeholder={`e.g. ${activeTab === "labour" ? "Plastering" : activeTab === "material" ? "Plaster" : activeTab === "plant" ? "Scaffold Tower" : "Wall Preparation"}`}
              />
            </div>

            {activeTab === "labour" && (
              <div className="space-y-2">
                <Label htmlFor="item-tradesperson">Tradesperson</Label>
                <Select
                  value={newItem.tradesperson}
                  onValueChange={(value) => setNewItem({ ...newItem, tradesperson: value })}
                >
                  <SelectTrigger id="item-tradesperson">
                    <SelectValue placeholder="Select tradesperson" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="General">General</SelectItem>
                    <SelectItem value="Plasterer">Plasterer</SelectItem>
                    <SelectItem value="Painter">Painter</SelectItem>
                    <SelectItem value="Tiler">Tiler</SelectItem>
                    <SelectItem value="Electrician">Electrician</SelectItem>
                    <SelectItem value="Plumber">Plumber</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}

            {activeTab === "material" && (
              <div className="space-y-2">
                <Label htmlFor="item-quantity">Quantity</Label>
                <Input
                  id="item-quantity"
                  type="number"
                  min="1"
                  step="1"
                  value={newItem.quantity}
                  onChange={(e) => setNewItem({ ...newItem, quantity: Number.parseInt(e.target.value) || 1 })}
                />
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="item-unit">Unit</Label>
                <Select value={newItem.unit} onValueChange={(value) => setNewItem({ ...newItem, unit: value })}>
                  <SelectTrigger id="item-unit">
                    <SelectValue placeholder="Select unit" />
                  </SelectTrigger>
                  <SelectContent>
                    {getUnitOptions().map((unit) => (
                      <SelectItem key={unit} value={unit}>
                        {unit}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="item-price">Price ({settings.currency})</Label>
                <Input
                  id="item-price"
                  type="number"
                  min="0"
                  step="0.01"
                  value={newItem.price}
                  onChange={(e) => setNewItem({ ...newItem, price: Number.parseFloat(e.target.value) || 0 })}
                />
              </div>
            </div>

            <Button onClick={handleCreateItem} className="w-full">
              Add Item
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Edit Item Dialog */}
      <Dialog open={showEditItemDialog} onOpenChange={setShowEditItemDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)} Item</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            {itemToEdit && (
              <>
                <div className="space-y-2">
                  <Label htmlFor="edit-item-name">Description</Label>
                  <Input
                    id="edit-item-name"
                    value={itemToEdit.name}
                    onChange={(e) => setItemToEdit({ ...itemToEdit, name: e.target.value })}
                  />
                </div>

                {activeTab === "labour" && (
                  <div className="space-y-2">
                    <Label htmlFor="edit-item-tradesperson">Tradesperson</Label>
                    <Select
                      value={itemToEdit.tradesperson}
                      onValueChange={(value) => setItemToEdit({ ...itemToEdit, tradesperson: value })}
                    >
                      <SelectTrigger id="edit-item-tradesperson">
                        <SelectValue placeholder="Select tradesperson" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="General">General</SelectItem>
                        <SelectItem value="Plasterer">Plasterer</SelectItem>
                        <SelectItem value="Painter">Painter</SelectItem>
                        <SelectItem value="Tiler">Tiler</SelectItem>
                        <SelectItem value="Electrician">Electrician</SelectItem>
                        <SelectItem value="Plumber">Plumber</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="edit-item-unit">Unit</Label>
                    <Select
                      value={itemToEdit.unit}
                      onValueChange={(value) => setItemToEdit({ ...itemToEdit, unit: value })}
                    >
                      <SelectTrigger id="edit-item-unit">
                        <SelectValue placeholder="Select unit" />
                      </SelectTrigger>
                      <SelectContent>
                        {getUnitOptions().map((unit) => (
                          <SelectItem key={unit} value={unit}>
                            {unit}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="edit-item-price">Price ({settings.currency})</Label>
                    <Input
                      id="edit-item-price"
                      type="number"
                      min="0"
                      step="0.01"
                      value={itemToEdit.price}
                      onChange={(e) => setItemToEdit({ ...itemToEdit, price: Number.parseFloat(e.target.value) || 0 })}
                    />
                  </div>
                </div>

                <Button onClick={handleUpdateItem} className="w-full">
                  Save Changes
                </Button>
              </>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
