"use client"

import type React from "react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import type { QuoteConfig, Estimate, Customer } from "@/lib/types"
import { calculateEstimateTotal, calculateEstimateSubtotal, calculateTax, calculateProfit } from "@/lib/utils"

interface QuoteGeneratorProps {
  estimate: Estimate
  customer: Customer
  onGenerate: (config: QuoteConfig) => void
}

export function QuoteGenerator({ estimate, customer, onGenerate }: QuoteGeneratorProps) {
  const [config, setConfig] = useState<QuoteConfig>({
    includeBreakdown: true,
    showProfitAsLineItem: false,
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
        <Label htmlFor="notes">Additional Notes</Label>
        <Textarea id="notes" value={config.notes} onChange={(e) => setConfig({ ...config, notes: e.target.value })} />
      </div>
      <div className="space-y-2">
        <h3 className="font-semibold">Quote Summary</h3>
        <p>Customer: {customer.name}</p>
        <p>Subtotal: £{subtotal.toFixed(2)}</p>
        {estimate.taxSettings.enabled && <p>Tax: £{tax.toFixed(2)}</p>}
        {estimate.profitSettings.enabled && config.showProfitAsLineItem && <p>Profit: £{profit.toFixed(2)}</p>}
        <p className="font-bold">Total: £{total.toFixed(2)}</p>
      </div>
      <Button type="submit">Generate Quote</Button>
    </form>
  )
}
