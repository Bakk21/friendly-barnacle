"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Plus, Search, Save, Trash2, MoreVertical, Edit } from "lucide-react"
import { generateId } from "./utils"
import { useToast } from "@/hooks/use-toast"
import { SavedModulesList } from "./saved-modules-list"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"

export function ModuleWorkPanel({
  moduleWork,
  stages,
  priceLists,
  onUpdateStage,
  onUpdateModuleWork,
  onRemoveStage,
  onSaveStage,
  settings,
  selectedProject,
  onSaveToProject,
  moduleWorks,
  onAddModuleWork,
  savedModuleWorks,
  savedStages,
  onLoadSavedModule,
  onLoadSavedStage,
  onSaveModuleWork,
}) {
  const [showAddItemDialog, setShowAddItemDialog] = useState(false)
  const [showEditStageDialog, setShowEditStageDialog] = useState(false)
  const [itemType, setItemType] = useState("labour")
  const [selectedStageId, setSelectedStageId] = useState(null)
  const [selectedItem, setSelectedItem] = useState(null)
  const [itemQuantity, setItemQuantity] = useState(1)
  const [searchTerm, setSearchTerm] = useState("")
  const [activeTab, setActiveTab] = useState("current")
  const [editingStage, setEditingStage] = useState(null)
  const { toast } = useToast()

  // Safe number parsing function
  const safeNumber = (value) => {
    const num = Number.parseFloat(value)
    return Number.isNaN(num) ? 0 : num
  }

  // Calculate stage total safely
  const calculateStageTotal = (stage) => {
    if (!stage || !stage.items || !Array.isArray(stage.items)) return 0
    return stage.items.reduce((sum, item) => {
      const quantity = safeNumber(item.quantity)
      const price = safeNumber(item.price || item.unitCost)
      return sum + quantity * price
    }, 0)
  }

  // Calculate module total safely
  const calculateModuleTotal = () => {
    if (!stages || !Array.isArray(stages)) return 0
    return stages.reduce((sum, stage) => {
      return sum + calculateStageTotal(stage)
    }, 0)
  }

  if (!moduleWork && activeTab === "current") {
    return (
      <div className="w-full h-full flex items-center justify-center bg-muted/10">
        <div className="text-center p-6">
          <h3 className="text-sm font-medium mb-2">No Module Work Selected</h3>
          <p className="text-xs text-muted-foreground">Select a module work from the left panel or create a new one.</p>
        </div>
      </div>
    )
  }

  const handleAddItemClick = (type, stageId) => {
    setItemType(type)
    setSelectedStageId(stageId)
    setItemQuantity(1)
    setSelectedItem(null)
    setSearchTerm("")
    setShowAddItemDialog(true)
  }

  const handleItemSelect = (itemId) => {
    const priceList = priceLists[itemType]
    const item = priceList?.find((item) => item.id === itemId)
    setSelectedItem(item)
  }

  const handleAddItem = () => {
    if (!selectedItem || !selectedStageId) return

    const stage = stages.find((stage) => stage.id === selectedStageId)
    if (!stage) return

    const quantity = safeNumber(itemQuantity)
    const price = safeNumber(selectedItem.price)

    const newItem = {
      id: generateId(itemType),
      type: itemType,
      name: selectedItem.name || "Unnamed Item",
      tradesperson: selectedItem.tradesperson || "",
      quantity: quantity,
      unit: selectedItem.unit || "each",
      price: price,
      unitCost: price,
      total: quantity * price,
    }

    const updatedItems = [...(stage.items || []), newItem]
    const total = calculateStageTotal({ ...stage, items: updatedItems })

    onUpdateStage(selectedStageId, {
      ...stage,
      items: updatedItems,
      total,
    })

    setShowAddItemDialog(false)
    toast({
      title: "Item added",
      description: `${newItem.name} has been added to ${stage.name}`,
    })
  }

  const handleRemoveItem = (stageId, itemId) => {
    const stage = stages.find((stage) => stage.id === stageId)
    if (!stage) return

    const updatedItems = (stage.items || []).filter((item) => item.id !== itemId)
    const total = calculateStageTotal({ ...stage, items: updatedItems })

    onUpdateStage(stageId, {
      ...stage,
      items: updatedItems,
      total,
    })

    toast({
      title: "Item removed",
      description: "Item has been removed from the stage",
    })
  }

  const handleEditStage = (stageId) => {
    const stage = stages.find((s) => s.id === stageId)
    if (!stage) return

    setEditingStage({
      ...stage,
      items: (stage.items || []).map((item) => ({ ...item })),
    })
    setShowEditStageDialog(true)
  }

  const handleSaveEditedStage = () => {
    if (!editingStage) return

    const total = calculateStageTotal(editingStage)
    const updatedStage = {
      ...editingStage,
      total,
    }

    // Update the stage in the global stages array
    onUpdateStage(editingStage.id, updatedStage)

    // Update the module work total if this stage belongs to current module
    if (moduleWork && moduleWork.stages.includes(editingStage.id)) {
      const updatedModuleTotal = moduleWork.stages.reduce((sum, stageId) => {
        if (stageId === editingStage.id) {
          return sum + total
        }
        const stageObj = stages.find((s) => s.id === stageId)
        return sum + (stageObj ? calculateStageTotal(stageObj) : 0)
      }, 0)

      onUpdateModuleWork(moduleWork.id, {
        ...moduleWork,
        total: updatedModuleTotal,
      })
    }

    setShowEditStageDialog(false)
    setEditingStage(null)

    toast({
      title: "Stage Updated",
      description: `${editingStage.name} has been updated and saved successfully`,
    })
  }

  const handleUpdateEditingStageItem = (itemId, field, value) => {
    if (!editingStage) return

    const updatedItems = editingStage.items.map((item) => {
      if (item.id === itemId) {
        const updatedItem = { ...item, [field]: value }
        if (field === "quantity" || field === "price" || field === "unitCost") {
          const quantity = safeNumber(updatedItem.quantity)
          const price = safeNumber(updatedItem.price || updatedItem.unitCost)
          updatedItem.total = quantity * price
        }
        return updatedItem
      }
      return item
    })

    setEditingStage({
      ...editingStage,
      items: updatedItems,
    })
  }

  const handleRemoveEditingStageItem = (itemId) => {
    if (!editingStage) return

    setEditingStage({
      ...editingStage,
      items: editingStage.items.filter((item) => item.id !== itemId),
    })
  }

  const handleSaveStage = (stage) => {
    if (onSaveStage) {
      const stageToSave = {
        ...stage,
        id: `saved_stage_${Date.now()}`,
        savedAt: new Date().toISOString(),
        total: calculateStageTotal(stage),
      }
      onSaveStage(stageToSave)
      toast({
        title: "Stage Saved",
        description: `${stage.name} has been saved to your stage library`,
      })
    } else {
      toast({
        title: "Stage Saved",
        description: `${stage.name} has been saved locally`,
      })
    }
  }

  const handleRemoveStage = (stageId) => {
    const stage = stages.find((s) => s.id === stageId)
    if (!stage) return

    const confirmRemove = confirm(`Are you sure you want to remove "${stage.name}"? This action cannot be undone.`)
    if (confirmRemove) {
      if (onRemoveStage) {
        onRemoveStage(stageId)
      }
      toast({
        title: "Stage Removed",
        description: `${stage.name} has been removed from current work`,
      })
    }
  }

  // Filter price list items based on search term
  const filteredPriceList =
    priceLists[itemType]?.filter((item) => item.name?.toLowerCase().includes(searchTerm.toLowerCase())) || []

  const moduleTotal = calculateModuleTotal()

  return (
    <div className="w-full h-full bg-background flex flex-col overflow-hidden">
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full h-full flex flex-col">
        {/* Header - Fixed */}
        <div className="flex justify-between items-center p-3 border-b bg-muted/30 flex-shrink-0">
          <TabsList className="h-7">
            <TabsTrigger value="current" className="text-xs h-6 px-3">
              Current Work
            </TabsTrigger>
            <TabsTrigger value="saved" className="text-xs h-6 px-3">
              Saved Items
            </TabsTrigger>
          </TabsList>

          {activeTab === "current" && moduleWork && (
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium">{moduleWork.name}</span>
              {selectedProject && (
                <span className="text-[10px] text-muted-foreground ml-2">Project: {selectedProject.name}</span>
              )}
              <div className="flex gap-1 ml-2">
                <Button
                  size="sm"
                  className="h-6 text-[10px] px-2"
                  onClick={() => onSaveToProject && onSaveToProject(moduleWork.id)}
                  disabled={!moduleWork || !selectedProject}
                >
                  <Save className="h-3 w-3 mr-1" />
                  Save to Project
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="h-6 text-[10px] px-2"
                  onClick={() => {
                    if (moduleWork && !moduleWorks.some((m) => m.id === moduleWork.id)) {
                      onAddModuleWork({
                        ...moduleWork,
                        id: `module${Date.now()}`,
                        total: moduleTotal,
                      })
                      toast({
                        title: "Module added",
                        description: "Module has been added to the calculation.",
                      })
                    } else if (moduleWorks.some((m) => m.id === moduleWork.id)) {
                      toast({
                        title: "Info",
                        description: "This module is already in the calculation.",
                      })
                    }
                  }}
                >
                  <Plus className="h-3 w-3 mr-1" />
                  Add Module
                </Button>
              </div>
            </div>
          )}
        </div>

        <TabsContent value="current" className="flex-1 flex flex-col m-0 p-0 min-h-0 overflow-hidden">
          {moduleWork ? (
            <div className="flex flex-col h-full min-h-0">
              {/* Module summary at top - Fixed */}
              <div className="p-3 border-b bg-muted/20 flex-shrink-0">
                <div className="flex justify-between items-center mb-2">
                  <div>
                    <h3 className="font-medium text-sm">{moduleWork.name}</h3>
                    <p className="text-xs text-muted-foreground">
                      {stages.length} stages • {stages.reduce((sum, stage) => sum + (stage.items?.length || 0), 0)}{" "}
                      items
                    </p>
                  </div>
                  <div className="bg-primary/10 px-3 py-1 rounded-md border">
                    <span className="text-sm font-bold text-primary">
                      {settings.currency}
                      {calculateModuleTotal().toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Scrollable content area */}
              <div className="flex-1 overflow-y-auto min-h-0">
                <div className="p-3">
                  {!stages || stages.length === 0 ? (
                    <div className="text-center p-8 bg-muted/10 rounded-md">
                      <h3 className="text-sm font-medium mb-2">No Stages Added</h3>
                      <p className="text-xs text-muted-foreground mb-3">
                        Add stages to this module work from the right panel.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {stages.map((stage) => {
                        const stageTotal = calculateStageTotal(stage)
                        return (
                          <div key={stage.id} className="border rounded-md overflow-hidden bg-white">
                            <div className="bg-muted/30 p-3 flex justify-between items-center">
                              <div>
                                <h3 className="text-sm font-medium">{stage.name}</h3>
                                <p className="text-xs text-muted-foreground">
                                  {(stage.items || []).length} items • {settings.currency}
                                  {stageTotal.toFixed(2)}
                                </p>
                              </div>
                              <div className="flex items-center gap-2">
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  className="h-7 text-[10px] px-2"
                                  onClick={() => handleAddItemClick("labour", stage.id)}
                                >
                                  <Plus className="h-3 w-3 mr-1" /> Labour
                                </Button>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  className="h-7 text-[10px] px-2"
                                  onClick={() => handleAddItemClick("material", stage.id)}
                                >
                                  <Plus className="h-3 w-3 mr-1" /> Material
                                </Button>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  className="h-7 text-[10px] px-2"
                                  onClick={() => handleAddItemClick("plant", stage.id)}
                                >
                                  <Plus className="h-3 w-3 mr-1" /> Plant
                                </Button>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  className="h-7 text-[10px] px-2"
                                  onClick={() => handleAddItemClick("preparation", stage.id)}
                                >
                                  <Plus className="h-3 w-3 mr-1" /> Prep
                                </Button>

                                {/* Stage Actions Dropdown */}
                                <DropdownMenu>
                                  <DropdownMenuTrigger asChild>
                                    <Button size="sm" variant="ghost" className="h-7 w-7 p-0">
                                      <MoreVertical className="h-4 w-4" />
                                    </Button>
                                  </DropdownMenuTrigger>
                                  <DropdownMenuContent align="end" className="w-40">
                                    <DropdownMenuItem
                                      onClick={(e) => {
                                        e.preventDefault()
                                        e.stopPropagation()
                                        handleEditStage(stage.id)
                                      }}
                                    >
                                      <Edit className="h-3 w-3 mr-2" />
                                      Edit Stage
                                    </DropdownMenuItem>
                                    <DropdownMenuItem
                                      onClick={(e) => {
                                        e.preventDefault()
                                        e.stopPropagation()
                                        // Save the current stage with updated total
                                        const updatedStage = {
                                          ...stage,
                                          total: calculateStageTotal(stage),
                                        }
                                        handleSaveStage(updatedStage)
                                      }}
                                    >
                                      <Save className="h-3 w-3 mr-2" />
                                      Save Stage
                                    </DropdownMenuItem>
                                    <DropdownMenuItem
                                      onClick={(e) => {
                                        e.preventDefault()
                                        e.stopPropagation()
                                        // Properly remove stage and update module work
                                        const confirmRemove = confirm(
                                          `Are you sure you want to remove "${stage.name}"? This action cannot be undone.`,
                                        )
                                        if (confirmRemove) {
                                          // Remove stage from current module work
                                          if (moduleWork && moduleWork.stages.includes(stage.id)) {
                                            const updatedStages = moduleWork.stages.filter((id) => id !== stage.id)
                                            const updatedTotal = updatedStages.reduce((sum, stageId) => {
                                              const stageObj = stages.find((s) => s.id === stageId)
                                              return sum + (stageObj ? calculateStageTotal(stageObj) : 0)
                                            }, 0)

                                            onUpdateModuleWork(moduleWork.id, {
                                              ...moduleWork,
                                              stages: updatedStages,
                                              total: updatedTotal,
                                            })
                                          }

                                          // Remove stage from global stages if onRemoveStage is available
                                          if (onRemoveStage) {
                                            onRemoveStage(stage.id)
                                          }

                                          toast({
                                            title: "Stage Removed",
                                            description: `${stage.name} has been removed successfully`,
                                          })
                                        }
                                      }}
                                      className="text-destructive focus:text-destructive"
                                    >
                                      <Trash2 className="h-3 w-3 mr-2" />
                                      Remove Stage
                                    </DropdownMenuItem>
                                  </DropdownMenuContent>
                                </DropdownMenu>
                              </div>
                            </div>

                            <div className="overflow-x-auto">
                              <Table>
                                <TableHeader>
                                  <TableRow>
                                    <TableHead className="w-[200px] text-[10px]">Item</TableHead>
                                    <TableHead className="text-[10px]">Type</TableHead>
                                    <TableHead className="text-[10px]">Trade</TableHead>
                                    <TableHead className="text-right text-[10px]">Qty</TableHead>
                                    <TableHead className="text-right text-[10px]">Unit</TableHead>
                                    <TableHead className="text-right text-[10px]">Price</TableHead>
                                    <TableHead className="text-right text-[10px]">Total</TableHead>
                                    <TableHead className="w-[60px] text-[10px]"></TableHead>
                                  </TableRow>
                                </TableHeader>
                                <TableBody>
                                  {!stage.items || stage.items.length === 0 ? (
                                    <TableRow>
                                      <TableCell colSpan={8} className="text-center py-4 text-xs">
                                        No items added to this stage
                                      </TableCell>
                                    </TableRow>
                                  ) : (
                                    stage.items.map((item) => {
                                      const quantity = safeNumber(item.quantity)
                                      const price = safeNumber(item.price || item.unitCost)
                                      const total = quantity * price

                                      return (
                                        <TableRow key={item.id}>
                                          <TableCell className="font-medium text-xs py-2">
                                            {item.name || item.description || "Unnamed Item"}
                                          </TableCell>
                                          <TableCell className="capitalize text-xs py-2">
                                            {item.type || item.category || "-"}
                                          </TableCell>
                                          <TableCell className="text-xs py-2">{item.tradesperson || "-"}</TableCell>
                                          <TableCell className="text-right text-xs py-2">{quantity}</TableCell>
                                          <TableCell className="text-right text-xs py-2">
                                            {item.unit || "each"}
                                          </TableCell>
                                          <TableCell className="text-right text-xs py-2">
                                            {settings.currency}
                                            {price.toFixed(2)}
                                          </TableCell>
                                          <TableCell className="text-right font-medium text-xs py-2">
                                            {settings.currency}
                                            {total.toFixed(2)}
                                          </TableCell>
                                          <TableCell className="py-2">
                                            <Button
                                              size="icon"
                                              variant="ghost"
                                              className="h-6 w-6"
                                              onClick={() => handleRemoveItem(stage.id, item.id)}
                                            >
                                              <Trash2 className="h-3 w-3" />
                                            </Button>
                                          </TableCell>
                                        </TableRow>
                                      )
                                    })
                                  )}
                                </TableBody>
                              </Table>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  )}
                </div>
              </div>

              {/* Fixed summary at bottom */}
              <div className="border-t bg-background p-3 flex-shrink-0 shadow-lg">
                <div className="flex justify-between items-center">
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      className="h-7 text-xs px-2"
                      onClick={() => {
                        if (selectedProject) {
                          onSaveToProject && onSaveToProject(moduleWork.id)
                          toast({
                            title: "Module saved",
                            description: `Module "${moduleWork.name}" has been saved to project.`,
                          })
                        } else {
                          toast({
                            title: "No project selected",
                            description: "Please select a project first.",
                            variant: "destructive",
                          })
                        }
                      }}
                      disabled={!selectedProject}
                    >
                      <Save className="h-3 w-3 mr-1" /> Save to Project
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-7 text-xs px-2"
                      onClick={() => {
                        if (onSaveModuleWork) {
                          onSaveModuleWork(moduleWork)
                        }
                      }}
                    >
                      <Save className="h-3 w-3 mr-1" /> Save Module
                    </Button>
                  </div>
                  <div className="bg-primary/10 px-4 py-2 rounded-md border">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium">Module Total:</span>
                      <span className="text-lg font-bold text-primary">
                        {settings.currency}
                        {moduleTotal.toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-muted/10">
              <div className="text-center p-6">
                <h3 className="text-sm font-medium mb-2">No Module Work Selected</h3>
                <p className="text-xs text-muted-foreground">
                  Select a module work from the left panel or create a new one.
                </p>
              </div>
            </div>
          )}
        </TabsContent>

        <TabsContent value="saved" className="flex-1 m-0 p-0 min-h-0">
          <div className="h-full overflow-y-auto">
            <SavedModulesList
              savedModuleWorks={savedModuleWorks || []}
              savedStages={savedStages || []}
              onLoadSavedModule={onLoadSavedModule}
              onLoadSavedStage={onLoadSavedStage}
              settings={settings}
            />
          </div>
        </TabsContent>
      </Tabs>

      {/* Add Item Dialog */}
      <Dialog open={showAddItemDialog} onOpenChange={setShowAddItemDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-sm">
              Add {itemType.charAt(0).toUpperCase() + itemType.slice(1)} Item
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <div className="space-y-1">
              <Label htmlFor="search-item" className="text-xs">
                Search
              </Label>
              <div className="relative">
                <Search className="absolute left-2 top-2 h-3.5 w-3.5 text-muted-foreground" />
                <Input
                  id="search-item"
                  placeholder={`Search ${itemType} items...`}
                  className="pl-8 h-8 text-xs"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-1">
              <Label htmlFor="item-select" className="text-xs">
                Select Item
              </Label>
              <Select onValueChange={handleItemSelect}>
                <SelectTrigger id="item-select" className="h-8 text-xs">
                  <SelectValue placeholder={`Select ${itemType} item`} />
                </SelectTrigger>
                <SelectContent>
                  {filteredPriceList.map((item) => (
                    <SelectItem key={item.id} value={item.id} className="text-xs">
                      {item.name} - {settings.currency}
                      {safeNumber(item.price).toFixed(2)} per {item.unit}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {selectedItem && (
              <div className="space-y-1">
                <Label htmlFor="item-quantity" className="text-xs">
                  Quantity
                </Label>
                <Input
                  id="item-quantity"
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={itemQuantity}
                  onChange={(e) => setItemQuantity(e.target.value)}
                  className="h-8 text-xs"
                />

                <div className="pt-2 border-t mt-3">
                  <div className="flex justify-between text-xs">
                    <span>Unit Price:</span>
                    <span>
                      {settings.currency}
                      {safeNumber(selectedItem.price).toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between font-medium text-xs">
                    <span>Total:</span>
                    <span>
                      {settings.currency}
                      {(safeNumber(itemQuantity) * safeNumber(selectedItem.price)).toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>
            )}

            <Button onClick={handleAddItem} disabled={!selectedItem} className="w-full h-8 text-xs">
              Add Item
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Edit Stage Dialog */}
      <Dialog open={showEditStageDialog} onOpenChange={setShowEditStageDialog}>
        <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Stage: {editingStage?.name}</DialogTitle>
          </DialogHeader>
          {editingStage && (
            <div className="space-y-4 py-4">
              {/* Stage Name */}
              <div className="space-y-2">
                <Label htmlFor="edit-stage-name">Stage Name</Label>
                <Input
                  id="edit-stage-name"
                  value={editingStage.name}
                  onChange={(e) => setEditingStage({ ...editingStage, name: e.target.value })}
                  placeholder="Enter stage name"
                />
              </div>

              {/* Stage Category */}
              <div className="space-y-2">
                <Label htmlFor="edit-stage-category">Category</Label>
                <Select
                  value={editingStage.category || "General"}
                  onValueChange={(value) => setEditingStage({ ...editingStage, category: value })}
                >
                  <SelectTrigger id="edit-stage-category">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="General">General</SelectItem>
                    <SelectItem value="Kitchen">Kitchen</SelectItem>
                    <SelectItem value="Bathroom">Bathroom</SelectItem>
                    <SelectItem value="Interior">Interior</SelectItem>
                    <SelectItem value="Exterior">Exterior</SelectItem>
                    <SelectItem value="Plumbing">Plumbing</SelectItem>
                    <SelectItem value="Electrical">Electrical</SelectItem>
                    <SelectItem value="Structural">Structural</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Items Table */}
              <div className="space-y-2">
                <Label>Stage Items</Label>
                <div className="border rounded-md overflow-hidden">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-[200px]">Item Name</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead>Trade</TableHead>
                        <TableHead className="w-[100px]">Quantity</TableHead>
                        <TableHead>Unit</TableHead>
                        <TableHead className="w-[120px]">Unit Price</TableHead>
                        <TableHead className="w-[120px]">Total</TableHead>
                        <TableHead className="w-[60px]"></TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {editingStage.items.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={8} className="text-center py-4 text-muted-foreground">
                            No items in this stage
                          </TableCell>
                        </TableRow>
                      ) : (
                        editingStage.items.map((item) => {
                          const quantity = safeNumber(item.quantity)
                          const price = safeNumber(item.price || item.unitCost)
                          const total = quantity * price

                          return (
                            <TableRow key={item.id}>
                              <TableCell>
                                <Input
                                  value={item.name || item.description || ""}
                                  onChange={(e) => handleUpdateEditingStageItem(item.id, "name", e.target.value)}
                                  className="h-8 text-xs"
                                  placeholder="Item name"
                                />
                              </TableCell>
                              <TableCell>
                                <Select
                                  value={item.type || item.category || "Material"}
                                  onValueChange={(value) => handleUpdateEditingStageItem(item.id, "type", value)}
                                >
                                  <SelectTrigger className="h-8 text-xs">
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="Material">Material</SelectItem>
                                    <SelectItem value="Labour">Labour</SelectItem>
                                    <SelectItem value="Plant">Plant</SelectItem>
                                    <SelectItem value="Other">Other</SelectItem>
                                  </SelectContent>
                                </Select>
                              </TableCell>
                              <TableCell>
                                <Input
                                  value={item.tradesperson || ""}
                                  onChange={(e) =>
                                    handleUpdateEditingStageItem(item.id, "tradesperson", e.target.value)
                                  }
                                  className="h-8 text-xs"
                                  placeholder="Trade"
                                />
                              </TableCell>
                              <TableCell>
                                <Input
                                  type="number"
                                  min="0.01"
                                  step="0.01"
                                  value={quantity}
                                  onChange={(e) =>
                                    handleUpdateEditingStageItem(item.id, "quantity", safeNumber(e.target.value))
                                  }
                                  className="h-8 text-xs"
                                />
                              </TableCell>
                              <TableCell>
                                <Select
                                  value={item.unit || "each"}
                                  onValueChange={(value) => handleUpdateEditingStageItem(item.id, "unit", value)}
                                >
                                  <SelectTrigger className="h-8 text-xs">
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
                              </TableCell>
                              <TableCell>
                                <Input
                                  type="number"
                                  min="0"
                                  step="0.01"
                                  value={price}
                                  onChange={(e) =>
                                    handleUpdateEditingStageItem(item.id, "price", safeNumber(e.target.value))
                                  }
                                  className="h-8 text-xs"
                                />
                              </TableCell>
                              <TableCell className="text-right font-medium">
                                {settings.currency}
                                {total.toFixed(2)}
                              </TableCell>
                              <TableCell>
                                <Button
                                  size="icon"
                                  variant="ghost"
                                  onClick={() => handleRemoveEditingStageItem(item.id)}
                                  className="h-8 w-8"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </TableCell>
                            </TableRow>
                          )
                        })
                      )}
                    </TableBody>
                  </Table>
                </div>
              </div>

              {/* Stage Total */}
              <div className="flex justify-end">
                <div className="bg-muted/20 p-3 rounded-md">
                  <div className="flex items-center gap-2">
                    <span className="font-medium">Stage Total:</span>
                    <span className="text-lg font-bold">
                      {settings.currency}
                      {calculateStageTotal(editingStage).toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end gap-2 pt-4 border-t">
                <Button variant="outline" onClick={() => setShowEditStageDialog(false)}>
                  Cancel
                </Button>
                <Button onClick={handleSaveEditedStage}>Save Changes</Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
