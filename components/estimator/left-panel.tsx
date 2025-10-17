"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Plus, Copy, Trash2, Save, LayoutTemplateIcon as Template, MoreVertical, Edit } from "lucide-react"
import { calculateTax, calculateProfit, calculateTotal } from "./utils"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"

export function LeftPanel({
  moduleWorks,
  activeModuleWork,
  setActiveModuleWork,
  onRemoveModuleWork,
  settings,
  onSaveTemplate,
  templates,
  onApplyTemplate,
  savedModuleWorks,
  onLoadSavedModule,
  onSaveModuleWork,
}) {
  const [showNewModuleDialog, setShowNewModuleDialog] = useState(false)
  const [showSettingsDialog, setShowSettingsDialog] = useState(false)
  const [showTemplateDialog, setShowTemplateDialog] = useState(false)
  const [showTemplatesListDialog, setShowTemplatesListDialog] = useState(false)
  const [newModuleName, setNewModuleName] = useState("")
  const [moduleToManage, setModuleToManage] = useState(null)
  const [templateName, setTemplateName] = useState("")
  const [templateDescription, setTemplateDescription] = useState("")

  const handleCreateModule = () => {
    if (!newModuleName.trim()) return

    const newModule = {
      id: `module${Date.now()}`,
      name: newModuleName,
      stages: [],
      total: 0,
    }

    // Add to moduleWorks state in parent
    setActiveModuleWork(newModule)

    setNewModuleName("")
    setShowNewModuleDialog(false)
  }

  const handleModuleClick = (moduleWork) => {
    setActiveModuleWork(moduleWork)
  }

  const handleModuleSettings = (moduleWork) => {
    setModuleToManage(moduleWork)
    setShowSettingsDialog(true)
  }

  const handleDuplicateModule = () => {
    if (!moduleToManage) return

    const duplicatedModule = {
      ...moduleToManage,
      id: `module${Date.now()}`,
      name: `${moduleToManage.name} (Copy)`,
    }

    // Add to moduleWorks state in parent
    setActiveModuleWork(duplicatedModule)

    setShowSettingsDialog(false)
  }

  const handleRemoveModule = () => {
    if (!moduleToManage) return
    onRemoveModuleWork(moduleToManage.id)
    setShowSettingsDialog(false)
  }

  const handleSaveAsTemplate = () => {
    if (!moduleToManage) return

    setTemplateName(moduleToManage.name)
    setTemplateDescription("")
    setShowTemplateDialog(true)
  }

  const handleCreateTemplate = () => {
    if (!templateName.trim() || !moduleToManage) return

    onSaveTemplate(moduleToManage.id, templateName, templateDescription)
    setShowTemplateDialog(false)
    setShowSettingsDialog(false)
  }

  // Calculate totals
  const subtotal = moduleWorks.reduce((sum, moduleWork) => sum + moduleWork.total, 0)
  const tax = calculateTax(subtotal, settings)
  const profit = calculateProfit(subtotal, settings)
  const total = calculateTotal(subtotal, settings)

  return (
    <div className="w-full h-full flex flex-col bg-background overflow-hidden">
      <div className="p-3 border-b bg-muted/20 flex justify-between items-center">
        <h2 className="font-semibold text-sm">Module Works</h2>
        <div className="flex gap-1">
          <Button size="sm" className="h-7 text-xs px-2" onClick={() => setShowNewModuleDialog(true)}>
            <Plus size={14} className="mr-1" /> Add
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="h-7 text-xs px-2"
            onClick={() => setShowTemplatesListDialog(true)}
          >
            <Template size={14} className="mr-1" /> Templates
          </Button>
        </div>
      </div>

      <div className="flex-1 p-3 space-y-3 overflow-y-auto">
        {moduleWorks.length === 0 ? (
          <p className="text-center text-muted-foreground py-4 text-xs">No module works added yet</p>
        ) : (
          moduleWorks.map((moduleWork) => (
            <Card
              key={moduleWork.id}
              className={`cursor-pointer ${
                activeModuleWork?.id === moduleWork.id
                  ? settings?.darkMode
                    ? "border-blue-600 bg-blue-900/20"
                    : "border-blue-500 bg-blue-50"
                  : settings?.darkMode
                    ? "bg-gray-800 border-gray-700 hover:border-gray-600"
                    : "hover:bg-gray-50"
              }`}
              onClick={() => handleModuleClick(moduleWork)}
            >
              <CardContent className="p-3">
                <div className="flex justify-between items-center">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium text-sm truncate">{moduleWork.name}</h3>
                    <p className="text-xs text-muted-foreground">{moduleWork.stages.length} stages</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <p className="font-semibold text-xs">
                      {settings.currency}
                      {moduleWork.total.toFixed(2)}
                    </p>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                        <Button size="icon" variant="ghost" className="h-6 w-6">
                          <MoreVertical size={14} />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-40">
                        <DropdownMenuItem
                          onClick={(e) => {
                            e.stopPropagation()
                            handleModuleClick(moduleWork)
                          }}
                        >
                          <Edit size={14} className="mr-2" /> Edit Module
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={(e) => {
                            e.stopPropagation()
                            if (onSaveModuleWork) {
                              onSaveModuleWork(moduleWork)
                            }
                          }}
                        >
                          <Save size={14} className="mr-2" /> Save Module
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={(e) => {
                            e.stopPropagation()
                            const duplicatedModule = {
                              ...moduleWork,
                              id: `module${Date.now()}`,
                              name: `${moduleWork.name} (Copy)`,
                            }
                            setActiveModuleWork(duplicatedModule)
                          }}
                        >
                          <Copy size={14} className="mr-2" /> Duplicate
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={(e) => {
                            e.stopPropagation()
                            setModuleToManage(moduleWork)
                            setShowTemplateDialog(true)
                          }}
                        >
                          <Template size={14} className="mr-2" /> Save as Template
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={(e) => {
                            e.stopPropagation()
                            if (confirm(`Are you sure you want to remove "${moduleWork.name}"?`)) {
                              onRemoveModuleWork(moduleWork.id)
                            }
                          }}
                          className="text-destructive focus:text-destructive"
                        >
                          <Trash2 size={14} className="mr-2" /> Remove
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Saved Module Works Section */}
      <div className="p-3 border-t bg-muted/20">
        <h3 className="font-semibold mb-3 text-sm">Saved Module Works</h3>
        <div className="space-y-2 max-h-[200px] overflow-y-auto">
          {savedModuleWorks && savedModuleWorks.length > 0 ? (
            savedModuleWorks.map((moduleWork) => (
              <Card
                key={moduleWork.id}
                className="cursor-pointer hover:bg-muted/50"
                onClick={() => {
                  if (onLoadSavedModule) {
                    onLoadSavedModule(moduleWork)
                  }
                }}
              >
                <CardContent className="p-2">
                  <div className="flex justify-between items-center">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium text-xs truncate">{moduleWork.name}</h3>
                      <p className="text-[10px] text-muted-foreground">{moduleWork.stages.length} stages</p>
                    </div>
                    <p className="font-semibold text-xs">
                      {settings.currency}
                      {moduleWork.total.toFixed(2)}
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <p className="text-center text-muted-foreground py-2 text-xs">No saved module works</p>
          )}
        </div>
      </div>

      <div className="p-3 border-t bg-muted/20 mt-auto">
        <div className="space-y-2">
          <div className="flex justify-between">
            <span className="text-xs">Subtotal:</span>
            <span className="font-medium text-xs">
              {settings.currency}
              {subtotal.toFixed(2)}
            </span>
          </div>

          {settings.taxEnabled && (
            <div className="flex justify-between">
              <span className="text-xs">Tax ({settings.taxRate}%):</span>
              <span className="text-xs">
                {settings.currency}
                {tax.toFixed(2)}
              </span>
            </div>
          )}

          {settings.profitEnabled && settings.profitVisible && (
            <div className="flex justify-between">
              <span className="text-xs">Profit ({settings.profitRate}%):</span>
              <span className="text-xs">
                {settings.currency}
                {profit.toFixed(2)}
              </span>
            </div>
          )}

          <div className="flex justify-between font-bold pt-2 border-t">
            <span className="text-xs">Total:</span>
            <span className="text-xs">
              {settings.currency}
              {total.toFixed(2)}
            </span>
          </div>
        </div>
      </div>

      {/* New Module Dialog */}
      <Dialog open={showNewModuleDialog} onOpenChange={setShowNewModuleDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create New Module Work</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="module-name">Module Name</Label>
              <Input
                id="module-name"
                value={newModuleName}
                onChange={(e) => setNewModuleName(e.target.value)}
                placeholder="e.g. Bathroom Renovation"
              />
            </div>
            <Button onClick={handleCreateModule} className="w-full">
              Create Module
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Module Settings Dialog */}
      <Dialog open={showSettingsDialog} onOpenChange={setShowSettingsDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Module Settings</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <Button
              variant="outline"
              className="w-full flex items-center justify-start"
              onClick={() => {
                if (moduleToManage && onSaveModuleWork) {
                  onSaveModuleWork(moduleToManage)
                  setShowSettingsDialog(false)
                }
              }}
            >
              <Save size={16} className="mr-2" /> Save Module
            </Button>
            <Button
              variant="outline"
              className="w-full flex items-center justify-start"
              onClick={handleDuplicateModule}
            >
              <Copy size={16} className="mr-2" /> Duplicate Module
            </Button>
            <Button variant="outline" className="w-full flex items-center justify-start" onClick={handleSaveAsTemplate}>
              <Save size={16} className="mr-2" /> Save as Template
            </Button>
            <Button
              variant="destructive"
              className="w-full flex items-center justify-start"
              onClick={handleRemoveModule}
            >
              <Trash2 size={16} className="mr-2" /> Remove Module
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Save as Template Dialog */}
      <Dialog open={showTemplateDialog} onOpenChange={setShowTemplateDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Save as Template</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="template-name">Template Name</Label>
              <Input
                id="template-name"
                value={templateName}
                onChange={(e) => setTemplateName(e.target.value)}
                placeholder="e.g. Standard Bathroom Renovation"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="template-description">Description</Label>
              <Textarea
                id="template-description"
                value={templateDescription}
                onChange={(e) => setTemplateDescription(e.target.value)}
                placeholder="Describe what this template is for..."
                rows={3}
              />
            </div>
            <Button onClick={handleCreateTemplate} className="w-full">
              Save Template
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Templates List Dialog */}
      <Dialog open={showTemplatesListDialog} onOpenChange={setShowTemplatesListDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Job Templates</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2 max-h-[60vh] overflow-y-auto">
            {templates.length === 0 ? (
              <p className="text-center text-gray-500 py-4">No templates saved yet</p>
            ) : (
              templates.map((template) => (
                <Card key={template.id} className="overflow-hidden">
                  <CardContent className="p-4">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h3 className="font-medium">{template.name}</h3>
                        <p className="text-sm text-gray-500">{template.description}</p>
                      </div>
                      <Button
                        size="sm"
                        onClick={() => {
                          onApplyTemplate(template.id)
                          setShowTemplatesListDialog(false)
                        }}
                      >
                        Apply
                      </Button>
                    </div>
                    <p className="text-sm">
                      <span className="text-gray-500">Stages:</span> {template.stages.length}
                    </p>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
