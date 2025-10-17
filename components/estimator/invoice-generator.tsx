"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

export function InvoiceGenerator({ project, customer, moduleWorks, settings, onGenerate }) {
  const [config, setConfig] = useState({
    includeBreakdown: true,
    showProfitAsLineItem: false,
    dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], // 30 days from now
    paymentTerms: "Due within 30 days",
    notes: "",
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    onGenerate(config)
  }

  // Calculate totals
  const subtotal = moduleWorks.reduce((sum, moduleWork) => sum + moduleWork.total, 0)
  const taxRate = settings.taxEnabled ? settings.taxRate : 0
  const profitRate = settings.profitEnabled ? settings.profitRate : 0
  const tax = subtotal * (taxRate / 100)
  const profit = subtotal * (profitRate / 100)
  const total = subtotal + tax + profit

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label className="flex items-center space-x-2">
          <Checkbox
            checked={config.includeBreakdown}
            onCheckedChange={(checked) => setConfig({ ...config, includeBreakdown: checked })}
          />
          <span>Include detailed breakdown</span>
        </Label>
      </div>
      <div>
        <Label className="flex items-center space-x-2">
          <Checkbox
            checked={config.showProfitAsLineItem}
            onCheckedChange={(checked) => setConfig({ ...config, showProfitAsLineItem: checked })}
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
        <p>Customer: {customer?.name || "Unknown"}</p>
        <p>Project: {project.name}</p>
        <p>
          Subtotal: {settings.currency}
          {subtotal.toFixed(2)}
        </p>
        {settings.taxEnabled && (
          <p>
            Tax ({taxRate}%): {settings.currency}
            {tax.toFixed(2)}
          </p>
        )}
        {settings.profitEnabled && config.showProfitAsLineItem && (
          <p>
            Profit ({profitRate}%): {settings.currency}
            {profit.toFixed(2)}
          </p>
        )}
        <p className="font-bold">
          Total: {settings.currency}
          {total.toFixed(2)}
        </p>
      </div>
      <Button type="submit">Generate Invoice</Button>
    </form>
  )
}
