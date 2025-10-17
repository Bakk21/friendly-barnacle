"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Plus, Edit, Trash2 } from "lucide-react"

export function CustomersPanel({ customers, setCustomers }) {
  const [showAddCustomerDialog, setShowAddCustomerDialog] = useState(false)
  const [showEditCustomerDialog, setShowEditCustomerDialog] = useState(false)
  const [customerToEdit, setCustomerToEdit] = useState(null)
  const [newCustomer, setNewCustomer] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
  })

  const handleCreateCustomer = () => {
    if (!newCustomer.name.trim()) return

    const customerToAdd = {
      ...newCustomer,
      id: `customer${Date.now()}`,
    }

    setCustomers([...customers, customerToAdd])
    setNewCustomer({
      name: "",
      email: "",
      phone: "",
      address: "",
    })
    setShowAddCustomerDialog(false)
  }

  const handleUpdateCustomer = () => {
    if (!customerToEdit || !customerToEdit.name.trim()) return

    const updatedCustomers = customers.map((customer) =>
      customer.id === customerToEdit.id ? { ...customer, ...customerToEdit } : customer,
    )

    setCustomers(updatedCustomers)
    setShowEditCustomerDialog(false)
  }

  const handleRemoveCustomer = (customerId) => {
    setCustomers(customers.filter((customer) => customer.id !== customerId))
  }

  return (
    <div className="p-4 space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold">Customers</h2>
        <Button onClick={() => setShowAddCustomerDialog(true)}>
          <Plus size={16} className="mr-1" /> Add Customer
        </Button>
      </div>

      {customers.length === 0 ? (
        <div className="text-center p-8 bg-gray-50 rounded-md">
          <h3 className="text-lg font-medium mb-2">No Customers Added</h3>
          <p className="text-gray-500 mb-4">Add your first customer to get started.</p>
          <Button onClick={() => setShowAddCustomerDialog(true)}>
            <Plus size={16} className="mr-1" /> Add Customer
          </Button>
        </div>
      ) : (
        <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
          {customers.map((customer) => (
            <Card key={customer.id}>
              <CardContent className="p-4">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-medium">{customer.name}</h3>
                  <div className="flex gap-1">
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => {
                        setCustomerToEdit({ ...customer })
                        setShowEditCustomerDialog(true)
                      }}
                    >
                      <Edit size={16} />
                    </Button>
                    <Button size="icon" variant="ghost" onClick={() => handleRemoveCustomer(customer.id)}>
                      <Trash2 size={16} />
                    </Button>
                  </div>
                </div>

                <div className="space-y-1 text-sm">
                  <div className="flex items-center gap-2">
                    <span className="text-gray-500">Email:</span>
                    <span>{customer.email}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-gray-500">Phone:</span>
                    <span>{customer.phone}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-gray-500">Address:</span>
                    <span>{customer.address}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Add Customer Dialog */}
      <Dialog open={showAddCustomerDialog} onOpenChange={setShowAddCustomerDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add New Customer</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="customer-name">Name</Label>
              <Input
                id="customer-name"
                value={newCustomer.name}
                onChange={(e) => setNewCustomer({ ...newCustomer, name: e.target.value })}
                placeholder="e.g. John Smith"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="customer-email">Email</Label>
              <Input
                id="customer-email"
                type="email"
                value={newCustomer.email}
                onChange={(e) => setNewCustomer({ ...newCustomer, email: e.target.value })}
                placeholder="e.g. john@example.com"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="customer-phone">Phone</Label>
              <Input
                id="customer-phone"
                value={newCustomer.phone}
                onChange={(e) => setNewCustomer({ ...newCustomer, phone: e.target.value })}
                placeholder="e.g. 07700 900000"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="customer-address">Address</Label>
              <Input
                id="customer-address"
                value={newCustomer.address}
                onChange={(e) => setNewCustomer({ ...newCustomer, address: e.target.value })}
                placeholder="e.g. 123 Main St, London"
              />
            </div>

            <Button onClick={handleCreateCustomer} className="w-full">
              Add Customer
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Edit Customer Dialog */}
      <Dialog open={showEditCustomerDialog} onOpenChange={setShowEditCustomerDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Customer</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            {customerToEdit && (
              <>
                <div className="space-y-2">
                  <Label htmlFor="edit-customer-name">Name</Label>
                  <Input
                    id="edit-customer-name"
                    value={customerToEdit.name}
                    onChange={(e) => setCustomerToEdit({ ...customerToEdit, name: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="edit-customer-email">Email</Label>
                  <Input
                    id="edit-customer-email"
                    type="email"
                    value={customerToEdit.email}
                    onChange={(e) => setCustomerToEdit({ ...customerToEdit, email: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="edit-customer-phone">Phone</Label>
                  <Input
                    id="edit-customer-phone"
                    value={customerToEdit.phone}
                    onChange={(e) => setCustomerToEdit({ ...customerToEdit, phone: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="edit-customer-address">Address</Label>
                  <Input
                    id="edit-customer-address"
                    value={customerToEdit.address}
                    onChange={(e) => setCustomerToEdit({ ...customerToEdit, address: e.target.value })}
                  />
                </div>

                <Button onClick={handleUpdateCustomer} className="w-full">
                  Save Changes
                </Button>
              </>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
