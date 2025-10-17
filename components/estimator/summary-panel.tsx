"use client"

import { Card, CardContent } from "@/components/ui/card"
import { calculateTax, calculateProfit, calculateTotal } from "./utils"

export function SummaryPanel({ moduleWorks, settings }) {
  // Calculate totals
  const subtotal = moduleWorks.reduce((sum, moduleWork) => sum + moduleWork.total, 0)
  const tax = calculateTax(subtotal, settings)
  const profit = calculateProfit(subtotal, settings)
  const total = calculateTotal(subtotal, settings)

  return (
    <div className="grid grid-cols-4 gap-3">
      <Card>
        <CardContent className="p-3">
          <div className="flex justify-between items-center">
            <span className="text-xs text-muted-foreground">Subtotal</span>
            <span className="font-medium text-sm">
              {settings.currency}
              {subtotal.toFixed(2)}
            </span>
          </div>
        </CardContent>
      </Card>

      {settings.taxEnabled && (
        <Card>
          <CardContent className="p-3">
            <div className="flex justify-between items-center">
              <span className="text-xs text-muted-foreground">Tax ({settings.taxRate}%)</span>
              <span className="font-medium text-sm">
                {settings.currency}
                {tax.toFixed(2)}
              </span>
            </div>
          </CardContent>
        </Card>
      )}

      {settings.profitEnabled && settings.profitVisible && (
        <Card>
          <CardContent className="p-3">
            <div className="flex justify-between items-center">
              <span className="text-xs text-muted-foreground">Profit ({settings.profitRate}%)</span>
              <span className="font-medium text-sm">
                {settings.currency}
                {profit.toFixed(2)}
              </span>
            </div>
          </CardContent>
        </Card>
      )}

      <Card className="bg-primary/10">
        <CardContent className="p-3">
          <div className="flex justify-between items-center">
            <span className="text-xs font-medium">Total</span>
            <span className="font-bold text-sm">
              {settings.currency}
              {total.toFixed(2)}
            </span>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
