"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Home, Users, Package, TrendingUp, CheckCircle2, AlertCircle, Clock3 } from "lucide-react"

export function Dashboard({ projects, customers, moduleWorks, stages, settings, templates, onApplyTemplate }) {
  const [showTemplatesDialog, setShowTemplatesDialog] = useState(false)
  const [activeTab, setActiveTab] = useState("overview")

  // Calculate statistics
  const totalProjects = projects.length
  const activeProjects = projects.filter((p) => p.status === "in-progress").length
  const completedProjects = projects.filter((p) => p.status === "completed").length
  const pendingProjects = projects.filter((p) => p.status === "pending").length

  const totalCustomers = customers.length
  const totalModuleWorks = moduleWorks.length
  const totalStages = stages.length

  const totalValue = moduleWorks.reduce((sum, moduleWork) => sum + moduleWork.total, 0)

  // Recent projects
  const recentProjects = [...projects]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5)

  return (
    <div className={`p-6 ${settings.darkMode ? "bg-gray-900" : "bg-gray-50"}`}>
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
        <div>
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className={`${settings.darkMode ? "text-gray-400" : "text-gray-500"}`}>
            Overview of your construction projects and estimates
          </p>
        </div>
        <div className="flex gap-2">
          <Button onClick={() => setShowTemplatesDialog(true)}>Apply Template</Button>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="mb-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="projects">Projects</TabsTrigger>
          <TabsTrigger value="finances">Finances</TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <Card>
              <CardContent className="p-6">
                <div className="flex justify-between items-center">
                  <div>
                    <p className={`text-sm ${settings.darkMode ? "text-gray-400" : "text-gray-500"}`}>Total Projects</p>
                    <p className="text-3xl font-bold">{totalProjects}</p>
                  </div>
                  <div className={`p-3 rounded-full ${settings.darkMode ? "bg-blue-900" : "bg-blue-100"}`}>
                    <Home className={settings.darkMode ? "text-blue-400" : "text-blue-600"} />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex justify-between items-center">
                  <div>
                    <p className={`text-sm ${settings.darkMode ? "text-gray-400" : "text-gray-500"}`}>Customers</p>
                    <p className="text-3xl font-bold">{totalCustomers}</p>
                  </div>
                  <div className={`p-3 rounded-full ${settings.darkMode ? "bg-green-900" : "bg-green-100"}`}>
                    <Users className={settings.darkMode ? "text-green-400" : "text-green-600"} />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex justify-between items-center">
                  <div>
                    <p className={`text-sm ${settings.darkMode ? "text-gray-400" : "text-gray-500"}`}>Module Works</p>
                    <p className="text-3xl font-bold">{totalModuleWorks}</p>
                  </div>
                  <div className={`p-3 rounded-full ${settings.darkMode ? "bg-purple-900" : "bg-purple-100"}`}>
                    <Package className={settings.darkMode ? "text-purple-400" : "text-purple-600"} />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex justify-between items-center">
                  <div>
                    <p className={`text-sm ${settings.darkMode ? "text-gray-400" : "text-gray-500"}`}>Total Value</p>
                    <p className="text-3xl font-bold">
                      {settings.currency}
                      {totalValue.toFixed(2)}
                    </p>
                  </div>
                  <div className={`p-3 rounded-full ${settings.darkMode ? "bg-yellow-900" : "bg-yellow-100"}`}>
                    <TrendingUp className={settings.darkMode ? "text-yellow-400" : "text-yellow-600"} />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Recent Projects</CardTitle>
                <CardDescription>Your most recently created projects</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {recentProjects.length > 0 ? (
                    recentProjects.map((project) => {
                      const customer = customers.find((c) => c.id === project.customerId)
                      const projectModuleWorks = moduleWorks.filter((moduleWork) =>
                        project.moduleWorkIds?.includes(moduleWork.id),
                      )

                      const value = projectModuleWorks.reduce((sum, moduleWork) => sum + moduleWork.total, 0)

                      return (
                        <div key={project.id} className="flex items-center justify-between p-3 border rounded-lg">
                          <div className="flex items-center gap-3">
                            {project.status === "completed" && <CheckCircle2 className="text-green-500" />}
                            {project.status === "in-progress" && <Clock3 className="text-blue-500" />}
                            {project.status === "pending" && <AlertCircle className="text-yellow-500" />}
                            <div>
                              <p className="font-medium">{project.name}</p>
                              <p className="text-sm text-gray-500">{customer?.name || "No customer"}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-4">
                            <div className="text-right">
                              <p className="font-medium">
                                {settings.currency}
                                {value.toFixed(2)}
                              </p>
                              <p className="text-sm text-gray-500">
                                {new Date(project.createdAt).toLocaleDateString()}
                              </p>
                            </div>
                            <Badge
                              variant={
                                project.status === "completed"
                                  ? "success"
                                  : project.status === "in-progress"
                                    ? "default"
                                    : "outline"
                              }
                            >
                              {project.status === "in-progress"
                                ? "In Progress"
                                : project.status === "completed"
                                  ? "Completed"
                                  : "Pending"}
                            </Badge>
                          </div>
                        </div>
                      )
                    })
                  ) : (
                    <p className="text-center text-gray-500 py-4">No recent projects</p>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Templates</CardTitle>
                <CardDescription>Saved job templates</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {templates.length > 0 ? (
                    templates.map((template) => (
                      <div key={template.id} className="p-3 border rounded-lg">
                        <div className="flex justify-between items-start mb-2">
                          <p className="font-medium">{template.name}</p>
                          <Button variant="outline" size="sm" onClick={() => onApplyTemplate(template.id)}>
                            Apply
                          </Button>
                        </div>
                        <p className="text-sm text-gray-500">{template.description}</p>
                        <p className="text-sm mt-1">
                          <span className="text-gray-500">Stages:</span> {template.stages.length}
                        </p>
                      </div>
                    ))
                  ) : (
                    <p className="text-center text-gray-500 py-4">No templates saved</p>
                  )}

                  {templates.length > 0 && (
                    <Button variant="outline" className="w-full mt-2" onClick={() => setShowTemplatesDialog(true)}>
                      View All Templates
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="projects">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <Card>
              <CardContent className="p-6">
                <div className="flex justify-between items-center">
                  <div>
                    <p className={`text-sm ${settings.darkMode ? "text-gray-400" : "text-gray-500"}`}>Pending</p>
                    <p className="text-3xl font-bold">{pendingProjects}</p>
                  </div>
                  <div className={`p-3 rounded-full ${settings.darkMode ? "bg-yellow-900" : "bg-yellow-100"}`}>
                    <AlertCircle className={settings.darkMode ? "text-yellow-400" : "text-yellow-600"} />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex justify-between items-center">
                  <div>
                    <p className={`text-sm ${settings.darkMode ? "text-gray-400" : "text-gray-500"}`}>In Progress</p>
                    <p className="text-3xl font-bold">{activeProjects}</p>
                  </div>
                  <div className={`p-3 rounded-full ${settings.darkMode ? "bg-blue-900" : "bg-blue-100"}`}>
                    <Clock3 className={settings.darkMode ? "text-blue-400" : "text-blue-600"} />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex justify-between items-center">
                  <div>
                    <p className={`text-sm ${settings.darkMode ? "text-gray-400" : "text-gray-500"}`}>Completed</p>
                    <p className="text-3xl font-bold">{completedProjects}</p>
                  </div>
                  <div className={`p-3 rounded-full ${settings.darkMode ? "bg-green-900" : "bg-green-100"}`}>
                    <CheckCircle2 className={settings.darkMode ? "text-green-400" : "text-green-600"} />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>All Projects</CardTitle>
              <CardDescription>Complete list of your projects</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {projects.length > 0 ? (
                  projects.map((project) => {
                    const customer = customers.find((c) => c.id === project.customerId)
                    const projectModuleWorks = moduleWorks.filter((moduleWork) =>
                      project.moduleWorkIds?.includes(moduleWork.id),
                    )

                    const value = projectModuleWorks.reduce((sum, moduleWork) => sum + moduleWork.total, 0)

                    return (
                      <div key={project.id} className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="flex items-center gap-3">
                          {project.status === "completed" && <CheckCircle2 className="text-green-500" />}
                          {project.status === "in-progress" && <Clock3 className="text-blue-500" />}
                          {project.status === "pending" && <AlertCircle className="text-yellow-500" />}
                          <div>
                            <p className="font-medium">{project.name}</p>
                            <p className="text-sm text-gray-500">{customer?.name || "No customer"}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="text-right">
                            <p className="font-medium">
                              {settings.currency}
                              {value.toFixed(2)}
                            </p>
                            <p className="text-sm text-gray-500">{new Date(project.createdAt).toLocaleDateString()}</p>
                          </div>
                          <Badge
                            variant={
                              project.status === "completed"
                                ? "success"
                                : project.status === "in-progress"
                                  ? "default"
                                  : "outline"
                            }
                          >
                            {project.status === "in-progress"
                              ? "In Progress"
                              : project.status === "completed"
                                ? "Completed"
                                : "Pending"}
                          </Badge>
                        </div>
                      </div>
                    )
                  })
                ) : (
                  <p className="text-center text-gray-500 py-4">No projects found</p>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="finances">
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Financial Summary</CardTitle>
                <CardDescription>Overview of your financial data</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="p-4 border rounded-lg">
                    <p className="text-sm text-gray-500">Total Project Value</p>
                    <p className="text-2xl font-bold">
                      {settings.currency}
                      {totalValue.toFixed(2)}
                    </p>
                  </div>

                  <div className="p-4 border rounded-lg">
                    <p className="text-sm text-gray-500">Average Project Value</p>
                    <p className="text-2xl font-bold">
                      {settings.currency}
                      {(totalProjects > 0 ? totalValue / totalProjects : 0).toFixed(2)}
                    </p>
                  </div>

                  <div className="p-4 border rounded-lg">
                    <p className="text-sm text-gray-500">Completed Project Value</p>
                    <p className="text-2xl font-bold">
                      {settings.currency}
                      {projects
                        .filter((p) => p.status === "completed")
                        .reduce((sum, project) => {
                          const projectModuleWorks = moduleWorks.filter((moduleWork) =>
                            project.moduleWorkIds?.includes(moduleWork.id),
                          )
                          return sum + projectModuleWorks.reduce((s, m) => s + m.total, 0)
                        }, 0)
                        .toFixed(2)}
                    </p>
                  </div>

                  <div className="p-4 border rounded-lg">
                    <p className="text-sm text-gray-500">In Progress Value</p>
                    <p className="text-2xl font-bold">
                      {settings.currency}
                      {projects
                        .filter((p) => p.status === "in-progress")
                        .reduce((sum, project) => {
                          const projectModuleWorks = moduleWorks.filter((moduleWork) =>
                            project.moduleWorkIds?.includes(moduleWork.id),
                          )
                          return sum + projectModuleWorks.reduce((s, m) => s + m.total, 0)
                        }, 0)
                        .toFixed(2)}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* Templates Dialog */}
      <Dialog open={showTemplatesDialog} onOpenChange={setShowTemplatesDialog}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Job Templates</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[60vh] overflow-y-auto p-1">
            {templates.length > 0 ? (
              templates.map((template) => (
                <Card key={template.id}>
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
                          setShowTemplatesDialog(false)
                        }}
                      >
                        Apply
                      </Button>
                    </div>
                    <div className="mt-2">
                      <p className="text-sm">
                        <span className="text-gray-500">Stages:</span> {template.stages.length}
                      </p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {template.stages.map((stageId) => {
                          const stage = stages.find((s) => s.id === stageId)
                          return stage ? (
                            <Badge key={stageId} variant="outline">
                              {stage.name}
                            </Badge>
                          ) : null
                        })}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : (
              <div className="col-span-2 text-center py-8">
                <p className="text-gray-500">No templates available</p>
                <p className="text-sm text-gray-400 mt-2">
                  Save a module work as a template to reuse it in future projects.
                </p>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
