// Calculate the total price of items
export const calculateTotalPrice = (items) => {
  if (!items || !Array.isArray(items)) return 0
  return items.reduce((sum, item) => sum + (item.total || 0), 0)
}

// Calculate tax amount
export const calculateTax = (amount, settings) => {
  if (!settings?.taxEnabled) return 0
  return amount * (settings.taxRate / 100)
}

// Calculate profit amount
export const calculateProfit = (amount, settings) => {
  if (!settings?.profitEnabled) return 0
  return amount * (settings.profitRate / 100)
}

// Calculate total with tax and profit
export const calculateTotal = (amount, settings) => {
  const tax = calculateTax(amount, settings)
  const profit = calculateProfit(amount, settings)
  return amount + tax + profit
}

// Generate a unique ID
export const generateId = (prefix = "item") => {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
}
