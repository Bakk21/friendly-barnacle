"use client"

import type React from "react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type { Customer } from "@/lib/types"

interface CustomerFormProps {
  onSave: (customer: Customer) => void
  initialCustomer?: Customer
}

export function CustomerForm({ onSave, initialCustomer }: CustomerFormProps) {
  const [customer, setCustomer] = useState<Customer>(
    initialCustomer || {
      id: "",
      name: "",
      email: "",
      phone: "",
      address: "",
    },
  )

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSave(customer)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label htmlFor="name">Name</Label>
        <Input
          id="name"
          value={customer.name}
          onChange={(e) => setCustomer({ ...customer, name: e.target.value })}
          required
        />
      </div>
      <div>
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          type="email"
          value={customer.email}
          onChange={(e) => setCustomer({ ...customer, email: e.target.value })}
          required
        />
      </div>
      <div>
        <Label htmlFor="phone">Phone</Label>
        <Input
          id="phone"
          value={customer.phone}
          onChange={(e) => setCustomer({ ...customer, phone: e.target.value })}
          required
        />
      </div>
      <div>
        <Label htmlFor="address">Address</Label>
        <Input
          id="address"
          value={customer.address}
          onChange={(e) => setCustomer({ ...customer, address: e.target.value })}
          required
        />
      </div>
      <Button type="submit">Save Customer</Button>
    </form>
  )
}
