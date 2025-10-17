"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Plus, Edit, Trash2, Eye, ArrowRight } from "lucide-react"

export function ModuleWorkList({
  moduleWorks,
  onAddModuleWork,
  onUpdateModuleWork,
  onRemoveModuleWork,
  onSelectModuleWork,
  selectedModuleWork,
  allStages,
  onAddStageToCurrentWork,
  settings,
}) {
  const [showAddModuleDialog, setShowAddModuleDialog] = useState(false)
  const [showEditModuleDialog, setShowEditModuleDialog] = useState(false)
  const [moduleToEdit, setModuleToEdit] = useState(null)
  const [newModule, setNewModule] = useState({
    name: "",
    description: "",
    category: "General",
    stages: [],
  })

  const handleCreateModule = () => {
    if (!newModule.name.trim()) return

    onAddModuleWork({
      ...newModule,
      id: `module${Date.now()}`,
      total: 0,
    })

    setNewModule({
      name: "",
      description: "",
      category: "General",
      stages: [],
    })
    setShowAddModuleDialog(false)
  }

  const handleEditModule = () => {
    if (!moduleToEdit || !moduleToEdit.name.trim()) return

    onUpdateModuleWork(moduleToEdit.id, moduleToEdit)
    setShowEditModuleDialog(false)
  }

  const handleAddStageToWork = (stageId) => {
    if (onAddStageToCurrentWork) {
      onAddStageToCurrentWork(stageId)
    }
  }

  // Safe number calculation
  const safeNumber = (value) => {
    const num = Number.parseFloat(value)
    return Number.isNaN(num) ? 0 : num
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-lg font-semibold">Module Works</h2>
        <Button onClick={() => setShowAddModuleDialog(true)}>
          <Plus size={16} className="mr-1" /> Add Module
        </Button>
      </div>

      {moduleWorks.length === 0 ? (
        <p className="text-center text-gray-500 py-4">No module works created yet</p>
      ) : (
        <div className="grid gap-4 grid-cols-1">
          {moduleWorks.map((module) => (
            <Card key={module.id} className={selectedModuleWork?.id === module.id ? "ring-2 ring-primary" : ""}>
              <CardContent className="p-4">
                <div className="flex justify-between items-start mb-2">
                  <div className="flex-1">
                    <h3 className="font-medium">{module.name}</h3>
                    {module.description && <p className="text-sm text-muted-foreground mt-1">{module.description}</p>}
                  </div>
                  <div className="flex gap-1 ml-2">
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => onSelectModuleWork(module)}
                      title="View in Current Work"
                    >
                      <Eye size={16} />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => {
                        setModuleToEdit({ ...module })
                        setShowEditModuleDialog(true)
                      }}
                    >
                      <Edit size={16} />
                    </Button>
                    <Button size="icon" variant="ghost" onClick={() => onRemoveModuleWork(module.id)}>
                      <Trash2 size={16} />
                    </Button>
                  </div>
                </div>

                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Category:</span>
                    <span>{module.category}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Stages:</span>
                    <span>{module.stages?.length || 0}</span>
                  </div>
                  <div className="flex justify-between font-medium">
                    <span className="text-gray-500">Total:</span>
                    <span>
                      {settings.currency}
                      {safeNumber(module.total).toFixed(2)}
                    </span>
                  </div>
                </div>

                {/* Show stages in this module */}
                {module.stages && module.stages.length > 0 && (
                  <div className="mt-3 pt-3 border-t">
                    <h4 className="text-xs font-medium mb-2">Stages in this module:</h4>
                    <div className="space-y-1">
                      {module.stages.map((stageId) => {
                        const stage = allStages?.find((s) => s.id === stageId)
                        if (!stage) return null

                        return (
                          <div
                            key={stageId}
                            className="flex items-center justify-between text-xs bg-muted/30 p-2 rounded"
                          >
                            <span>{stage.name}</span>
                            <div className="flex items-center gap-2">
                              <span className="font-medium">
                                {settings.currency}
                                {safeNumber(stage.total).toFixed(2)}
                              </span>
                              <Button
                                size="icon"
                                variant="ghost"
                                className="h-5 w-5"
                                onClick={() => handleAddStageToWork(stageId)}
                                title="Add to Current Work"
                              >
                                <ArrowRight size={12} />
                              </Button>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Add Module Dialog */}
      <Dialog open={showAddModuleDialog} onOpenChange={setShowAddModuleDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add New Module Work</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="module-name">Module Name</Label>
              <Input
                id="module-name"
                value={newModule.name}
                onChange={(e) => setNewModule({ ...newModule, name: e.target.value })}
                placeholder="e.g. Kitchen Renovation"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="module-description">Description (Optional)</Label>
              <Input
                id="module-description"
                value={newModule.description}
                onChange={(e) => setNewModule({ ...newModule, description: e.target.value })}
                placeholder="Brief description of the work"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="module-category">Category</Label>
              <Select
                value={newModule.category}
                onValueChange={(value) => setNewModule({ ...newModule, category: value })}
              >
                <SelectTrigger id="module-category">
                  <SelectValue placeholder="Select category" />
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

            <Button onClick={handleCreateModule} className="w-full">
              Create Module Work
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Edit Module Dialog */}
      <Dialog open={showEditModuleDialog} onOpenChange={setShowEditModuleDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Module Work</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            {moduleToEdit && (
              <>
                <div className="space-y-2">
                  <Label htmlFor="edit-module-name">Module Name</Label>
                  <Input
                    id="edit-module-name"
                    value={moduleToEdit.name}
                    onChange={(e) => setModuleToEdit({ ...moduleToEdit, name: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="edit-module-description">Description</Label>
                  <Input
                    id="edit-module-description"
                    value={moduleToEdit.description || ""}
                    onChange={(e) => setModuleToEdit({ ...moduleToEdit, description: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="edit-module-category">Category</Label>
                  <Select
                    value={moduleToEdit.category}
                    onValueChange={(value) => setModuleToEdit({ ...moduleToEdit, category: value })}
                  >
                    <SelectTrigger id="edit-module-category">
                      <SelectValue placeholder="Select category" />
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

                <Button onClick={handleEditModule} className="w-full">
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
