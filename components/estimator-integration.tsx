"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { convertJobEstimatorToEstimatorTool, convertEstimatorToolToJobEstimator } from "@/lib/convert-estimator"
import type { Estimate } from "@/lib/types"

interface EstimatorIntegrationProps {
  onImportJobEstimate: (estimate: Estimate) => void
  currentEstimate: Estimate
}

export default function EstimatorIntegration({ onImportJobEstimate, currentEstimate }: EstimatorIntegrationProps) {
  const [showImportDialog, setShowImportDialog] = useState(false)

  const handleImportFromJobEstimator = () => {
    // Get job estimator data from localStorage
    const jobEstimatorData = localStorage.getItem("jobEstimatorData")

    if (jobEstimatorData) {
      try {
        const sections = JSON.parse(jobEstimatorData)
        const convertedEstimate = convertJobEstimatorToEstimatorTool(sections)

        // Ensure taxSettings and profitSettings are present
        const completeEstimate = {
          ...convertedEstimate,
          taxSettings: convertedEstimate.taxSettings || { enabled: false, rate: 20 },
          profitSettings: convertedEstimate.profitSettings || { enabled: false, rate: 10, visible: true },
        }

        onImportJobEstimate(completeEstimate)
        setShowImportDialog(false)
      } catch (error) {
        console.error("Error importing job estimator data:", error)
      }
    }
  }

  const handleExportToJobEstimator = () => {
    // Ensure the currentEstimate has the required properties
    const estimateToExport = {
      ...currentEstimate,
      taxSettings: currentEstimate.taxSettings || { enabled: false, rate: 20 },
      profitSettings: currentEstimate.profitSettings || { enabled: false, rate: 10, visible: true },
    }

    const sections = convertEstimatorToolToJobEstimator(estimateToExport)
    localStorage.setItem("jobEstimatorData", JSON.stringify(sections))
    alert("Estimate exported to Job Estimator format successfully!")
  }

  return (
    <div className="flex gap-2">
      <Dialog open={showImportDialog} onOpenChange={setShowImportDialog}>
        <DialogTrigger asChild>
          <Button variant="outline" size="sm">
            Import from Classic
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Import from Classic Estimator</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <p className="mb-4">
              This will import data from the Classic Estimator format. Any unsaved changes in your current estimate will
              be lost.
            </p>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setShowImportDialog(false)}>
                Cancel
              </Button>
              <Button onClick={handleImportFromJobEstimator}>Import</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Button variant="outline" size="sm" onClick={handleExportToJobEstimator}>
        Export to Classic
      </Button>
    </div>
  )
}
