"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Download, Upload, FileJson, FileSpreadsheetIcon as FileCsv, AlertTriangle, CheckCircle2 } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

export function ImportExport({ data, onImport }) {
  const [activeTab, setActiveTab] = useState("export")
  const [importData, setImportData] = useState("")
  const [importError, setImportError] = useState("")
  const [importSuccess, setImportSuccess] = useState("")
  const { toast } = useToast()

  const handleExport = () => {
    const exportData = JSON.stringify(data, null, 2)

    // Create a blob and download it
    const blob = new Blob([exportData], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `construction-estimator-export-${new Date().toISOString().split("T")[0]}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)

    toast({
      title: "Data exported",
      description: "Your data has been exported successfully.",
    })
  }

  const handleImport = () => {
    setImportError("")
    setImportSuccess("")

    try {
      const importedData = JSON.parse(importData)

      // Validate the imported data
      if (!importedData.stages || !importedData.moduleWorks) {
        throw new Error("Invalid data format. The imported data must include stages and moduleWorks.")
      }

      onImport(importedData)
      setImportSuccess("Data imported successfully!")
      setImportData("")
    } catch (error) {
      setImportError(`Import failed: ${error.message}`)
    }
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold">Import / Export</h1>
          <p className="text-gray-500">Import or export your estimator data</p>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="mb-4">
          <TabsTrigger value="export">Export</TabsTrigger>
          <TabsTrigger value="import">Import</TabsTrigger>
        </TabsList>

        <TabsContent value="export">
          <Card>
            <CardHeader>
              <CardTitle>Export Data</CardTitle>
              <CardDescription>Export your estimator data to a file</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <p>
                Export all your data including projects, customers, module works, stages, and settings. The exported
                file can be used as a backup or to transfer your data to another device.
              </p>

              <div className="flex flex-col md:flex-row gap-4">
                <Button onClick={handleExport} className="flex items-center gap-2">
                  <Download size={16} />
                  Export as JSON
                </Button>
                <Button variant="outline" className="flex items-center gap-2">
                  <FileCsv size={16} />
                  Export as CSV
                </Button>
              </div>

              <Alert>
                <AlertTriangle className="h-4 w-4" />
                <AlertTitle>Important</AlertTitle>
                <AlertDescription>
                  Keep your exported data secure as it may contain sensitive information about your projects and
                  customers.
                </AlertDescription>
              </Alert>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="import">
          <Card>
            <CardHeader>
              <CardTitle>Import Data</CardTitle>
              <CardDescription>Import data from a previously exported file</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <p>Paste the exported JSON data below to import your data. This will replace your current data.</p>

              <Textarea
                value={importData}
                onChange={(e) => setImportData(e.target.value)}
                placeholder="Paste your JSON data here..."
                rows={10}
              />

              {importError && (
                <Alert variant="destructive">
                  <AlertTriangle className="h-4 w-4" />
                  <AlertTitle>Error</AlertTitle>
                  <AlertDescription>{importError}</AlertDescription>
                </Alert>
              )}

              {importSuccess && (
                <Alert variant="success">
                  <CheckCircle2 className="h-4 w-4" />
                  <AlertTitle>Success</AlertTitle>
                  <AlertDescription>{importSuccess}</AlertDescription>
                </Alert>
              )}

              <div className="flex flex-col md:flex-row gap-4">
                <Button onClick={handleImport} className="flex items-center gap-2">
                  <Upload size={16} />
                  Import Data
                </Button>
                <Button variant="outline" className="flex items-center gap-2">
                  <FileJson size={16} />
                  Select JSON File
                </Button>
              </div>

              <Alert>
                <AlertTriangle className="h-4 w-4" />
                <AlertTitle>Warning</AlertTitle>
                <AlertDescription>
                  Importing data will replace your current data. Make sure to export your current data first if you want
                  to keep it.
                </AlertDescription>
              </Alert>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
