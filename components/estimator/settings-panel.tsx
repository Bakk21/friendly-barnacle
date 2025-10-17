"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/hooks/use-toast"
import { DocumentTemplateConfig } from "./document-template-config"

export function SettingsPanel({ settings, onSettingsChange, templates = [], customers = [], projects = [] }) {
  const [activeTab, setActiveTab] = useState("general")
  const [localSettings, setLocalSettings] = useState(settings)
  const [companyDetails, setCompanyDetails] = useState(settings.companyDetails || {})
  const { toast } = useToast()

  // Update local settings when props change
  useEffect(() => {
    setLocalSettings(settings)
    setCompanyDetails(settings.companyDetails || {})
  }, [settings])

  const handleSaveSettings = () => {
    // Merge company details with settings
    const updatedSettings = {
      ...localSettings,
      companyDetails,
    }

    onSettingsChange(updatedSettings)

    toast({
      title: "Settings saved",
      description: "Your settings have been saved successfully.",
    })
  }

  const handleLocalSettingChange = (key, value) => {
    setLocalSettings({
      ...localSettings,
      [key]: value,
    })
  }

  return (
    <div className="p-4 space-y-4">
      <div className="flex justify-between items-center mb-4">
        <div>
          <h1 className="text-lg font-bold">Settings</h1>
          <p className="text-xs text-muted-foreground">Configure your estimator preferences</p>
        </div>
        <Button size="sm" className="h-8 text-xs" onClick={handleSaveSettings}>
          Save Settings
        </Button>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="h-8">
          <TabsTrigger value="general" className="text-xs h-7">
            General
          </TabsTrigger>
          <TabsTrigger value="appearance" className="text-xs h-7">
            Appearance
          </TabsTrigger>
          <TabsTrigger value="company" className="text-xs h-7">
            Company Details
          </TabsTrigger>
          <TabsTrigger value="financial" className="text-xs h-7">
            Financial
          </TabsTrigger>
          <TabsTrigger value="templates" className="text-xs h-7">
            Document Templates
          </TabsTrigger>
        </TabsList>

        <TabsContent value="general">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">General Settings</CardTitle>
              <CardDescription className="text-xs">Configure general application settings</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="keyboard-shortcuts" className="text-xs">
                    Keyboard Shortcuts
                  </Label>
                  <p className="text-[10px] text-muted-foreground">Enable keyboard shortcuts for faster navigation</p>
                </div>
                <Switch
                  id="keyboard-shortcuts"
                  checked={localSettings.keyboardShortcuts !== false}
                  onCheckedChange={(checked) => handleLocalSettingChange("keyboardShortcuts", checked)}
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="auto-save" className="text-xs">
                    Auto Save
                  </Label>
                  <p className="text-[10px] text-muted-foreground">Automatically save changes as you work</p>
                </div>
                <Switch
                  id="auto-save"
                  checked={localSettings.autoSave !== false}
                  onCheckedChange={(checked) => handleLocalSettingChange("autoSave", checked)}
                />
              </div>

              <div className="space-y-1">
                <Label htmlFor="currency" className="text-xs">
                  Currency
                </Label>
                <Select
                  value={localSettings.currency}
                  onValueChange={(value) => handleLocalSettingChange("currency", value)}
                >
                  <SelectTrigger id="currency" className="h-8 text-xs">
                    <SelectValue placeholder="Select currency" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="£" className="text-xs">
                      GBP (£)
                    </SelectItem>
                    <SelectItem value="$" className="text-xs">
                      USD ($)
                    </SelectItem>
                    <SelectItem value="€" className="text-xs">
                      EUR (€)
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="appearance">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">Appearance Settings</CardTitle>
              <CardDescription className="text-xs">Customize the look and feel of the application</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="dark-mode" className="text-xs">
                    Dark Mode
                  </Label>
                  <p className="text-[10px] text-muted-foreground">Enable dark mode for reduced eye strain</p>
                </div>
                <Switch
                  id="dark-mode"
                  checked={localSettings.darkMode}
                  onCheckedChange={(checked) => handleLocalSettingChange("darkMode", checked)}
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="compact-view" className="text-xs">
                    Compact View
                  </Label>
                  <p className="text-[10px] text-muted-foreground">
                    Use a more compact layout to fit more content on screen
                  </p>
                </div>
                <Switch
                  id="compact-view"
                  checked={localSettings.compactView}
                  onCheckedChange={(checked) => handleLocalSettingChange("compactView", checked)}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="company">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">Company Details</CardTitle>
              <CardDescription className="text-xs">Your company information for quotes and invoices</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="space-y-1">
                <Label htmlFor="company-name" className="text-xs">
                  Company Name
                </Label>
                <Input
                  id="company-name"
                  value={companyDetails.name || ""}
                  onChange={(e) => setCompanyDetails({ ...companyDetails, name: e.target.value })}
                  className="h-8 text-xs"
                />
              </div>

              <div className="space-y-1">
                <Label htmlFor="company-address" className="text-xs">
                  Address
                </Label>
                <Textarea
                  id="company-address"
                  value={companyDetails.address || ""}
                  onChange={(e) => setCompanyDetails({ ...companyDetails, address: e.target.value })}
                  className="text-xs"
                  rows={3}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label htmlFor="company-phone" className="text-xs">
                    Phone
                  </Label>
                  <Input
                    id="company-phone"
                    value={companyDetails.phone || ""}
                    onChange={(e) => setCompanyDetails({ ...companyDetails, phone: e.target.value })}
                    className="h-8 text-xs"
                  />
                </div>

                <div className="space-y-1">
                  <Label htmlFor="company-email" className="text-xs">
                    Email
                  </Label>
                  <Input
                    id="company-email"
                    type="email"
                    value={companyDetails.email || ""}
                    onChange={(e) => setCompanyDetails({ ...companyDetails, email: e.target.value })}
                    className="h-8 text-xs"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <Label htmlFor="company-website" className="text-xs">
                  Website
                </Label>
                <Input
                  id="company-website"
                  value={companyDetails.website || ""}
                  onChange={(e) => setCompanyDetails({ ...companyDetails, website: e.target.value })}
                  className="h-8 text-xs"
                />
              </div>

              <div className="space-y-1">
                <Label htmlFor="company-logo" className="text-xs">
                  Logo
                </Label>
                <div className="flex items-center gap-3">
                  {companyDetails.logo && (
                    <div className="w-12 h-12 border rounded flex items-center justify-center overflow-hidden">
                      <img
                        src={companyDetails.logo || "/placeholder.svg"}
                        alt="Company logo"
                        className="max-w-full max-h-full"
                      />
                    </div>
                  )}
                  <Button variant="outline" size="sm" className="h-8 text-xs">
                    Upload Logo
                  </Button>
                </div>
                <p className="text-[10px] text-muted-foreground">Recommended size: 200x200 pixels</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="financial">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">Financial Settings</CardTitle>
              <CardDescription className="text-xs">Configure tax and profit settings</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="tax-enabled" className="text-xs">
                      Enable Tax
                    </Label>
                    <p className="text-[10px] text-muted-foreground">Include tax in calculations</p>
                  </div>
                  <Switch
                    id="tax-enabled"
                    checked={localSettings.taxEnabled}
                    onCheckedChange={(checked) => handleLocalSettingChange("taxEnabled", checked)}
                  />
                </div>

                {localSettings.taxEnabled && (
                  <div className="space-y-1">
                    <Label htmlFor="tax-rate" className="text-xs">
                      Tax Rate (%)
                    </Label>
                    <Input
                      id="tax-rate"
                      type="number"
                      min="0"
                      max="100"
                      step="0.1"
                      value={localSettings.taxRate}
                      onChange={(e) => handleLocalSettingChange("taxRate", Number.parseFloat(e.target.value) || 0)}
                      className="h-8 text-xs"
                    />
                  </div>
                )}
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="profit-enabled" className="text-xs">
                      Enable Profit
                    </Label>
                    <p className="text-[10px] text-muted-foreground">Include profit margin in calculations</p>
                  </div>
                  <Switch
                    id="profit-enabled"
                    checked={localSettings.profitEnabled}
                    onCheckedChange={(checked) => handleLocalSettingChange("profitEnabled", checked)}
                  />
                </div>

                {localSettings.profitEnabled && (
                  <>
                    <div className="space-y-1">
                      <Label htmlFor="profit-rate" className="text-xs">
                        Profit Rate (%)
                      </Label>
                      <Input
                        id="profit-rate"
                        type="number"
                        min="0"
                        max="100"
                        step="0.1"
                        value={localSettings.profitRate}
                        onChange={(e) => handleLocalSettingChange("profitRate", Number.parseFloat(e.target.value) || 0)}
                        className="h-8 text-xs"
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <Label htmlFor="profit-visible" className="text-xs">
                          Show Profit
                        </Label>
                        <p className="text-[10px] text-muted-foreground">Display profit as a separate line item</p>
                      </div>
                      <Switch
                        id="profit-visible"
                        checked={localSettings.profitVisible}
                        onCheckedChange={(checked) => handleLocalSettingChange("profitVisible", checked)}
                      />
                    </div>
                  </>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="templates">
          <DocumentTemplateConfig
            settings={localSettings}
            onSettingsChange={(newSettings) => setLocalSettings(newSettings)}
            templates={templates}
            customers={customers}
            projects={projects}
            onPreview={(data) => {
              console.log("Preview document:", data)
              toast({
                title: "Preview generated",
                description: `${data.type === "quote" ? "Quote" : "Invoice"} preview has been generated.`,
              })
            }}
            onGenerate={(data) => {
              console.log("Generate document:", data)
              toast({
                title: "Document generated",
                description: `${data.type === "quote" ? "Quote" : "Invoice"} has been generated successfully.`,
              })
            }}
          />
        </TabsContent>
      </Tabs>
    </div>
  )
}
