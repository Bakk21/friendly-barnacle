"use client"

import type React from "react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import type { InvoiceConfig, Estimate, Customer } from "@/lib/types"
import { calculateEstimateTotal, calculateEstimateSubtotal, calculateTax, calculateProfit } from "@/lib/utils"

interface InvoiceGeneratorProps {
  estimate: Estimate
  customer: Customer
  onGenerate: (config: InvoiceConfig) => void
}

export function InvoiceGenerator({ estimate, customer, onGenerate }: InvoiceGeneratorProps) {
  const [config, setConfig] = useState<InvoiceConfig>({
    includeBreakdown: true,
    showProfitAsLineItem: false,
    dueDate: "",
    paymentTerms: "Due within 30 days",
    notes: "",
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onGenerate(config)
  }

  const subtotal = calculateEstimateSubtotal(estimate)
  const tax = calculateTax(subtotal, estimate.taxSettings)
  const profit = calculateProfit(subtotal, estimate.profitSettings)
  const total = calculateEstimateTotal(estimate)

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label className="flex items-center space-x-2">
          <Checkbox
            checked={config.includeBreakdown}
            onCheckedChange={(checked) => setConfig({ ...config, includeBreakdown: checked as boolean })}
          />
          <span>Include detailed breakdown</span>
        </Label>
      </div>
      <div>
        <Label className="flex items-center space-x-2">
          <Checkbox
            checked={config.showProfitAsLineItem}
            onCheckedChange={(checked) => setConfig({ ...config, showProfitAsLineItem: checked as boolean })}
          />
          <span>Show profit as separate line item</span>
        </Label>
      </div>
      <div>
        <Label htmlFor="dueDate">Due Date</Label>
        <Input
          id="dueDate"
          type="date"
          value={config.dueDate}
          onChange={(e) => setConfig({ ...config, dueDate: e.target.value })}
          required
        />
      </div>
      <div>
        <Label htmlFor="paymentTerms">Payment Terms</Label>
        <Input
          id="paymentTerms"
          value={config.paymentTerms}
          onChange={(e) => setConfig({ ...config, paymentTerms: e.target.value })}
          required
        />
      </div>
      <div>
        <Label htmlFor="notes">Additional Notes</Label>
        <Textarea id="notes" value={config.notes} onChange={(e) => setConfig({ ...config, notes: e.target.value })} />
      </div>
      <div className="space-y-2">
        <h3 className="font-semibold">Invoice Summary</h3>
        <p>Customer: {customer.name}</p>
        <p>Subtotal: £{subtotal.toFixed(2)}</p>
        {estimate.taxSettings.enabled && <p>Tax: £{tax.toFixed(2)}</p>}
        {estimate.profitSettings.enabled && config.showProfitAsLineItem && <p>Profit: £{profit.toFixed(2)}</p>}
        <p className="font-bold">Total: £{total.toFixed(2)}</p>
      </div>
      <Button type="submit">Generate Invoice</Button>
    </form>
  )
}
