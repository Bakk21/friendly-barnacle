"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Eye, Save } from "lucide-react"

export function DocumentTemplateConfig({
  settings,
  onSettingsChange,
  onSaveTemplate,
  templates = [],
  customers = [],
  projects = [],
  onPreview,
  onGenerate,
}) {
  const [activeTab, setActiveTab] = useState("quotes")
  const [selectedTemplate, setSelectedTemplate] = useState(settings.quoteTemplate || "standard")
  const [selectedProject, setSelectedProject] = useState("")
  const [selectedCustomer, setSelectedCustomer] = useState("")
  const [documentConfig, setDocumentConfig] = useState({
    includeBreakdown: true,
    showProfitAsLineItem: false,
    dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    paymentTerms: "Due within 30 days",
    notes: "",
    bankDetails: "",
    customNumber: "",
    useCustomNumber: false,
    includeCompanyLogo: true,
    includeSignature: true,
  })

  const handleTemplateChange = (template) => {
    setSelectedTemplate(template)
    if (activeTab === "quotes") {
      onSettingsChange({ ...settings, quoteTemplate: template })
    } else {
      onSettingsChange({ ...settings, invoiceTemplate: template })
    }
  }

  const handlePreview = () => {
    if (onPreview) {
      onPreview({
        type: activeTab === "quotes" ? "quote" : "invoice",
        template: selectedTemplate,
        projectId: selectedProject,
        customerId: selectedCustomer,
        config: documentConfig,
      })
    }
  }

  const handleGenerate = () => {
    if (onGenerate) {
      onGenerate({
        type: activeTab === "quotes" ? "quote" : "invoice",
        template: selectedTemplate,
        projectId: selectedProject,
        customerId: selectedCustomer,
        config: documentConfig,
      })
    }
  }

  return (
    <div className="space-y-4">
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="w-full">
          <TabsTrigger value="quotes" className="text-xs">
            Quotes
          </TabsTrigger>
          <TabsTrigger value="invoices" className="text-xs">
            Invoices
          </TabsTrigger>
        </TabsList>

        <TabsContent value="quotes" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardContent className="p-4">
                <h3 className="text-sm font-medium mb-3">Template Selection</h3>
                <div className="grid grid-cols-2 gap-3">
                  <Card
                    className={`cursor-pointer border-2 ${selectedTemplate === "standard" ? "border-primary" : "border-transparent"}`}
                    onClick={() => handleTemplateChange("standard")}
                  >
                    <CardContent className="p-3">
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="text-xs font-medium">Standard</h4>
                          <p className="text-[10px] text-muted-foreground">Basic quote with company details</p>
                        </div>
                        {selectedTemplate === "standard" && (
                          <div className="w-4 h-4 rounded-full bg-primary flex items-center justify-center text-white text-[8px]">
                            ✓
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>

                  <Card
                    className={`cursor-pointer border-2 ${selectedTemplate === "professional" ? "border-primary" : "border-transparent"}`}
                    onClick={() => handleTemplateChange("professional")}
                  >
                    <CardContent className="p-3">
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="text-xs font-medium">Professional</h4>
                          <p className="text-[10px] text-muted-foreground">Detailed with terms & logo</p>
                        </div>
                        {selectedTemplate === "professional" && (
                          <div className="w-4 h-4 rounded-full bg-primary flex items-center justify-center text-white text-[8px]">
                            ✓
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <h3 className="text-sm font-medium mb-3">Project & Customer</h3>
                <div className="space-y-3">
                  <div className="space-y-1">
                    <Label htmlFor="project" className="text-xs">
                      Project
                    </Label>
                    <Select value={selectedProject} onValueChange={setSelectedProject}>
                      <SelectTrigger id="project" className="h-8 text-xs">
                        <SelectValue placeholder="Select project" />
                      </SelectTrigger>
                      <SelectContent>
                        {projects.map((project) => (
                          <SelectItem key={project.id} value={project.id} className="text-xs">
                            {project.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-1">
                    <Label htmlFor="customer" className="text-xs">
                      Customer
                    </Label>
                    <Select value={selectedCustomer} onValueChange={setSelectedCustomer}>
                      <SelectTrigger id="customer" className="h-8 text-xs">
                        <SelectValue placeholder="Select customer" />
                      </SelectTrigger>
                      <SelectContent>
                        {customers.map((customer) => (
                          <SelectItem key={customer.id} value={customer.id} className="text-xs">
                            {customer.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardContent className="p-4">
              <h3 className="text-sm font-medium mb-3">Quote Configuration</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label htmlFor="breakdown" className="text-xs flex items-center gap-2">
                    <Checkbox
                      id="breakdown"
                      checked={documentConfig.includeBreakdown}
                      onCheckedChange={(checked) =>
                        setDocumentConfig({ ...documentConfig, includeBreakdown: !!checked })
                      }
                    />
                    Include detailed breakdown
                  </Label>
                </div>

                <div className="flex items-center justify-between">
                  <Label htmlFor="profit-line" className="text-xs flex items-center gap-2">
                    <Checkbox
                      id="profit-line"
                      checked={documentConfig.showProfitAsLineItem}
                      onCheckedChange={(checked) =>
                        setDocumentConfig({ ...documentConfig, showProfitAsLineItem: !!checked })
                      }
                    />
                    Show profit as separate line item
                  </Label>
                </div>

                <div className="flex items-center justify-between">
                  <Label htmlFor="custom-number" className="text-xs flex items-center gap-2">
                    <Checkbox
                      id="custom-number"
                      checked={documentConfig.useCustomNumber}
                      onCheckedChange={(checked) =>
                        setDocumentConfig({ ...documentConfig, useCustomNumber: !!checked })
                      }
                    />
                    Use custom quote number
                  </Label>
                </div>

                {documentConfig.useCustomNumber && (
                  <div className="space-y-1">
                    <Label htmlFor="quote-number" className="text-xs">
                      Quote Number
                    </Label>
                    <Input
                      id="quote-number"
                      value={documentConfig.customNumber}
                      onChange={(e) => setDocumentConfig({ ...documentConfig, customNumber: e.target.value })}
                      className="h-8 text-xs"
                      placeholder="e.g. Q-2023-001"
                    />
                  </div>
                )}

                <div className="space-y-1">
                  <Label htmlFor="notes" className="text-xs">
                    Notes
                  </Label>
                  <Textarea
                    id="notes"
                    value={documentConfig.notes}
                    onChange={(e) => setDocumentConfig({ ...documentConfig, notes: e.target.value })}
                    className="text-xs"
                    placeholder="Additional notes to include on the quote"
                    rows={3}
                  />
                </div>

                <div className="space-y-1">
                  <Label htmlFor="bank-details" className="text-xs">
                    Bank Details
                  </Label>
                  <Textarea
                    id="bank-details"
                    value={documentConfig.bankDetails}
                    onChange={(e) => setDocumentConfig({ ...documentConfig, bankDetails: e.target.value })}
                    className="text-xs"
                    placeholder="Bank account details for payment"
                    rows={2}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-end gap-2">
            <Button variant="outline" size="sm" className="h-8 text-xs" onClick={handlePreview}>
              <Eye className="mr-1 h-3.5 w-3.5" />
              Preview
            </Button>
            <Button size="sm" className="h-8 text-xs" onClick={handleGenerate}>
              <Save className="mr-1 h-3.5 w-3.5" />
              Generate Quote
            </Button>
          </div>
        </TabsContent>

        <TabsContent value="invoices" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardContent className="p-4">
                <h3 className="text-sm font-medium mb-3">Template Selection</h3>
                <div className="grid grid-cols-2 gap-3">
                  <Card
                    className={`cursor-pointer border-2 ${settings.invoiceTemplate === "standard" ? "border-primary" : "border-transparent"}`}
                    onClick={() => handleTemplateChange("standard")}
                  >
                    <CardContent className="p-3">
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="text-xs font-medium">Standard</h4>
                          <p className="text-[10px] text-muted-foreground">Basic invoice with payment details</p>
                        </div>
                        {settings.invoiceTemplate === "standard" && (
                          <div className="w-4 h-4 rounded-full bg-primary flex items-center justify-center text-white text-[8px]">
                            ✓
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>

                  <Card
                    className={`cursor-pointer border-2 ${settings.invoiceTemplate === "detailed" ? "border-primary" : "border-transparent"}`}
                    onClick={() => handleTemplateChange("detailed")}
                  >
                    <CardContent className="p-3">
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="text-xs font-medium">Detailed</h4>
                          <p className="text-[10px] text-muted-foreground">Comprehensive with payment terms</p>
                        </div>
                        {settings.invoiceTemplate === "detailed" && (
                          <div className="w-4 h-4 rounded-full bg-primary flex items-center justify-center text-white text-[8px]">
                            ✓
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <h3 className="text-sm font-medium mb-3">Project & Customer</h3>
                <div className="space-y-3">
                  <div className="space-y-1">
                    <Label htmlFor="invoice-project" className="text-xs">
                      Project
                    </Label>
                    <Select value={selectedProject} onValueChange={setSelectedProject}>
                      <SelectTrigger id="invoice-project" className="h-8 text-xs">
                        <SelectValue placeholder="Select project" />
                      </SelectTrigger>
                      <SelectContent>
                        {projects.map((project) => (
                          <SelectItem key={project.id} value={project.id} className="text-xs">
                            {project.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-1">
                    <Label htmlFor="invoice-customer" className="text-xs">
                      Customer
                    </Label>
                    <Select value={selectedCustomer} onValueChange={setSelectedCustomer}>
                      <SelectTrigger id="invoice-customer" className="h-8 text-xs">
                        <SelectValue placeholder="Select customer" />
                      </SelectTrigger>
                      <SelectContent>
                        {customers.map((customer) => (
                          <SelectItem key={customer.id} value={customer.id} className="text-xs">
                            {customer.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardContent className="p-4">
              <h3 className="text-sm font-medium mb-3">Invoice Configuration</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label htmlFor="invoice-breakdown" className="text-xs flex items-center gap-2">
                    <Checkbox
                      id="invoice-breakdown"
                      checked={documentConfig.includeBreakdown}
                      onCheckedChange={(checked) =>
                        setDocumentConfig({ ...documentConfig, includeBreakdown: !!checked })
                      }
                    />
                    Include detailed breakdown
                  </Label>
                </div>

                <div className="flex items-center justify-between">
                  <Label htmlFor="invoice-profit-line" className="text-xs flex items-center gap-2">
                    <Checkbox
                      id="invoice-profit-line"
                      checked={documentConfig.showProfitAsLineItem}
                      onCheckedChange={(checked) =>
                        setDocumentConfig({ ...documentConfig, showProfitAsLineItem: !!checked })
                      }
                    />
                    Show profit as separate line item
                  </Label>
                </div>

                <div className="flex items-center justify-between">
                  <Label htmlFor="invoice-custom-number" className="text-xs flex items-center gap-2">
                    <Checkbox
                      id="invoice-custom-number"
                      checked={documentConfig.useCustomNumber}
                      onCheckedChange={(checked) =>
                        setDocumentConfig({ ...documentConfig, useCustomNumber: !!checked })
                      }
                    />
                    Use custom invoice number
                  </Label>
                </div>

                {documentConfig.useCustomNumber && (
                  <div className="space-y-1">
                    <Label htmlFor="invoice-number" className="text-xs">
                      Invoice Number
                    </Label>
                    <Input
                      id="invoice-number"
                      value={documentConfig.customNumber}
                      onChange={(e) => setDocumentConfig({ ...documentConfig, customNumber: e.target.value })}
                      className="h-8 text-xs"
                      placeholder="e.g. INV-2023-001"
                    />
                  </div>
                )}

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label htmlFor="due-date" className="text-xs">
                      Due Date
                    </Label>
                    <Input
                      id="due-date"
                      type="date"
                      value={documentConfig.dueDate}
                      onChange={(e) => setDocumentConfig({ ...documentConfig, dueDate: e.target.value })}
                      className="h-8 text-xs"
                    />
                  </div>

                  <div className="space-y-1">
                    <Label htmlFor="payment-terms" className="text-xs">
                      Payment Terms
                    </Label>
                    <Input
                      id="payment-terms"
                      value={documentConfig.paymentTerms}
                      onChange={(e) => setDocumentConfig({ ...documentConfig, paymentTerms: e.target.value })}
                      className="h-8 text-xs"
                      placeholder="e.g. Due within 30 days"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <Label htmlFor="invoice-notes" className="text-xs">
                    Notes
                  </Label>
                  <Textarea
                    id="invoice-notes"
                    value={documentConfig.notes}
                    onChange={(e) => setDocumentConfig({ ...documentConfig, notes: e.target.value })}
                    className="text-xs"
                    placeholder="Additional notes to include on the invoice"
                    rows={3}
                  />
                </div>

                <div className="space-y-1">
                  <Label htmlFor="invoice-bank-details" className="text-xs">
                    Bank Details
                  </Label>
                  <Textarea
                    id="invoice-bank-details"
                    value={documentConfig.bankDetails}
                    onChange={(e) => setDocumentConfig({ ...documentConfig, bankDetails: e.target.value })}
                    className="text-xs"
                    placeholder="Bank account details for payment"
                    rows={2}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-end gap-2">
            <Button variant="outline" size="sm" className="h-8 text-xs" onClick={handlePreview}>
              <Eye className="mr-1 h-3.5 w-3.5" />
              Preview
            </Button>
            <Button size="sm" className="h-8 text-xs" onClick={handleGenerate}>
              <Save className="mr-1 h-3.5 w-3.5" />
              Generate Invoice
            </Button>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
