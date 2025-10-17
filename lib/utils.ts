import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"
import type { Stage, Estimate, TaxSettings, ProfitSettings } from "./types"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function calculateStageTotal(stage: Stage): number {
  return stage.items.reduce((total, item) => {
    return total + item.quantity * item.unitPrice
  }, 0)
}

export function calculateEstimateSubtotal(estimate: Estimate): number {
  return estimate.stages.reduce((total, stage) => {
    return total + calculateStageTotal(stage)
  }, 0)
}

export function calculateTax(subtotal: number, taxSettings: TaxSettings): number {
  if (!taxSettings || !taxSettings.enabled) return 0
  return subtotal * (taxSettings.rate / 100)
}

export function calculateProfit(subtotal: number, profitSettings: ProfitSettings): number {
  if (!profitSettings || !profitSettings.enabled) return 0
  return subtotal * (profitSettings.rate / 100)
}

export function calculateEstimateTotal(estimate: Estimate): number {
  const subtotal = calculateEstimateSubtotal(estimate)

  // Ensure taxSettings and profitSettings exist
  const taxSettings = estimate.taxSettings || { enabled: false, rate: 20 }
  const profitSettings = estimate.profitSettings || { enabled: false, rate: 10, visible: true }

  const tax = calculateTax(subtotal, taxSettings)
  const profit = calculateProfit(subtotal, profitSettings)

  return subtotal + tax + profit
}
