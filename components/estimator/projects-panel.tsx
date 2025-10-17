"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Edit, FileSpreadsheet, FileText, Plus, Trash2 } from "lucide-react"
import { QuoteGenerator } from "./quote-generator"
import { InvoiceGenerator } from "./invoice-generator"

// Update the ProjectsPanel component to include quote and invoice generation
export function ProjectsPanel({
  projects,
  setProjects,
  customers,
  moduleWorks,
  settings,
  onLoadProject,
  onGenerateQuote,
  onGenerateInvoice,
}) {
  const [showAddProjectDialog, setShowAddProjectDialog] = useState(false)
  const [showEditProjectDialog, setShowEditProjectDialog] = useState(false)
  const [showQuoteDialog, setShowQuoteDialog] = useState(false)
  const [showInvoiceDialog, setShowInvoiceDialog] = useState(false)
  const [projectToEdit, setProjectToEdit] = useState(null)
  const [projectToQuote, setProjectToQuote] = useState(null)
  const [projectToInvoice, setProjectToInvoice] = useState(null)
  const [newProject, setNewProject] = useState({
    name: "",
    customerId: "",
    moduleWorkIds: [],
    status: "pending",
  })

  const handleCreateProject = () => {
    if (!newProject.name.trim() || !newProject.customerId) return

    const projectToAdd = {
      ...newProject,
      id: `project${Date.now()}`,
      createdAt: new Date().toISOString(),
    }

    setProjects([...projects, projectToAdd])
    setNewProject({
      name: "",
      customerId: "",
      moduleWorkIds: [],
      status: "pending",
    })
    setShowAddProjectDialog(false)
  }

  const handleUpdateProject = () => {
    if (!projectToEdit || !projectToEdit.name.trim() || !projectToEdit.customerId) return

    const updatedProjects = projects.map((project) =>
      project.id === projectToEdit.id ? { ...project, ...projectToEdit } : project,
    )

    setProjects(updatedProjects)
    setShowEditProjectDialog(false)
  }

  const handleRemoveProject = (projectId) => {
    setProjects(projects.filter((project) => project.id !== projectId))
  }

  const getProjectTotal = (project) => {
    const projectModuleWorks = moduleWorks.filter(
      (moduleWork) => project.moduleWorkIds && project.moduleWorkIds.includes(moduleWork.id),
    )

    const subtotal = projectModuleWorks.reduce((sum, moduleWork) => sum + moduleWork.total, 0)
    return subtotal
  }

  const getCustomerName = (customerId) => {
    const customer = customers.find((c) => c.id === customerId)
    return customer ? customer.name : "Unknown Customer"
  }

  const handleGenerateQuote = (config) => {
    if (!projectToQuote) return
    onGenerateQuote(projectToQuote.id, config)
    setShowQuoteDialog(false)
  }

  const handleGenerateInvoice = (config) => {
    if (!projectToInvoice) return
    onGenerateInvoice(projectToInvoice.id, config)
    setShowInvoiceDialog(false)
  }

  return (
    <div className="p-4 space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold">Projects</h2>
        <Button onClick={() => setShowAddProjectDialog(true)}>
          <Plus size={16} className="mr-1" /> Add Project
        </Button>
      </div>

      {projects.length === 0 ? (
        <div className="text-center p-8 bg-gray-50 rounded-md">
          <h3 className="text-lg font-medium mb-2">No Projects Created</h3>
          <p className="text-gray-500 mb-4">Create your first project to get started.</p>
          <Button onClick={() => setShowAddProjectDialog(true)}>
            <Plus size={16} className="mr-1" /> Create Project
          </Button>
        </div>
      ) : (
        <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => (
            <Card key={project.id}>
              <CardContent className="p-4">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-medium">{project.name}</h3>
                  <div className="flex gap-1">
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => {
                        setProjectToEdit({ ...project })
                        setShowEditProjectDialog(true)
                      }}
                    >
                      <Edit size={16} />
                    </Button>
                    <Button size="icon" variant="ghost" onClick={() => handleRemoveProject(project.id)}>
                      <Trash2 size={16} />
                    </Button>
                  </div>
                </div>

                <div className="space-y-1 text-sm mb-4">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Customer:</span>
                    <span>{getCustomerName(project.customerId)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Status:</span>
                    <span className="capitalize">{project.status}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Module Works:</span>
                    <span>{project.moduleWorkIds ? project.moduleWorkIds.length : 0}</span>
                  </div>
                  <div className="flex justify-between font-medium">
                    <span className="text-gray-500">Total:</span>
                    <span>£{getProjectTotal(project).toFixed(2)}</span>
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button variant="outline" size="sm" className="flex-1" onClick={() => onLoadProject(project.id)}>
                    Load Project
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={() => {
                      setProjectToQuote(project)
                      setShowQuoteDialog(true)
                    }}
                  >
                    <FileText size={14} className="mr-1" /> Generate Quote
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={() => {
                      setProjectToInvoice(project)
                      setShowInvoiceDialog(true)
                    }}
                  >
                    <FileSpreadsheet size={14} className="mr-1" /> Generate Invoice
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Add Project Dialog */}
      <Dialog open={showAddProjectDialog} onOpenChange={setShowAddProjectDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add New Project</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="project-name">Project Name</Label>
              <Input
                id="project-name"
                value={newProject.name}
                onChange={(e) => setNewProject({ ...newProject, name: e.target.value })}
                placeholder="e.g. Smith Residence Renovation"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="project-customer">Customer</Label>
              <Select
                value={newProject.customerId}
                onValueChange={(value) => setNewProject({ ...newProject, customerId: value })}
              >
                <SelectTrigger id="project-customer">
                  <SelectValue placeholder="Select customer" />
                </SelectTrigger>
                <SelectContent>
                  {customers.map((customer) => (
                    <SelectItem key={customer.id} value={customer.id}>
                      {customer.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="project-status">Status</Label>
              <Select
                value={newProject.status}
                onValueChange={(value) => setNewProject({ ...newProject, status: value })}
              >
                <SelectTrigger id="project-status">
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="in-progress">In Progress</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Button onClick={handleCreateProject} className="w-full">
              Create Project
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Quote Dialog */}
      <Dialog open={showQuoteDialog} onOpenChange={setShowQuoteDialog}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Generate Quote</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            {projectToQuote && (
              <QuoteGenerator
                project={projectToQuote}
                customer={customers.find((c) => c.id === projectToQuote.customerId)}
                moduleWorks={moduleWorks.filter(
                  (m) => projectToQuote.moduleWorkIds && projectToQuote.moduleWorkIds.includes(m.id),
                )}
                settings={settings}
                onGenerate={handleGenerateQuote}
              />
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Invoice Dialog */}
      <Dialog open={showInvoiceDialog} onOpenChange={setShowInvoiceDialog}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Generate Invoice</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            {projectToInvoice && (
              <InvoiceGenerator
                project={projectToInvoice}
                customer={customers.find((c) => c.id === projectToInvoice.customerId)}
                moduleWorks={moduleWorks.filter(
                  (m) => projectToInvoice.moduleWorkIds && projectToInvoice.moduleWorkIds.includes(m.id),
                )}
                settings={settings}
                onGenerate={handleGenerateInvoice}
              />
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
