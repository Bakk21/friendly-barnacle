"use client"

import type React from "react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { CustomerForm } from "@/components/customer-form"
import type { Project, Customer, Estimate } from "@/lib/types"

interface ProjectFormProps {
  onSave: (project: Project) => void
  initialProject?: Project
  customers: Customer[]
  estimates: Estimate[]
}

export function ProjectForm({ onSave, initialProject, customers, estimates }: ProjectFormProps) {
  const [project, setProject] = useState<Project>(
    initialProject || {
      id: "",
      name: "",
      customerId: "",
      estimateId: "",
      status: "pending",
    },
  )
  const [showAddCustomer, setShowAddCustomer] = useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSave(project)
  }

  const handleSaveCustomer = (customer: Customer) => {
    // This would typically be handled by the parent component
    // For now, we'll just close the dialog
    setShowAddCustomer(false)
    // You might want to add the customer to the list and select it
    setProject({ ...project, customerId: customer.id })
  }

  return (
    <>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <Label htmlFor="name">Project Name</Label>
          <Input
            id="name"
            value={project.name}
            onChange={(e) => setProject({ ...project, name: e.target.value })}
            required
          />
        </div>
        <div>
          <Label htmlFor="customer">Customer</Label>
          <Select value={project.customerId} onValueChange={(value) => {
            if (value === "add-new") {
              setShowAddCustomer(true)
            } else {
              setProject({ ...project, customerId: value })
            }
          }}>
            <SelectTrigger id="project-customer">
              <SelectValue placeholder="Select customer" />
            </SelectTrigger>
            <SelectContent>
              {customers.length === 0 ? (
                <SelectItem value="add-new">Add new customer</SelectItem>
              ) : (
                <>
                  {customers.map((customer) => (
                    <SelectItem key={customer.id} value={customer.id}>
                      {customer.name}
                    </SelectItem>
                  ))}
                  <SelectItem value="add-new">Add new customer</SelectItem>
                </>
              )}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label htmlFor="estimate">Estimate</Label>
          <Select value={project.estimateId} onValueChange={(value) => setProject({ ...project, estimateId: value })}>
            <SelectTrigger id="estimate">
              <SelectValue placeholder="Select estimate" />
            </SelectTrigger>
            <SelectContent>
              {estimates.map((estimate) => (
                <SelectItem key={estimate.id} value={estimate.id}>
                  {estimate.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label htmlFor="status">Status</Label>
          <Select
            value={project.status}
            onValueChange={(value: Project["status"]) => setProject({ ...project, status: value })}
          >
            <SelectTrigger id="status">
              <SelectValue placeholder="Select status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="in-progress">In Progress</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <Button type="submit">Save Project</Button>
      </form>

      <Dialog open={showAddCustomer} onOpenChange={setShowAddCustomer}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add New Customer</DialogTitle>
          </DialogHeader>
          <CustomerForm onSave={handleSaveCustomer} />
        </DialogContent>
      </Dialog>
    </>
  )
}