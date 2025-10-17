"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  PlusCircle,
  Save,
  FolderOpen,
  Trash2,
  Plus,
  Edit,
  Check,
  X,
  Settings,
  FileText,
  FileSpreadsheet,
} from "lucide-react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import ItemsTable from "./items-table"
import { EstimateSettings } from "./estimate-settings"
import { CustomerForm } from "./customer-form"
import { ProjectForm } from "./project-form"
import { QuoteGenerator } from "./quote-generator"
import { InvoiceGenerator } from "./invoice-generator"
import type {
  Stage,
  Item,
  Estimate,
  TaxSettings,
  ProfitSettings,
  Customer,
  Project,
  QuoteConfig,
  InvoiceConfig,
} from "@/lib/types"
import {
  calculateStageTotal,
  calculateEstimateSubtotal,
  calculateTax,
  calculateProfit,
  calculateEstimateTotal,
} from "@/lib/utils"
import EstimatorIntegration from "./estimator-integration"

export default function EstimatorTool() {
  const [estimates, setEstimates] = useState<Estimate[]>([])
  const [currentEstimate, setCurrentEstimate] = useState<Estimate>({
    id: "1",
    name: "New Estimate",
    stages: [],
    createdAt: new Date().toISOString(),
    taxSettings: { enabled: false, rate: 20 },
    profitSettings: { enabled: false, rate: 10, visible: true },
  })
  const [activeStage, setActiveStage] = useState<string | null>(null)
  const [isEditingName, setIsEditingName] = useState(false)
  const [estimateName, setEstimateName] = useState(currentEstimate.name)
  const [newStageName, setNewStageName] = useState("")
  const [saveDialogOpen, setSaveDialogOpen] = useState(false)
  const [loadDialogOpen, setLoadDialogOpen] = useState(false)
  const [settingsDialogOpen, setSettingsDialogOpen] = useState(false)

  const [customers, setCustomers] = useState<Customer[]>([])
  const [projects, setProjects] = useState<Project[]>([])
  const [activeTab, setActiveTab] = useState("estimates")
  const [customerDialogOpen, setCustomerDialogOpen] = useState(false)
  const [projectDialogOpen, setProjectDialogOpen] = useState(false)
  const [quoteDialogOpen, setQuoteDialogOpen] = useState(false)
  const [invoiceDialogOpen, setInvoiceDialogOpen] = useState(false)

  // Load estimates from localStorage on component mount
  useEffect(() => {
    const savedEstimates = localStorage.getItem("estimates")
    if (savedEstimates) {
      setEstimates(JSON.parse(savedEstimates))
    }
  }, [])

  // Save estimates to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem("estimates", JSON.stringify(estimates))
  }, [estimates])

  const addStage = () => {
    if (!newStageName.trim()) return

    const newStage: Stage = {
      id: Date.now().toString(),
      name: newStageName,
      items: [],
    }

    setCurrentEstimate((prev) => ({
      ...prev,
      stages: [...prev.stages, newStage],
    }))

    setActiveStage(newStage.id)
    setNewStageName("")
  }

  const deleteStage = (stageId: string) => {
    setCurrentEstimate((prev) => ({
      ...prev,
      stages: prev.stages.filter((stage) => stage.id !== stageId),
    }))

    if (activeStage === stageId) {
      setActiveStage(
        currentEstimate.stages.length > 1
          ? currentEstimate.stages[0].id !== stageId
            ? currentEstimate.stages[0].id
            : currentEstimate.stages[1].id
          : null,
      )
    }
  }

  const addItem = (stageId: string, item: Item) => {
    setCurrentEstimate((prev) => ({
      ...prev,
      stages: prev.stages.map((stage) =>
        stage.id === stageId ? { ...stage, items: [...stage.items, { ...item, id: Date.now().toString() }] } : stage,
      ),
    }))
  }

  const updateItem = (stageId: string, itemId: string, updatedItem: Partial<Item>) => {
    setCurrentEstimate((prev) => ({
      ...prev,
      stages: prev.stages.map((stage) =>
        stage.id === stageId
          ? {
              ...stage,
              items: stage.items.map((item) => (item.id === itemId ? { ...item, ...updatedItem } : item)),
            }
          : stage,
      ),
    }))
  }

  const deleteItem = (stageId: string, itemId: string) => {
    setCurrentEstimate((prev) => ({
      ...prev,
      stages: prev.stages.map((stage) =>
        stage.id === stageId ? { ...stage, items: stage.items.filter((item) => item.id !== itemId) } : stage,
      ),
    }))
  }

  const saveEstimate = () => {
    const estimateToSave = {
      ...currentEstimate,
      name: estimateName,
      updatedAt: new Date().toISOString(),
    }

    setEstimates((prev) => {
      const existingIndex = prev.findIndex((e) => e.id === estimateToSave.id)
      if (existingIndex >= 0) {
        const updated = [...prev]
        updated[existingIndex] = estimateToSave
        return updated
      } else {
        return [...prev, estimateToSave]
      }
    })

    setCurrentEstimate(estimateToSave)
    setSaveDialogOpen(false)
  }

  const loadEstimate = (estimate: Estimate) => {
    // Ensure taxSettings and profitSettings exist
    const completeEstimate = {
      ...estimate,
      taxSettings: estimate.taxSettings || { enabled: false, rate: 20 },
      profitSettings: estimate.profitSettings || { enabled: false, rate: 10, visible: true },
    }

    setCurrentEstimate(completeEstimate)
    setEstimateName(completeEstimate.name)
    setActiveStage(completeEstimate.stages.length > 0 ? completeEstimate.stages[0].id : null)
    setLoadDialogOpen(false)
  }

  const createNewEstimate = () => {
    const newEstimate: Estimate = {
      id: Date.now().toString(),
      name: "New Estimate",
      stages: [],
      createdAt: new Date().toISOString(),
      taxSettings: { enabled: false, rate: 20 },
      profitSettings: { enabled: false, rate: 10, visible: true },
    }
    setCurrentEstimate(newEstimate)
    setEstimateName(newEstimate.name)
    setActiveStage(null)
  }

  const updateTaxSettings = (settings: TaxSettings) => {
    setCurrentEstimate((prev) => ({ ...prev, taxSettings: settings }))
  }

  const updateProfitSettings = (settings: ProfitSettings) => {
    setCurrentEstimate((prev) => ({ ...prev, profitSettings: settings }))
  }

  const saveCustomer = (customer: Customer) => {
    if (customer.id) {
      setCustomers(customers.map((c) => (c.id === customer.id ? customer : c)))
    } else {
      const newCustomer = { ...customer, id: Date.now().toString() }
      setCustomers([...customers, newCustomer])
    }
    setCustomerDialogOpen(false)
  }

  const saveProject = (project: Project) => {
    if (project.id) {
      setProjects(projects.map((p) => (p.id === project.id ? project : p)))
    } else {
      const newProject = { ...project, id: Date.now().toString() }
      setProjects([...projects, newProject])
    }
    setProjectDialogOpen(false)
  }

  const generateQuote = (config: QuoteConfig) => {
    // Here you would generate and save the quote, possibly opening a new window with the formatted quote
    console.log("Generating quote with config:", config)
    setQuoteDialogOpen(false)
  }

  const generateInvoice = (config: InvoiceConfig) => {
    // Here you would generate and save the invoice, possibly opening a new window with the formatted invoice
    console.log("Generating invoice with config:", config)
    setInvoiceDialogOpen(false)
  }

  return (
    <div className="space-y-6">
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="estimates">Estimates</TabsTrigger>
          <TabsTrigger value="customers">Customers</TabsTrigger>
          <TabsTrigger value="projects">Projects</TabsTrigger>
        </TabsList>

        <TabsContent value="estimates">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div className="flex items-center gap-2">
              {isEditingName ? (
                <div className="flex items-center gap-2">
                  <Input
                    value={estimateName}
                    onChange={(e) => setEstimateName(e.target.value)}
                    className="text-xl font-semibold w-64"
                  />
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => {
                      setCurrentEstimate((prev) => ({ ...prev, name: estimateName }))
                      setIsEditingName(false)
                    }}
                  >
                    <Check className="h-4 w-4" />
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => {
                      setEstimateName(currentEstimate.name)
                      setIsEditingName(false)
                    }}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ) : (
                <>
                  <h2 className="text-xl font-semibold">{currentEstimate.name}</h2>
                  <Button size="icon" variant="ghost" onClick={() => setIsEditingName(true)}>
                    <Edit className="h-4 w-4" />
                  </Button>
                </>
              )}
            </div>
            <div className="flex items-center gap-2">
              <Dialog open={saveDialogOpen} onOpenChange={setSaveDialogOpen}>
                <DialogTrigger asChild>
                  <Button variant="outline" className="flex items-center gap-2">
                    <Save className="h-4 w-4" />
                    Save
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Save Estimate</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div className="space-y-2">
                      <Label htmlFor="estimate-name">Estimate Name</Label>
                      <Input
                        id="estimate-name"
                        value={estimateName}
                        onChange={(e) => setEstimateName(e.target.value)}
                      />
                    </div>
                    <Button onClick={saveEstimate} className="w-full">
                      Save Estimate
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>

              <Dialog open={loadDialogOpen} onOpenChange={setLoadDialogOpen}>
                <DialogTrigger asChild>
                  <Button variant="outline" className="flex items-center gap-2">
                    <FolderOpen className="h-4 w-4" />
                    Load
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>Load Estimate</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4 py-4 max-h-[60vh] overflow-y-auto">
                    {estimates.length === 0 ? (
                      <p className="text-center text-muted-foreground">No saved estimates found</p>
                    ) : (
                      <div className="grid gap-4">
                        {estimates.map((estimate) => (
                          <Card
                            key={estimate.id}
                            className="cursor-pointer hover:bg-accent/50"
                            onClick={() => loadEstimate(estimate)}
                          >
                            <CardContent className="p-4">
                              <div className="flex justify-between items-center">
                                <div>
                                  <h3 className="font-medium">{estimate.name}</h3>
                                  <p className="text-sm text-muted-foreground">
                                    {new Date(estimate.createdAt).toLocaleDateString()}
                                    {estimate.updatedAt &&
                                      ` (Updated: ${new Date(estimate.updatedAt).toLocaleDateString()})`}
                                  </p>
                                  <p className="text-sm">
                                    {estimate.stages.length} stages,
                                    {estimate.stages.reduce((acc, stage) => acc + stage.items.length, 0)} items
                                  </p>
                                </div>
                                <p className="font-semibold">£{calculateEstimateTotal(estimate).toFixed(2)}</p>
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    )}
                    <Button onClick={createNewEstimate} variant="outline" className="w-full">
                      Create New Estimate
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>

              <Dialog open={settingsDialogOpen} onOpenChange={setSettingsDialogOpen}>
                <DialogTrigger asChild>
                  <Button variant="outline" className="flex items-center gap-2">
                    <Settings className="h-4 w-4" />
                    Settings
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Estimate Settings</DialogTitle>
                  </DialogHeader>
                  <EstimateSettings
                    taxSettings={currentEstimate.taxSettings}
                    profitSettings={currentEstimate.profitSettings}
                    onTaxSettingsChange={updateTaxSettings}
                    onProfitSettingsChange={updateProfitSettings}
                  />
                </DialogContent>
              </Dialog>

              <EstimatorIntegration
                onImportJobEstimate={(estimate) => {
                  setCurrentEstimate(estimate)
                  setEstimateName(estimate.name)
                  setActiveStage(estimate.stages.length > 0 ? estimate.stages[0].id : null)
                }}
                currentEstimate={currentEstimate}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="md:col-span-1 space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Stages</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center gap-2">
                    <Input
                      placeholder="New stage name"
                      value={newStageName}
                      onChange={(e) => setNewStageName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") addStage()
                      }}
                    />
                    <Button size="icon" onClick={addStage}>
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>

                  <div className="space-y-2">
                    {currentEstimate.stages.length === 0 ? (
                      <p className="text-sm text-muted-foreground">No stages added yet</p>
                    ) : (
                      currentEstimate.stages.map((stage) => (
                        <div
                          key={stage.id}
                          className={`flex items-center justify-between p-2 rounded-md cursor-pointer ${
                            activeStage === stage.id ? "bg-primary text-primary-foreground" : "hover:bg-accent"
                          }`}
                          onClick={() => setActiveStage(stage.id)}
                        >
                          <div>
                            <p className="font-medium">{stage.name}</p>
                            <p className="text-xs opacity-80">{stage.items.length} items</p>
                          </div>
                          <div className="flex items-center">
                            <p className="text-sm font-semibold mr-2">£{calculateStageTotal(stage).toFixed(2)}</p>
                            <Button
                              size="icon"
                              variant="ghost"
                              className={activeStage === stage.id ? "hover:bg-primary/90" : ""}
                              onClick={(e) => {
                                e.stopPropagation()
                                deleteStage(stage.id)
                              }}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Summary</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {currentEstimate.stages.map((stage) => (
                      <div key={stage.id} className="flex justify-between">
                        <span>{stage.name}</span>
                        <span className="font-medium">£{calculateStageTotal(stage).toFixed(2)}</span>
                      </div>
                    ))}
                    <div className="border-t pt-2 mt-2">
                      <div className="flex justify-between font-semibold">
                        <span>Subtotal</span>
                        <span>£{calculateEstimateSubtotal(currentEstimate).toFixed(2)}</span>
                      </div>
                      {currentEstimate.taxSettings.enabled && (
                        <div className="flex justify-between">
                          <span>Tax ({currentEstimate.taxSettings.rate}%)</span>
                          <span>
                            £
                            {calculateTax(
                              calculateEstimateSubtotal(currentEstimate),
                              currentEstimate.taxSettings,
                            ).toFixed(2)}
                          </span>
                        </div>
                      )}
                      {currentEstimate.profitSettings.enabled && currentEstimate.profitSettings.visible && (
                        <div className="flex justify-between">
                          <span>Profit ({currentEstimate.profitSettings.rate}%)</span>
                          <span>
                            £
                            {calculateProfit(
                              calculateEstimateSubtotal(currentEstimate),
                              currentEstimate.profitSettings,
                            ).toFixed(2)}
                          </span>
                        </div>
                      )}
                      <div className="flex justify-between font-bold pt-2 border-t mt-2">
                        <span>Total</span>
                        <span>£{calculateEstimateTotal(currentEstimate).toFixed(2)}</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="md:col-span-3">
              {activeStage ? (
                <ItemsTable
                  stage={currentEstimate.stages.find((s) => s.id === activeStage)!}
                  onAddItem={(item) => addItem(activeStage, item)}
                  onUpdateItem={(itemId, item) => updateItem(activeStage, itemId, item)}
                  onDeleteItem={(itemId) => deleteItem(activeStage, itemId)}
                />
              ) : (
                <Card>
                  <CardContent className="p-8 text-center">
                    <p className="text-muted-foreground mb-4">
                      {currentEstimate.stages.length === 0
                        ? "Add a stage to get started"
                        : "Select a stage to view and edit items"}
                    </p>
                    {currentEstimate.stages.length === 0 && (
                      <Button onClick={() => setNewStageName("Plastering")}>
                        <PlusCircle className="mr-2 h-4 w-4" />
                        Add First Stage
                      </Button>
                    )}
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="customers">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-bold">Customers</h2>
            <Button onClick={() => setCustomerDialogOpen(true)}>
              <Plus className="mr-2 h-4 w-4" /> Add Customer
            </Button>
          </div>
          <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
            {customers.map((customer) => (
              <Card key={customer.id}>
                <CardHeader>
                  <CardTitle>{customer.name}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p>{customer.email}</p>
                  <p>{customer.phone}</p>
                  <p>{customer.address}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="projects">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-bold">Projects</h2>
            <Button onClick={() => setProjectDialogOpen(true)}>
              <Plus className="mr-2 h-4 w-4" /> Add Project
            </Button>
          </div>
          <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
            {projects.map((project) => (
              <Card key={project.id}>
                <CardHeader>
                  <CardTitle>{project.name}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p>Status: {project.status}</p>
                  <p>Customer: {customers.find((c) => c.id === project.customerId)?.name}</p>
                  <p>Estimate: {estimates.find((e) => e.id === project.estimateId)?.name}</p>
                  <div className="mt-4 space-x-2">
                    <Button onClick={() => setQuoteDialogOpen(true)} variant="outline" size="sm">
                      <FileText className="mr-2 h-4 w-4" /> Generate Quote
                    </Button>
                    <Button onClick={() => setInvoiceDialogOpen(true)} variant="outline" size="sm">
                      <FileSpreadsheet className="mr-2 h-4 w-4" /> Generate Invoice
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>

      {/* Customer Dialog */}
      <Dialog open={customerDialogOpen} onOpenChange={setCustomerDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Customer</DialogTitle>
          </DialogHeader>
          <CustomerForm onSave={saveCustomer} />
        </DialogContent>
      </Dialog>

      {/* Project Dialog */}
      <Dialog open={projectDialogOpen} onOpenChange={setProjectDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Project</DialogTitle>
          </DialogHeader>
          <ProjectForm onSave={saveProject} customers={customers} estimates={estimates} />
        </DialogContent>
      </Dialog>

      {/* Quote Dialog */}
      <Dialog open={quoteDialogOpen} onOpenChange={setQuoteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Generate Quote</DialogTitle>
          </DialogHeader>
          {currentEstimate && (
            <QuoteGenerator
              estimate={currentEstimate}
              customer={customers.find((c) => c.id === currentEstimate.customerId) || customers[0]}
              onGenerate={generateQuote}
            />
          )}
        </DialogContent>
      </Dialog>

      {/* Invoice Dialog */}
      <Dialog open={invoiceDialogOpen} onOpenChange={setInvoiceDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Generate Invoice</DialogTitle>
          </DialogHeader>
          {currentEstimate && (
            <InvoiceGenerator
              estimate={currentEstimate}
              customer={customers.find((c) => c.id === currentEstimate.customerId) || customers[0]}
              onGenerate={generateInvoice}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
