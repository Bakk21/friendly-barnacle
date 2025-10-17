"use client"

import { useState, useEffect } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ModuleWorkPanel } from "./estimator/module-work-panel"
import { LeftPanel } from "./estimator/left-panel"
import { RightPanel } from "./estimator/right-panel"
import { Dashboard } from "./estimator/dashboard"
import { SettingsPanel } from "./estimator/settings-panel"
import { ImportExport } from "./estimator/import-export"
import { PriceLists } from "./estimator/price-lists"
import { ProjectsPanel } from "./estimator/projects-panel"
import { CustomersPanel } from "./estimator/customers-panel"
import { calculateTotalPrice } from "./estimator/utils"
import { useToast } from "@/hooks/use-toast"
import { Home, Users, Briefcase, Package, Settings, FileText, Download } from "lucide-react"
import { QuoteInvoiceTracking } from "./estimator/quote-invoice-tracking"
import { AppLayout } from "./layout/app-layout"
import { SummaryPanel } from "./estimator/summary-panel"
import { Button } from "@/components/ui/button"

// Define default settings to ensure consistency
const defaultSettings = {
  taxEnabled: true,
  taxRate: 20,
  profitEnabled: true,
  profitRate: 10,
  profitVisible: false,
  darkMode: false,
  currency: "£",
  quoteTemplate: "standard",
  invoiceTemplate: "standard",
  companyDetails: {
    name: "Your Company",
    address: "123 Business St",
    phone: "01234 567890",
    email: "contact@yourcompany.com",
    website: "www.yourcompany.com",
    logo: null,
  },
}

// Update the JobEstimator component
export default function JobEstimator() {
  // Main state
  const [activeTab, setActiveTab] = useState("dashboard")
  const [stages, setStages] = useState([])
  const [moduleWorks, setModuleWorks] = useState([])
  const [customers, setCustomers] = useState([])
  const [projects, setProjects] = useState([])
  const [templates, setTemplates] = useState([])
  // Fix: Use useState for priceLists
  const [priceLists, setPriceLists] = useState({
    labour: [],
    material: [],
    plant: [],
    preparation: [],
  })

  // Active selections
  const [activeModuleWork, setActiveModuleWork] = useState(null)
  const [activeProject, setActiveProject] = useState(null)

  // Add these new states to the JobEstimator component
  const [quotes, setQuotes] = useState([])
  const [invoices, setInvoices] = useState([])

  // Settings
  const [settings, setSettings] = useState(defaultSettings)

  // Toast notifications
  const { toast } = useToast()

  // Add a new state for saved module works
  const [savedModuleWorks, setSavedModuleWorks] = useState([])

  // Add a new state for saved stages
  const [savedStages, setSavedStages] = useState([])

  // Add a handler for loading saved module works
  const handleLoadSavedModule = (moduleWork) => {
    setActiveModuleWork(moduleWork)

    toast({
      title: "Module loaded",
      description: `Module work "${moduleWork.name}" has been loaded.`,
    })
  }

  // Add a handler for loading saved stages
  const handleLoadSavedStage = (stage) => {
    // Find the active module work
    if (!activeModuleWork) {
      toast({
        title: "Error",
        description: "Please select a module work first",
        variant: "destructive",
      })
      return
    }

    // Add the stage to the active module work if it doesn't already exist
    if (!activeModuleWork.stages.includes(stage.id)) {
      const updatedStages = [...activeModuleWork.stages, stage.id]
      const updatedTotal = updatedStages.reduce((sum, stageId) => {
        const stageObj = stages.find((s) => s.id === stageId)
        return sum + (stageObj ? stageObj.total : 0)
      }, 0)

      handleUpdateModuleWork(activeModuleWork.id, {
        ...activeModuleWork,
        stages: updatedStages,
        total: updatedTotal,
      })

      toast({
        title: "Stage added",
        description: `Stage "${stage.name}" has been added to the module.`,
      })
    } else {
      toast({
        title: "Info",
        description: "This stage is already in the module.",
      })
    }
  }

  // Add a handler for saving module works
  const handleSaveModuleWork = (moduleWork) => {
    if (!moduleWork) return

    // Check if already saved
    const existingIndex = savedModuleWorks.findIndex((m) => m.id === moduleWork.id)

    if (existingIndex >= 0) {
      // Update existing
      const updatedSavedModuleWorks = [...savedModuleWorks]
      updatedSavedModuleWorks[existingIndex] = moduleWork
      setSavedModuleWorks(updatedSavedModuleWorks)
    } else {
      // Add new
      setSavedModuleWorks([...savedModuleWorks, moduleWork])
    }

    toast({
      title: "Module saved",
      description: `Module work "${moduleWork.name}" has been saved.`,
    })
  }

  // Add a handler for saving stages
  const handleSaveStage = (stage) => {
    if (!stage) return

    // Check if already saved
    const existingIndex = savedStages.findIndex((s) => s.id === stage.id)

    if (existingIndex >= 0) {
      // Update existing
      const updatedSavedStages = [...savedStages]
      updatedSavedStages[existingIndex] = stage
      setSavedStages(updatedSavedStages)
    } else {
      // Add new
      setSavedStages([...savedStages, stage])
    }

    toast({
      title: "Stage saved",
      description: `Stage "${stage.name}" has been saved.`,
    })
  }

  // Load data from localStorage on component mount
  useEffect(() => {
    const loadData = () => {
      const savedStages = localStorage.getItem("estimator_stages")
      const savedModuleWorks = localStorage.getItem("estimator_moduleWorks")
      const savedCustomers = localStorage.getItem("estimator_customers")
      const savedProjects = localStorage.getItem("estimator_projects")
      const savedPriceLists = localStorage.getItem("estimator_priceLists")
      const savedSettings = localStorage.getItem("estimator_settings")
      const savedTemplates = localStorage.getItem("estimator_templates")
      const savedModuleWorksLibrary = localStorage.getItem("estimator_savedModuleWorks")
      const savedStagesLibrary = localStorage.getItem("estimator_savedStages")
      const savedQuotes = localStorage.getItem("estimator_quotes")
      const savedInvoices = localStorage.getItem("estimator_invoices")

      if (savedStages) setStages(JSON.parse(savedStages))
      if (savedModuleWorks) setModuleWorks(JSON.parse(savedModuleWorks))
      if (savedCustomers) setCustomers(JSON.parse(savedCustomers))
      if (savedProjects) setProjects(JSON.parse(savedProjects))
      if (savedPriceLists) setPriceLists(JSON.parse(savedPriceLists))
      if (savedSettings) {
        // Merge with default settings to ensure all properties exist
        const loadedSettings = JSON.parse(savedSettings)
        setSettings({ ...defaultSettings, ...loadedSettings })
      }
      if (savedTemplates) setTemplates(JSON.parse(savedTemplates))
      if (savedModuleWorksLibrary) setSavedModuleWorks(JSON.parse(savedModuleWorksLibrary))
      if (savedStagesLibrary) setSavedStages(JSON.parse(savedStagesLibrary))
      if (savedQuotes) setQuotes(JSON.parse(savedQuotes))
      if (savedInvoices) setInvoices(JSON.parse(savedInvoices))
    }

    loadData()

    // Initialize with sample data if nothing exists
    if (!localStorage.getItem("estimator_stages")) {
      initializeSampleData()
    }
  }, [])

  // Save all data to localStorage
  const saveAllData = () => {
    localStorage.setItem("estimator_stages", JSON.stringify(stages))
    localStorage.setItem("estimator_moduleWorks", JSON.stringify(moduleWorks))
    localStorage.setItem("estimator_customers", JSON.stringify(customers))
    localStorage.setItem("estimator_projects", JSON.stringify(projects))
    localStorage.setItem("estimator_priceLists", JSON.stringify(priceLists))
    localStorage.setItem("estimator_settings", JSON.stringify(settings))
    localStorage.setItem("estimator_templates", JSON.stringify(templates))
    localStorage.setItem("estimator_savedModuleWorks", JSON.stringify(savedModuleWorks))
    localStorage.setItem("estimator_savedStages", JSON.stringify(savedStages))
    localStorage.setItem("estimator_quotes", JSON.stringify(quotes))
    localStorage.setItem("estimator_invoices", JSON.stringify(invoices))
  }

  // Save data to localStorage whenever it changes
  useEffect(() => {
    saveAllData()
  }, [
    stages,
    moduleWorks,
    customers,
    projects,
    priceLists,
    settings,
    templates,
    savedModuleWorks,
    savedStages,
    quotes,
    invoices,
  ])

  // Initialize with sample data
  const initializeSampleData = () => {
    // Sample stages
    const sampleStages = [
      {
        id: "stage1",
        name: "Plastering",
        category: "Interior",
        unit: "m²",
        quantity: 20,
        items: [
          {
            id: "item1",
            type: "labour",
            name: "Skimming walls",
            tradesperson: "Plasterer",
            quantity: 10,
            unit: "m²",
            price: 9.09,
            total: 90.9,
          },
          {
            id: "item2",
            type: "material",
            name: "Thistle Multi Finish Plaster 25kg",
            quantity: 3,
            unit: "bag",
            price: 10.64,
            total: 31.92,
          },
        ],
        total: 122.82,
      },
      {
        id: "stage2",
        name: "Painting",
        category: "Interior",
        unit: "m²",
        quantity: 34,
        items: [
          {
            id: "item3",
            type: "labour",
            name: "Painting walls",
            tradesperson: "Painter",
            quantity: 34,
            unit: "m²",
            price: 6.5,
            total: 221.0,
          },
          {
            id: "item4",
            type: "material",
            name: "Dulux Trade Matt Emulsion Paint",
            quantity: 1,
            unit: "each",
            price: 45.0,
            total: 45.0,
          },
        ],
        total: 266.0,
      },
      {
        id: "stage3",
        name: "Kitchen",
        category: "Interior",
        unit: "each",
        quantity: 1,
        items: [
          {
            id: "kitchen1",
            type: "material",
            name: "Kitchen Base Units",
            quantity: 10,
            unit: "each",
            price: 180.0,
            total: 1800.0,
          },
          {
            id: "kitchen2",
            type: "material",
            name: "Kitchen Wall Units",
            quantity: 8,
            unit: "each",
            price: 120.0,
            total: 960.0,
          },
          {
            id: "kitchen3",
            type: "material",
            name: "Cabinet Doors",
            quantity: 13,
            unit: "each",
            price: 85.0,
            total: 1105.0,
          },
          {
            id: "kitchen4",
            type: "material",
            name: "Worktop - Laminate",
            quantity: 7,
            unit: "m",
            price: 65.0,
            total: 455.0,
          },
          {
            id: "kitchen5",
            type: "material",
            name: "Kitchen Sink & Tap",
            quantity: 1,
            unit: "each",
            price: 280.0,
            total: 280.0,
          },
          {
            id: "kitchen6",
            type: "material",
            name: "Kitchen Tiles",
            quantity: 15,
            unit: "m²",
            price: 25.0,
            total: 375.0,
          },
          {
            id: "kitchen7",
            type: "material",
            name: "Kitchen Accessories",
            quantity: 27,
            unit: "each",
            price: 15.0,
            total: 405.0,
          },
          {
            id: "kitchen8",
            type: "labour",
            name: "Kitchen Installation",
            tradesperson: "Kitchen Fitter",
            quantity: 5,
            unit: "day",
            price: 250.0,
            total: 1250.0,
          },
          {
            id: "kitchen9",
            type: "labour",
            name: "Plumbing Work",
            tradesperson: "Plumber",
            quantity: 1,
            unit: "day",
            price: 300.0,
            total: 300.0,
          },
          {
            id: "kitchen10",
            type: "labour",
            name: "Electrical Work",
            tradesperson: "Electrician",
            quantity: 1,
            unit: "day",
            price: 280.0,
            total: 280.0,
          },
        ],
        total: 7210.0,
      },
    ]

    // Sample module works
    const sampleModuleWorks = [
      {
        id: "module1",
        name: "Room Renovation",
        stages: ["stage1", "stage2", "stage3"],
        total: 7598.82,
      },
    ]

    // Sample price lists
    const samplePriceLists = {
      labour: [
        { id: "labour1", name: "Skimming walls", tradesperson: "Plasterer", unit: "m²", price: 9.09 },
        { id: "labour2", name: "Painting walls", tradesperson: "Painter", unit: "m²", price: 6.5 },
        { id: "labour3", name: "Kitchen Installation", tradesperson: "Kitchen Fitter", unit: "day", price: 250.0 },
        { id: "labour4", name: "Plumbing Work", tradesperson: "Plumber", unit: "day", price: 300.0 },
        { id: "labour5", name: "Electrical Work", tradesperson: "Electrician", unit: "day", price: 280.0 },
      ],
      material: [
        { id: "material1", name: "Thistle Multi Finish Plaster 25kg", unit: "bag", price: 10.64, quantity: 1 },
        { id: "material2", name: "Dulux Trade Matt Emulsion Paint", unit: "each", price: 45.0, quantity: 1 },
        { id: "material3", name: "Kitchen Base Units", unit: "each", price: 180.0, quantity: 1 },
        { id: "material4", name: "Kitchen Wall Units", unit: "each", price: 120.0, quantity: 1 },
        { id: "material5", name: "Cabinet Doors", unit: "each", price: 85.0, quantity: 1 },
        { id: "material6", name: "Worktop - Laminate", unit: "m", price: 65.0, quantity: 1 },
        { id: "material7", name: "Kitchen Sink & Tap", unit: "each", price: 280.0, quantity: 1 },
        { id: "material8", name: "Kitchen Tiles", unit: "m²", price: 25.0, quantity: 1 },
        { id: "material9", name: "Kitchen Accessories", unit: "each", price: 15.0, quantity: 1 },
      ],
      plant: [
        { id: "plant1", name: "Scaffold Tower", unit: "day", price: 45.0 },
        { id: "plant2", name: "Tile Cutter", unit: "day", price: 35.0 },
      ],
      preparation: [
        { id: "prep1", name: "Wall preparation", unit: "m²", price: 3.5 },
        { id: "prep2", name: "Kitchen demolition", unit: "day", price: 200.0 },
      ],
    }

    // Sample customers
    const sampleCustomers = [
      {
        id: "customer1",
        name: "John Smith",
        email: "john@example.com",
        phone: "07700 900123",
        address: "123 Main St, London",
      },
    ]

    // Sample projects
    const sampleProjects = [
      {
        id: "project1",
        name: "Smith Residence Renovation",
        customerId: "customer1",
        moduleWorkIds: ["module1"],
        status: "in-progress",
        createdAt: new Date().toISOString(),
      },
    ]

    // Sample templates
    const sampleTemplates = [
      {
        id: "template1",
        name: "Bathroom Renovation",
        stages: ["stage1", "stage2"],
        description: "Standard bathroom renovation including plastering and painting",
      },
    ]

    // Sample saved stages
    const sampleSavedStages = [...sampleStages]

    setStages(sampleStages)
    setModuleWorks(sampleModuleWorks)
    setPriceLists(samplePriceLists)
    setCustomers(sampleCustomers)
    setProjects(sampleProjects)
    setTemplates(sampleTemplates)
    setSavedStages(sampleSavedStages)
    setActiveModuleWork(sampleModuleWorks[0])
  }

  // Handler functions
  const handleAddStage = (stage) => {
    const newStage = {
      ...stage,
      id: `stage${Date.now()}`,
      total: calculateTotalPrice(stage.items),
    }
    setStages([...stages, newStage])
    return newStage.id
  }

  const handleUpdateStage = (stageId, updatedStage) => {
    const updatedStages = stages.map((stage) =>
      stage.id === stageId
        ? { ...stage, ...updatedStage, total: calculateTotalPrice(updatedStage.items || stage.items) }
        : stage,
    )
    setStages(updatedStages)

    // Update module works that contain this stage
    const updatedModuleWorks = moduleWorks.map((moduleWork) => {
      if (moduleWork.stages.includes(stageId)) {
        const moduleStages = stages.filter((stage) => moduleWork.stages.includes(stage.id))
        const total = moduleStages.reduce((sum, stage) => sum + stage.total, 0)
        return { ...moduleWork, total }
      }
      return moduleWork
    })
    setModuleWorks(updatedModuleWorks)
  }

  const handleRemoveStage = (stageId) => {
    setStages(stages.filter((stage) => stage.id !== stageId))

    // Remove stage from any module works
    const updatedModuleWorks = moduleWorks.map((moduleWork) => {
      if (moduleWork.stages.includes(stageId)) {
        const updatedStages = moduleWork.stages.filter((id) => id !== stageId)
        const moduleStages = stages.filter((stage) => updatedStages.includes(stage.id))
        const total = moduleStages.reduce((sum, stage) => sum + stage.total, 0)
        return { ...moduleWork, stages: updatedStages, total }
      }
      return moduleWork
    })
    setModuleWorks(updatedModuleWorks)
  }

  const handleAddModuleWork = (moduleWork) => {
    const newModuleWork = {
      ...moduleWork,
      id: `module${Date.now()}`,
    }
    setModuleWorks([...moduleWorks, newModuleWork])
    setActiveModuleWork(newModuleWork)
  }

  const handleUpdateModuleWork = (moduleWorkId, updatedModuleWork) => {
    const updatedModuleWorks = moduleWorks.map((moduleWork) =>
      moduleWork.id === moduleWorkId ? { ...moduleWork, ...updatedModuleWork } : moduleWork,
    )
    setModuleWorks(updatedModuleWorks)

    if (activeModuleWork && activeModuleWork.id === moduleWorkId) {
      setActiveModuleWork({ ...activeModuleWork, ...updatedModuleWork })
    }
  }

  const handleRemoveModuleWork = (moduleWorkId) => {
    setModuleWorks(moduleWorks.filter((moduleWork) => moduleWork.id !== moduleWorkId))

    if (activeModuleWork && activeModuleWork.id === moduleWorkId) {
      setActiveModuleWork(moduleWorks.length > 1 ? moduleWorks[0] : null)
    }
  }

  const handleSettingsChange = (newSettings) => {
    setSettings(newSettings)
  }

  const handleSaveTemplate = (moduleWorkId, templateName, description) => {
    const moduleWork = moduleWorks.find((m) => m.id === moduleWorkId)
    if (!moduleWork) return

    const newTemplate = {
      id: `template${Date.now()}`,
      name: templateName,
      stages: [...moduleWork.stages],
      description,
    }

    setTemplates([...templates, newTemplate])

    toast({
      title: "Template saved",
      description: `Template "${templateName}" has been saved successfully.`,
    })
  }

  const handleApplyTemplate = (templateId) => {
    const template = templates.find((t) => t.id === templateId)
    if (!template) return

    const newModuleWork = {
      id: `module${Date.now()}`,
      name: template.name,
      stages: [...template.stages],
      total: template.stages.reduce((sum, stageId) => {
        const stage = stages.find((s) => s.id === stageId)
        return sum + (stage ? stage.total : 0)
      }, 0),
    }

    setModuleWorks([...moduleWorks, newModuleWork])
    setActiveModuleWork(newModuleWork)

    toast({
      title: "Template applied",
      description: `Template "${template.name}" has been applied successfully.`,
    })
  }

  // Add a new handler for saving to project
  const handleSaveToProject = (moduleWorkId) => {
    if (!activeProject || !moduleWorkId) {
      toast({
        title: "Error",
        description: "Please select a project first",
        variant: "destructive",
      })
      return
    }

    // Check if module work already exists in the project
    const projectToUpdate = projects.find((p) => p.id === activeProject.id)
    if (!projectToUpdate) return

    // Initialize moduleWorkIds array if it doesn't exist
    const moduleWorkIds = projectToUpdate.moduleWorkIds || []

    // Only add if not already in the project
    if (!moduleWorkIds.includes(moduleWorkId)) {
      const updatedProject = {
        ...projectToUpdate,
        moduleWorkIds: [...moduleWorkIds, moduleWorkId],
      }

      const updatedProjects = projects.map((project) => (project.id === activeProject.id ? updatedProject : project))

      setProjects(updatedProjects)
      setActiveProject(updatedProject)

      toast({
        title: "Success",
        description: `Module work has been saved to project "${projectToUpdate.name}".`,
      })
    } else {
      toast({
        title: "Info",
        description: "This module is already in the project.",
      })
    }
  }

  // Add a function to load a project into the module work
  const handleLoadProject = (projectId) => {
    const project = projects.find((p) => p.id === projectId)
    if (!project) return

    setActiveProject(project)

    // If project has module works, load the first one
    if (project.moduleWorkIds && project.moduleWorkIds.length > 0) {
      const firstModuleId = project.moduleWorkIds[0]
      const moduleWork = moduleWorks.find((m) => m.id === firstModuleId)
      if (moduleWork) {
        setActiveModuleWork(moduleWork)
      }
    }

    // Switch to module work tab
    setActiveTab("moduleWork")

    toast({
      title: "Project loaded",
      description: `Project "${project.name}" has been loaded.`,
    })
  }

  // Add functions for generating quotes and invoices
  const generateQuote = (projectId, config) => {
    const project = projects.find((p) => p.id === projectId)
    if (!project) return

    const customer = customers.find((c) => c.id === project.customerId)
    if (!customer) return

    // Get all module works for this project
    const projectModuleWorks = moduleWorks.filter((m) => project.moduleWorkIds && project.moduleWorkIds.includes(m.id))

    // Calculate totals
    const subtotal = projectModuleWorks.reduce((sum, m) => sum + m.total, 0)
    const taxRate = settings.taxEnabled ? settings.taxRate : 0
    const profitRate = settings.profitEnabled ? settings.profitRate : 0
    const tax = subtotal * (taxRate / 100)
    const profit = subtotal * (profitRate / 100)
    const total = subtotal + tax + profit

    // Create items from module works
    const items = projectModuleWorks.map((m) => ({
      description: m.name,
      quantity: 1,
      unitPrice: m.total,
      total: m.total,
    }))

    // Generate quote number
    const quoteNumber =
      config.useCustomNumber && config.customNumber
        ? config.customNumber
        : `Q-${new Date().getFullYear()}-${quotes.length + 1}`.padStart(8, "0")

    const newQuote = {
      id: `quote_${Date.now()}`,
      number: quoteNumber,
      date: new Date().toISOString(),
      customerId: customer.id,
      projectId: project.id,
      items,
      subtotal,
      taxRate,
      tax,
      profitRate,
      profit,
      showProfit: config.showProfitAsLineItem,
      amount: total,
      notes: config.notes,
      bankDetails: config.bankDetails,
      status: "pending",
      template: settings.quoteTemplate,
    }

    setQuotes([...quotes, newQuote])

    toast({
      title: "Quote generated",
      description: `Quote #${quoteNumber} has been generated successfully.`,
    })

    return newQuote
  }

  const generateInvoice = (projectId, config) => {
    const project = projects.find((p) => p.id === projectId)
    if (!project) return

    const customer = customers.find((c) => c.id === project.customerId)
    if (!customer) return

    // Get all module works for this project
    const projectModuleWorks = moduleWorks.filter((m) => project.moduleWorkIds && project.moduleWorkIds.includes(m.id))

    // Calculate totals
    const subtotal = projectModuleWorks.reduce((sum, m) => sum + m.total, 0)
    const taxRate = settings.taxEnabled ? settings.taxRate : 0
    const profitRate = settings.profitEnabled ? settings.profitRate : 0
    const tax = subtotal * (taxRate / 100)
    const profit = subtotal * (profitRate / 100)
    const total = subtotal + tax + profit

    // Create items from module works
    const items = projectModuleWorks.map((m) => ({
      description: m.name,
      quantity: 1,
      unitPrice: m.total,
      total: m.total,
    }))

    // Generate invoice number
    const invoiceNumber =
      config.useCustomNumber && config.customNumber
        ? config.customNumber
        : `INV-${new Date().getFullYear()}-${invoices.length + 1}`.padStart(8, "0")

    const newInvoice = {
      id: `invoice_${Date.now()}`,
      number: invoiceNumber,
      date: new Date().toISOString(),
      dueDate: config.dueDate,
      customerId: customer.id,
      projectId: project.id,
      items,
      subtotal,
      taxRate,
      tax,
      profitRate,
      profit,
      showProfit: config.showProfitAsLineItem,
      amount: total,
      notes: config.notes,
      bankDetails: config.bankDetails,
      paymentTerms: config.paymentTerms,
      status: "pending",
      template: settings.invoiceTemplate,
    }

    setInvoices([...invoices, newInvoice])

    toast({
      title: "Invoice generated",
      description: `Invoice #${invoiceNumber} has been generated successfully.`,
    })

    return newInvoice
  }

  // Render different content based on active tab
  const renderContent = () => {
    switch (activeTab) {
      case "dashboard":
        return (
          <Dashboard
            projects={projects}
            customers={customers}
            moduleWorks={moduleWorks}
            stages={stages}
            settings={settings}
            templates={templates}
            onApplyTemplate={handleApplyTemplate}
          />
        )
      case "projects":
        return (
          <ProjectsPanel
            projects={projects}
            setProjects={setProjects}
            customers={customers}
            moduleWorks={moduleWorks}
            settings={settings}
            onLoadProject={handleLoadProject}
            onGenerateQuote={generateQuote}
            onGenerateInvoice={generateInvoice}
          />
        )
      case "customers":
        return <CustomersPanel customers={customers} setCustomers={setCustomers} />
      case "moduleWork":
        return (
          <AppLayout
            leftPanel={
              <div className="flex flex-col h-full overflow-hidden">
                <div className="p-3 border-b bg-muted/20 flex-shrink-0">
                  <div className="flex justify-between items-center mb-3">
                    <h2 className="font-semibold text-sm">Project Management</h2>
                    <div className="flex gap-1">
                      {activeProject ? (
                        <>
                          <Button
                            size="sm"
                            className="h-7 text-xs px-2"
                            onClick={() => {
                              setActiveTab("projects")
                            }}
                          >
                            Edit Project
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-7 text-xs px-2"
                            onClick={() => {
                              const projectVersion = {
                                ...activeProject,
                                id: `${activeProject.id}_v${Date.now()}`,
                                name: `${activeProject.name} (${new Date().toLocaleDateString()})`,
                                isVersion: true,
                                parentId: activeProject.id,
                                versionDate: new Date().toISOString(),
                              }
                              setProjects([...projects, projectVersion])
                              toast({
                                title: "Version saved",
                                description: `A new version of "${activeProject.name}" has been saved.`,
                              })
                            }}
                          >
                            Save Version
                          </Button>
                        </>
                      ) : (
                        <>
                          <Button size="sm" className="h-7 text-xs px-2" onClick={() => setActiveTab("projects")}>
                            Load Project
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-7 text-xs px-2"
                            onClick={() => setActiveTab("projects")}
                          >
                            New Project
                          </Button>
                        </>
                      )}
                    </div>
                  </div>

                  {activeProject && (
                    <div className="bg-muted/30 p-2 rounded-md mb-3">
                      <h3 className="font-medium text-sm">{activeProject.name}</h3>
                      <p className="text-xs text-muted-foreground">
                        {customers.find((c) => c.id === activeProject.customerId)?.name || "No customer"} •
                        {activeProject.moduleWorkIds?.length || 0} modules
                      </p>
                    </div>
                  )}

                  <div className="bg-muted/10 p-2 rounded-md">
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-medium">Project Total:</span>
                      <span className="text-sm font-bold">
                        {settings.currency}
                        {(activeProject?.moduleWorkIds || [])
                          .map((id) => moduleWorks.find((m) => m.id === id)?.total || 0)
                          .reduce((sum, total) => sum + total, 0)
                          .toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex-1 overflow-hidden">
                  <LeftPanel
                    moduleWorks={moduleWorks}
                    activeModuleWork={activeModuleWork}
                    setActiveModuleWork={setActiveModuleWork}
                    onRemoveModuleWork={handleRemoveModuleWork}
                    settings={settings}
                    onSaveTemplate={handleSaveTemplate}
                    templates={templates}
                    onApplyTemplate={handleApplyTemplate}
                    savedModuleWorks={savedModuleWorks}
                    onLoadSavedModule={handleLoadSavedModule}
                    onSaveModuleWork={handleSaveModuleWork}
                  />
                </div>
              </div>
            }
            mainContent={
              <ModuleWorkPanel
                moduleWork={activeModuleWork}
                stages={stages.filter((stage) => activeModuleWork?.stages?.includes(stage.id))}
                priceLists={priceLists}
                onUpdateStage={handleUpdateStage}
                onUpdateModuleWork={handleUpdateModuleWork}
                settings={settings}
                selectedProject={activeProject}
                onSaveToProject={handleSaveToProject}
                moduleWorks={moduleWorks}
                onAddModuleWork={handleAddModuleWork}
                savedModuleWorks={savedModuleWorks}
                savedStages={savedStages}
                onLoadSavedModule={handleLoadSavedModule}
                onLoadSavedStage={handleLoadSavedStage}
                onSaveModuleWork={handleSaveModuleWork}
              />
            }
            rightPanel={
              <RightPanel
                moduleWork={activeModuleWork}
                allStages={stages}
                onAddStage={handleAddStage}
                onUpdateStage={handleUpdateStage}
                onRemoveStage={handleRemoveStage}
                onUpdateModuleWork={handleUpdateModuleWork}
                settings={settings}
                onSaveStage={handleSaveStage}
              />
            }
            bottomPanel={<SummaryPanel moduleWorks={moduleWorks} settings={settings} />}
          />
        )
      case "priceLists":
        return <PriceLists priceLists={priceLists} setPriceLists={setPriceLists} settings={settings} />
      case "settings":
        return (
          <SettingsPanel
            settings={settings}
            onSettingsChange={handleSettingsChange}
            templates={templates}
            customers={customers}
            projects={projects}
          />
        )
      case "importExport":
        return (
          <ImportExport
            data={{
              stages,
              moduleWorks,
              customers,
              projects,
              priceLists,
              settings,
              templates,
              savedModuleWorks,
              savedStages,
            }}
            onImport={(importedData) => {
              if (importedData.stages) setStages(importedData.stages)
              if (importedData.moduleWorks) setModuleWorks(importedData.moduleWorks)
              if (importedData.customers) setCustomers(importedData.customers)
              if (importedData.projects) setProjects(importedData.projects)
              if (importedData.priceLists) setPriceLists(importedData.priceLists)
              if (importedData.settings) {
                // Merge with default settings to ensure all properties exist
                setSettings({ ...defaultSettings, ...importedData.settings })
              }
              if (importedData.templates) setTemplates(importedData.templates)
              if (importedData.savedModuleWorks) setSavedModuleWorks(importedData.savedModuleWorks)
              if (importedData.savedStages) setSavedStages(importedData.savedStages)

              toast({
                title: "Data imported",
                description: "Estimator data has been imported successfully.",
              })
            }}
          />
        )
      case "tracking":
        return (
          <QuoteInvoiceTracking
            quotes={quotes}
            invoices={invoices}
            projects={projects}
            customers={customers}
            settings={settings}
            onViewQuote={(quoteId) => {
              // Implementation for viewing a quote
            }}
            onViewInvoice={(invoiceId) => {
              // Implementation for viewing an invoice
            }}
            onPrintQuote={(quoteId) => {
              // Implementation for printing a quote
            }}
            onPrintInvoice={(invoiceId) => {
              // Implementation for downloading an invoice
            }}
            onDownloadQuote={(quoteId) => {
              // Implementation for downloading a quote
            }}
            onDownloadInvoice={(invoiceId) => {
              // Implementation for downloading an invoice
            }}
          />
        )
      default:
        return <div>Select a tab</div>
    }
  }

  return (
    <div
      className={`flex flex-col h-full font-sans ${settings.darkMode ? "dark bg-gray-900 text-white" : "bg-gray-100"}`}
    >
      {/* Header */}
      <div className={`${settings.darkMode ? "bg-gray-800" : "bg-blue-500"} text-white p-2 font-medium`}>
        <div className="flex justify-between items-center">
          <div className="text-base">Construction Project Estimator</div>
          <div
            className={`${settings.darkMode ? "bg-yellow-600" : "bg-yellow-400 text-black"} px-2 py-0.5 rounded-md font-bold text-sm`}
          >
            {settings.currency}
            {moduleWorks.reduce((sum, moduleWork) => sum + moduleWork.total, 0).toFixed(2)}
          </div>
        </div>
      </div>

      {/* Main Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col">
        <TabsList
          className={`${settings.darkMode ? "bg-gray-800 border-gray-700" : "bg-white"} p-0 border-b flex justify-start overflow-x-auto h-9`}
        >
          <TabsTrigger value="dashboard" className="px-3 py-2 flex items-center gap-1 text-xs">
            <Home size={14} />
            <span className="hidden md:inline">Dashboard</span>
          </TabsTrigger>
          <TabsTrigger value="projects" className="px-3 py-2 flex items-center gap-1 text-xs">
            <Briefcase size={14} />
            <span className="hidden md:inline">Projects</span>
          </TabsTrigger>
          <TabsTrigger value="customers" className="px-3 py-2 flex items-center gap-1 text-xs">
            <Users size={14} />
            <span className="hidden md:inline">Customers</span>
          </TabsTrigger>
          <TabsTrigger value="moduleWork" className="px-3 py-2 flex items-center gap-1 text-xs">
            <Package size={14} />
            <span className="hidden md:inline">Module Work</span>
          </TabsTrigger>
          <TabsTrigger value="priceLists" className="px-3 py-2 flex items-center gap-1 text-xs">
            <FileText size={14} />
            <span className="hidden md:inline">Price Lists</span>
          </TabsTrigger>
          <TabsTrigger value="settings" className="px-3 py-2 flex items-center gap-1 text-xs">
            <Settings size={14} />
            <span className="hidden md:inline">Settings</span>
          </TabsTrigger>
          <TabsTrigger value="importExport" className="px-3 py-2 flex items-center gap-1 text-xs">
            <Download size={14} />
            <span className="hidden md:inline">Import/Export</span>
          </TabsTrigger>
          <TabsTrigger value="tracking" className="px-3 py-2 flex items-center gap-1 text-xs">
            <FileText size={14} />
            <span className="hidden md:inline">Quotes & Invoices</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab} className="flex-1 p-0 m-0 overflow-auto">
          {renderContent()}
        </TabsContent>
      </Tabs>
    </div>
  )
}
