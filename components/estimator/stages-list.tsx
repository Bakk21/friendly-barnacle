"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Plus, Edit, Trash2, Save } from "lucide-react"

export function StagesList({
  stages,
  onAddStage,
  onUpdateStage,
  onRemoveStage,
  onSaveStage,
  onAddStageToCurrentWork,
  settings,
}) {
  const [showAddStageDialog, setShowAddStageDialog] = useState(false)
  const [showEditStageDialog, setShowEditStageDialog] = useState(false)
  const [showSaveStageDialog, setShowSaveStageDialog] = useState(false)
  const [stageToEdit, setStageToEdit] = useState(null)
  const [stageToSave, setStageToSave] = useState(null)
  const [jobName, setJobName] = useState("")
  const [newStage, setNewStage] = useState({
    name: "",
    category: "Interior",
    unit: "m²",
    quantity: 1,
    items: [],
  })

  const handleCreateStage = () => {
    if (!newStage.name.trim()) return

    onAddStage(newStage)

    setNewStage({
      name: "",
      category: "Interior",
      unit: "m²",
      quantity: 1,
      items: [],
    })
    setShowAddStageDialog(false)
  }

  const handleEditStage = () => {
    if (!stageToEdit || !stageToEdit.name.trim()) return

    onUpdateStage(stageToEdit.id, stageToEdit)
    setShowEditStageDialog(false)
  }

  const handleSaveStageAsJob = () => {
    if (!stageToSave || !jobName.trim()) return

    // This would save the stage as a job in a real implementation
    // For now, we'll just close the dialog
    setShowSaveStageDialog(false)
    setJobName("")
  }

  return (
    <div className="p-3 space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-sm font-semibold">All Stages</h3>
        <Button size="sm" onClick={() => setShowAddStageDialog(true)} className="h-7 text-xs">
          <Plus size={14} className="mr-1" /> Add Stage
        </Button>
      </div>

      {stages.length === 0 ? (
        <p className="text-center text-muted-foreground py-4 text-xs">No stages created yet</p>
      ) : (
        <div className="space-y-3">
          {stages.map((stage) => (
            <Card key={stage.id} className="overflow-hidden">
              <CardContent className="p-3">
                <div className="flex justify-between items-start mb-2">
                  <h4 className="font-medium text-sm">{stage.name}</h4>
                  <div className="flex gap-1">
                    <Button
                      size="icon"
                      variant="outline"
                      className="h-6 w-6"
                      onClick={() => onAddStageToCurrentWork && onAddStageToCurrentWork(stage)}
                      title="Add to Current Work"
                    >
                      <Plus size={12} />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-6 w-6"
                      onClick={() => {
                        setStageToSave(stage)
                        setJobName(stage.name)
                        setShowSaveStageDialog(true)
                      }}
                    >
                      <Save size={12} />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-6 w-6"
                      onClick={() => {
                        setStageToEdit({ ...stage })
                        setShowEditStageDialog(true)
                      }}
                    >
                      <Edit size={12} />
                    </Button>
                    <Button size="icon" variant="ghost" className="h-6 w-6" onClick={() => onRemoveStage(stage.id)}>
                      <Trash2 size={12} />
                    </Button>
                  </div>
                </div>
                <div className="space-y-1 text-xs">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Category:</span>
                    <span>{stage.category}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Items:</span>
                    <span>{stage.items?.length || 0}</span>
                  </div>
                  <div className="flex justify-between font-medium">
                    <span className="text-muted-foreground">Total:</span>
                    <span>
                      {settings.currency}
                      {stage.total?.toFixed(2) || "0.00"}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Add Stage Dialog */}
      <Dialog open={showAddStageDialog} onOpenChange={setShowAddStageDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add New Stage</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="stage-name">Stage Name</Label>
              <Input
                id="stage-name"
                value={newStage.name}
                onChange={(e) => setNewStage({ ...newStage, name: e.target.value })}
                placeholder="e.g. Plastering Walls"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="stage-category">Category</Label>
              <Select
                value={newStage.category}
                onValueChange={(value) => setNewStage({ ...newStage, category: value })}
              >
                <SelectTrigger id="stage-category">
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Interior">Interior</SelectItem>
                  <SelectItem value="Exterior">Exterior</SelectItem>
                  <SelectItem value="Plumbing">Plumbing</SelectItem>
                  <SelectItem value="Electrical">Electrical</SelectItem>
                  <SelectItem value="Structural">Structural</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="stage-unit">Unit</Label>
                <Select value={newStage.unit} onValueChange={(value) => setNewStage({ ...newStage, unit: value })}>
                  <SelectTrigger id="stage-unit">
                    <SelectValue placeholder="Select unit" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="m²">m²</SelectItem>
                    <SelectItem value="m">m</SelectItem>
                    <SelectItem value="each">each</SelectItem>
                    <SelectItem value="day">day</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="stage-quantity">Quantity</Label>
                <Input
                  id="stage-quantity"
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={newStage.quantity}
                  onChange={(e) => setNewStage({ ...newStage, quantity: Number.parseFloat(e.target.value) || 0 })}
                />
              </div>
            </div>

            <Button onClick={handleCreateStage} className="w-full">
              Create Stage
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Edit Stage Dialog */}
      <Dialog open={showEditStageDialog} onOpenChange={setShowEditStageDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Stage</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            {stageToEdit && (
              <>
                <div className="space-y-2">
                  <Label htmlFor="edit-stage-name">Stage Name</Label>
                  <Input
                    id="edit-stage-name"
                    value={stageToEdit.name}
                    onChange={(e) => setStageToEdit({ ...stageToEdit, name: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="edit-stage-category">Category</Label>
                  <Select
                    value={stageToEdit.category}
                    onValueChange={(value) => setStageToEdit({ ...stageToEdit, category: value })}
                  >
                    <SelectTrigger id="edit-stage-category">
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Interior">Interior</SelectItem>
                      <SelectItem value="Exterior">Exterior</SelectItem>
                      <SelectItem value="Plumbing">Plumbing</SelectItem>
                      <SelectItem value="Electrical">Electrical</SelectItem>
                      <SelectItem value="Structural">Structural</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="edit-stage-unit">Unit</Label>
                    <Select
                      value={stageToEdit.unit}
                      onValueChange={(value) => setStageToEdit({ ...stageToEdit, unit: value })}
                    >
                      <SelectTrigger id="edit-stage-unit">
                        <SelectValue placeholder="Select unit" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="m²">m²</SelectItem>
                        <SelectItem value="m">m</SelectItem>
                        <SelectItem value="each">each</SelectItem>
                        <SelectItem value="day">day</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="edit-stage-quantity">Quantity</Label>
                    <Input
                      id="edit-stage-quantity"
                      type="number"
                      min="0.01"
                      step="0.01"
                      value={stageToEdit.quantity}
                      onChange={(e) =>
                        setStageToEdit({ ...stageToEdit, quantity: Number.parseFloat(e.target.value) || 0 })
                      }
                    />
                  </div>
                </div>

                <Button onClick={handleEditStage} className="w-full">
                  Save Changes
                </Button>
              </>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Save Stage as Job Dialog */}
      <Dialog open={showSaveStageDialog} onOpenChange={setShowSaveStageDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Save Stage as Job</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="job-name">Job Name</Label>
              <Input
                id="job-name"
                value={jobName}
                onChange={(e) => setJobName(e.target.value)}
                placeholder="Enter job name"
              />
            </div>

            <Button onClick={handleSaveStageAsJob} className="w-full">
              Save as Job
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
