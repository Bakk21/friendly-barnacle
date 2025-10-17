"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent } from "@/components/ui/dialog"
import { ChefHat, Bath, Hammer, Paintbrush } from "lucide-react"
import { StagesList } from "./stages-list"
import { KitchenStageBuilder } from "./kitchen-stage-builder"
import { BathroomStageBuilder } from "./bathroom-stage-builder"
import { CustomStageBuilder } from "./custom-stage-builder"
import { SprayCabinetsStageBuilder } from "./spray-cabinets-stage-builder"
import { useToast } from "@/hooks/use-toast"

export function RightPanel({
  moduleWork,
  allStages,
  onAddStage,
  onUpdateStage,
  onRemoveStage,
  onUpdateModuleWork,
  settings,
  onSaveStage,
}) {
  const [showKitchenBuilder, setShowKitchenBuilder] = useState(false)
  const [showBathroomBuilder, setShowBathroomBuilder] = useState(false)
  const [showCustomBuilder, setShowCustomBuilder] = useState(false)
  const [showSprayCabinetsBuilder, setShowSprayCabinetsBuilder] = useState(false)
  const { toast } = useToast()

  // Safe number calculation
  const safeNumber = (value) => {
    const num = Number.parseFloat(value)
    return Number.isNaN(num) ? 0 : num
  }

  // Calculate stage total from items
  const calculateStageTotal = (stage) => {
    if (!stage || !stage.items || !Array.isArray(stage.items)) return 0
    return stage.items.reduce((sum, item) => {
      const quantity = safeNumber(item.quantity)
      const price = safeNumber(item.price || item.unitCost)
      return sum + quantity * price
    }, 0)
  }

  const handleCreateKitchenStage = (stageData) => {
    // Calculate total from items
    const total = calculateStageTotal(stageData)

    const stage = {
      ...stageData,
      total,
      category: "Kitchen",
    }

    const stageId = onAddStage(stage)

    // Add stage to active module work if one is selected
    if (moduleWork && stageId) {
      const updatedStages = [...(moduleWork.stages || []), stageId]
      const updatedTotal =
        updatedStages.reduce((sum, stageId) => {
          const stageObj = allStages.find((s) => s.id === stageId)
          return sum + (stageObj ? safeNumber(stageObj.total) : 0)
        }, 0) + total

      onUpdateModuleWork(moduleWork.id, {
        ...moduleWork,
        stages: updatedStages,
        total: updatedTotal,
      })

      toast({
        title: "Kitchen stage created",
        description: `${stage.name} has been added to ${moduleWork.name}`,
      })
    } else {
      toast({
        title: "Kitchen stage created",
        description: `${stage.name} has been created successfully`,
      })
    }

    setShowKitchenBuilder(false)
  }

  const handleCreateBathroomStage = (stageData) => {
    // Calculate total from items
    const total = calculateStageTotal(stageData)

    const stage = {
      ...stageData,
      total,
      category: "Bathroom",
    }

    const stageId = onAddStage(stage)

    // Add stage to active module work if one is selected
    if (moduleWork && stageId) {
      const updatedStages = [...(moduleWork.stages || []), stageId]
      const updatedTotal =
        updatedStages.reduce((sum, stageId) => {
          const stageObj = allStages.find((s) => s.id === stageId)
          return sum + (stageObj ? safeNumber(stageObj.total) : 0)
        }, 0) + total

      onUpdateModuleWork(moduleWork.id, {
        ...moduleWork,
        stages: updatedStages,
        total: updatedTotal,
      })

      toast({
        title: "Bathroom stage created",
        description: `${stage.name} has been added to ${moduleWork.name}`,
      })
    } else {
      toast({
        title: "Bathroom stage created",
        description: `${stage.name} has been created successfully`,
      })
    }

    setShowBathroomBuilder(false)
  }

  const handleCreateCustomStage = (stageData) => {
    // Calculate total from items
    const total = calculateStageTotal(stageData)

    const stage = {
      ...stageData,
      total,
      category: stageData.category || "Custom",
    }

    const stageId = onAddStage(stage)

    // Add stage to active module work if one is selected
    if (moduleWork && stageId) {
      const updatedStages = [...(moduleWork.stages || []), stageId]
      const updatedTotal =
        updatedStages.reduce((sum, stageId) => {
          const stageObj = allStages.find((s) => s.id === stageId)
          return sum + (stageObj ? safeNumber(stageObj.total) : 0)
        }, 0) + total

      onUpdateModuleWork(moduleWork.id, {
        ...moduleWork,
        stages: updatedStages,
        total: updatedTotal,
      })

      toast({
        title: "Custom stage created",
        description: `${stage.name} has been added to ${moduleWork.name}`,
      })
    } else {
      toast({
        title: "Custom stage created",
        description: `${stage.name} has been created successfully`,
      })
    }

    setShowCustomBuilder(false)
  }

  const handleCreateSprayCabinetsStage = (stageData) => {
    // Calculate total from items
    const total = calculateStageTotal(stageData)

    const stage = {
      ...stageData,
      total,
      category: "Kitchen",
    }

    const stageId = onAddStage(stage)

    // Add stage to active module work if one is selected
    if (moduleWork && stageId) {
      const updatedStages = [...(moduleWork.stages || []), stageId]
      const updatedTotal =
        updatedStages.reduce((sum, stageId) => {
          const stageObj = allStages.find((s) => s.id === stageId)
          return sum + (stageObj ? safeNumber(stageObj.total) : 0)
        }, 0) + total

      onUpdateModuleWork(moduleWork.id, {
        ...moduleWork,
        stages: updatedStages,
        total: updatedTotal,
      })

      toast({
        title: "Spray Cabinets stage created",
        description: `${stage.name} has been added to ${moduleWork.name}`,
      })
    } else {
      toast({
        title: "Spray Cabinets stage created",
        description: `${stage.name} has been created successfully`,
      })
    }

    setShowSprayCabinetsBuilder(false)
  }

  return (
    <div className="w-full h-full flex flex-col bg-background">
      <div className="p-3 border-b bg-muted/20 flex-shrink-0">
        <h2 className="text-sm font-semibold mb-3">Stage Builders</h2>
        <div className="grid grid-cols-1 gap-2">
          <Button size="sm" className="h-8 text-xs justify-start" onClick={() => setShowKitchenBuilder(true)}>
            <ChefHat className="h-3 w-3 mr-2" />
            Kitchen Stage
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="h-8 text-xs justify-start"
            onClick={() => setShowBathroomBuilder(true)}
          >
            <Bath className="h-3 w-3 mr-2" />
            Bathroom Stage
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="h-8 text-xs justify-start"
            onClick={() => setShowSprayCabinetsBuilder(true)}
          >
            <Paintbrush className="h-3 w-3 mr-2" />
            Spray Cabinets Stage
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="h-8 text-xs justify-start"
            onClick={() => setShowCustomBuilder(true)}
          >
            <Hammer className="h-3 w-3 mr-2" />
            Custom Stage
          </Button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto min-h-0">
        <StagesList
          stages={allStages}
          onAddStage={onAddStage}
          onUpdateStage={onUpdateStage}
          onRemoveStage={onRemoveStage}
          onSaveStage={onSaveStage}
          settings={settings}
        />
      </div>

      {/* Stage Builder Dialogs */}
      <Dialog open={showKitchenBuilder} onOpenChange={setShowKitchenBuilder}>
        <DialogContent className="max-w-7xl max-h-[95vh] overflow-y-auto p-0">
          <KitchenStageBuilder onCreateStage={handleCreateKitchenStage} onClose={() => setShowKitchenBuilder(false)} />
        </DialogContent>
      </Dialog>

      <Dialog open={showBathroomBuilder} onOpenChange={setShowBathroomBuilder}>
        <DialogContent className="max-w-7xl max-h-[95vh] overflow-y-auto p-0">
          <BathroomStageBuilder
            onCreateStage={handleCreateBathroomStage}
            onClose={() => setShowBathroomBuilder(false)}
          />
        </DialogContent>
      </Dialog>

      <Dialog open={showCustomBuilder} onOpenChange={setShowCustomBuilder}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <CustomStageBuilder
            onCreateStage={handleCreateCustomStage}
            onClose={() => setShowCustomBuilder(false)}
            settings={settings}
          />
        </DialogContent>
      </Dialog>

      <Dialog open={showSprayCabinetsBuilder} onOpenChange={setShowSprayCabinetsBuilder}>
        <DialogContent className="max-w-7xl max-h-[95vh] overflow-y-auto p-0">
          <SprayCabinetsStageBuilder
            onCreateStage={handleCreateSprayCabinetsStage}
            onClose={() => setShowSprayCabinetsBuilder(false)}
          />
        </DialogContent>
      </Dialog>
    </div>
  )
}
