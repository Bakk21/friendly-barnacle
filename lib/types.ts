export interface Item {
  id: string
  description: string
  category: string
  unit: string
  quantity: number
  unitPrice: number
}

export interface Stage {
  id: string
  name: string
  items: Item[]
}

export interface TaxSettings {
  enabled: boolean
  rate: number
}

export interface ProfitSettings {
  enabled: boolean
  rate: number
  visible: boolean
}

export interface Estimate {
  id: string
  name: string
  stages: Stage[]
  createdAt: string
  updatedAt?: string
  taxSettings: TaxSettings
  profitSettings: ProfitSettings
  customerId?: string
  projectId?: string
}

export interface Customer {
  id: string
  name: string
  email: string
  phone: string
  address: string
}

export interface Project {
  id: string
  name: string
  customerId: string
  estimateId: string
  status: "pending" | "in-progress" | "completed"
  startDate?: string
  endDate?: string
}

export interface QuoteConfig {
  includeBreakdown: boolean
  showProfitAsLineItem: boolean
  notes: string
}

export interface InvoiceConfig {
  includeBreakdown: boolean
  showProfitAsLineItem: boolean
  dueDate: string
  paymentTerms: string
  notes: string
}
