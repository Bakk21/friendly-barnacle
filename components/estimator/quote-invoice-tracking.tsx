"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Download, Eye, Printer } from "lucide-react"

export function QuoteInvoiceTracking({
  quotes,
  invoices,
  projects,
  customers,
  settings,
  onViewQuote,
  onViewInvoice,
  onPrintQuote,
  onPrintInvoice,
  onDownloadQuote,
  onDownloadInvoice,
}) {
  const [activeTab, setActiveTab] = useState("quotes")
  const [viewingDocument, setViewingDocument] = useState(null)
  const [showViewDialog, setShowViewDialog] = useState(false)

  const getCustomerName = (customerId) => {
    const customer = customers.find((c) => c.id === customerId)
    return customer ? customer.name : "Unknown Customer"
  }

  const getProjectName = (projectId) => {
    const project = projects.find((p) => p.id === projectId)
    return project ? project.name : "Unknown Project"
  }

  const handleViewDocument = (document, type) => {
    setViewingDocument({ ...document, type })
    setShowViewDialog(true)
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold">Quotes & Invoices</h1>
          <p className={`${settings?.darkMode ? "text-gray-400" : "text-gray-500"}`}>
            Track and manage your quotes and invoices
          </p>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="mb-4">
          <TabsTrigger value="quotes">Quotes</TabsTrigger>
          <TabsTrigger value="invoices">Invoices</TabsTrigger>
        </TabsList>

        <TabsContent value="quotes">
          <Card>
            <CardHeader>
              <CardTitle>Quotes</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Quote #</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Project</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {quotes && quotes.length > 0 ? (
                    quotes.map((quote) => (
                      <TableRow key={quote.id}>
                        <TableCell>{quote.number}</TableCell>
                        <TableCell>{new Date(quote.date).toLocaleDateString()}</TableCell>
                        <TableCell>{getCustomerName(quote.customerId)}</TableCell>
                        <TableCell>{getProjectName(quote.projectId)}</TableCell>
                        <TableCell>
                          {settings.currency}
                          {quote.amount.toFixed(2)}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={
                              quote.status === "accepted"
                                ? "success"
                                : quote.status === "rejected"
                                  ? "destructive"
                                  : "outline"
                            }
                          >
                            {quote.status.charAt(0).toUpperCase() + quote.status.slice(1)}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button size="icon" variant="ghost" onClick={() => handleViewDocument(quote, "quote")}>
                              <Eye size={16} />
                            </Button>
                            <Button size="icon" variant="ghost" onClick={() => onPrintQuote(quote.id)}>
                              <Printer size={16} />
                            </Button>
                            <Button size="icon" variant="ghost" onClick={() => onDownloadQuote(quote.id)}>
                              <Download size={16} />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-4">
                        No quotes found
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="invoices">
          <Card>
            <CardHeader>
              <CardTitle>Invoices</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Invoice #</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Due Date</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Project</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {invoices && invoices.length > 0 ? (
                    invoices.map((invoice) => (
                      <TableRow key={invoice.id}>
                        <TableCell>{invoice.number}</TableCell>
                        <TableCell>{new Date(invoice.date).toLocaleDateString()}</TableCell>
                        <TableCell>{new Date(invoice.dueDate).toLocaleDateString()}</TableCell>
                        <TableCell>{getCustomerName(invoice.customerId)}</TableCell>
                        <TableCell>{getProjectName(invoice.projectId)}</TableCell>
                        <TableCell>
                          {settings.currency}
                          {invoice.amount.toFixed(2)}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={
                              invoice.status === "paid"
                                ? "success"
                                : invoice.status === "overdue"
                                  ? "destructive"
                                  : "outline"
                            }
                          >
                            {invoice.status.charAt(0).toUpperCase() + invoice.status.slice(1)}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button size="icon" variant="ghost" onClick={() => handleViewDocument(invoice, "invoice")}>
                              <Eye size={16} />
                            </Button>
                            <Button size="icon" variant="ghost" onClick={() => onPrintInvoice(invoice.id)}>
                              <Printer size={16} />
                            </Button>
                            <Button size="icon" variant="ghost" onClick={() => onDownloadInvoice(invoice.id)}>
                              <Download size={16} />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center py-4">
                        No invoices found
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Document View Dialog */}
      <Dialog open={showViewDialog} onOpenChange={setShowViewDialog}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>
              {viewingDocument?.type === "quote" ? "Quote" : "Invoice"} #{viewingDocument?.number}
            </DialogTitle>
          </DialogHeader>
          <div className="border p-6 rounded-md">
            {viewingDocument && (
              <div className="space-y-6">
                <div className="flex justify-between">
                  <div>
                    <h3 className="font-bold text-lg">{settings.companyDetails.name}</h3>
                    <p className="whitespace-pre-line">{settings.companyDetails.address}</p>
                    <p>{settings.companyDetails.phone}</p>
                    <p>{settings.companyDetails.email}</p>
                  </div>
                  <div className="text-right">
                    <h3 className="font-bold text-lg">{viewingDocument.type === "quote" ? "QUOTE" : "INVOICE"}</h3>
                    <p>#{viewingDocument.number}</p>
                    <p>Date: {new Date(viewingDocument.date).toLocaleDateString()}</p>
                    {viewingDocument.type === "invoice" && (
                      <p>Due Date: {new Date(viewingDocument.dueDate).toLocaleDateString()}</p>
                    )}
                  </div>
                </div>

                <div className="border-t border-b py-4">
                  <h4 className="font-semibold mb-2">Customer</h4>
                  <p>{getCustomerName(viewingDocument.customerId)}</p>
                  <p>Project: {getProjectName(viewingDocument.projectId)}</p>
                </div>

                <div>
                  <h4 className="font-semibold mb-2">Items</h4>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Description</TableHead>
                        <TableHead className="text-right">Quantity</TableHead>
                        <TableHead className="text-right">Unit Price</TableHead>
                        <TableHead className="text-right">Total</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {viewingDocument.items &&
                        viewingDocument.items.map((item, index) => (
                          <TableRow key={index}>
                            <TableCell>{item.description}</TableCell>
                            <TableCell className="text-right">{item.quantity}</TableCell>
                            <TableCell className="text-right">
                              {settings.currency}
                              {item.unitPrice.toFixed(2)}
                            </TableCell>
                            <TableCell className="text-right">
                              {settings.currency}
                              {item.total.toFixed(2)}
                            </TableCell>
                          </TableRow>
                        ))}
                      <TableRow>
                        <TableCell colSpan={3} className="text-right font-semibold">
                          Subtotal
                        </TableCell>
                        <TableCell className="text-right">
                          {settings.currency}
                          {viewingDocument.subtotal.toFixed(2)}
                        </TableCell>
                      </TableRow>
                      {viewingDocument.tax > 0 && (
                        <TableRow>
                          <TableCell colSpan={3} className="text-right">
                            Tax ({viewingDocument.taxRate}%)
                          </TableCell>
                          <TableCell className="text-right">
                            {settings.currency}
                            {viewingDocument.tax.toFixed(2)}
                          </TableCell>
                        </TableRow>
                      )}
                      {viewingDocument.profit > 0 && viewingDocument.showProfit && (
                        <TableRow>
                          <TableCell colSpan={3} className="text-right">
                            Profit ({viewingDocument.profitRate}%)
                          </TableCell>
                          <TableCell className="text-right">
                            {settings.currency}
                            {viewingDocument.profit.toFixed(2)}
                          </TableCell>
                        </TableRow>
                      )}
                      <TableRow>
                        <TableCell colSpan={3} className="text-right font-bold">
                          Total
                        </TableCell>
                        <TableCell className="text-right font-bold">
                          {settings.currency}
                          {viewingDocument.amount.toFixed(2)}
                        </TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </div>

                {viewingDocument.notes && (
                  <div>
                    <h4 className="font-semibold mb-2">Notes</h4>
                    <p className="whitespace-pre-line">{viewingDocument.notes}</p>
                  </div>
                )}

                {viewingDocument.type === "invoice" && (
                  <div>
                    <h4 className="font-semibold mb-2">Payment Terms</h4>
                    <p>{viewingDocument.paymentTerms}</p>
                  </div>
                )}
              </div>
            )}
          </div>
          <div className="flex justify-end gap-2 mt-4">
            <Button variant="outline" onClick={() => setShowViewDialog(false)}>
              Close
            </Button>
            <Button
              onClick={() =>
                viewingDocument?.type === "quote"
                  ? onPrintQuote(viewingDocument.id)
                  : onPrintInvoice(viewingDocument.id)
              }
            >
              Print
            </Button>
            <Button
              onClick={() =>
                viewingDocument?.type === "quote"
                  ? onDownloadQuote(viewingDocument.id)
                  : onDownloadInvoice(viewingDocument.id)
              }
            >
              Download
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
