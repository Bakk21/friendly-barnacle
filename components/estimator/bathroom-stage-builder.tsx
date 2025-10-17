"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Bath, Calculator, Settings, Wrench } from "lucide-react"
import type { Stage, Item } from "@/lib/types"

interface BathroomStageBuilderProps {
  onCreateStage: (stage: Stage) => void
  onClose: () => void
}

interface BathroomComponent {
  id: string
  name: string
  enabled: boolean
  quantity: number
  unitCost: number
  unit: string
}

interface BathroomSpecs {
  length: number
  width: number
  height: number
  layout: string
  suiteGrade: string
  complexity: string
}

interface LaborRates {
  fitter: number
  electrician: number
  plumber: number
  tiler: number
}

interface TimeEstimates {
  fitter: number
  electrician: number
  plumber: number
  tiler: number
}

const layoutMultipliers = {
  ensuite: 0.8,
  standard: 1.0,
  family: 1.2,
  luxury: 1.5,
  wetroom: 1.3,
}

const suiteMultipliers = {
  budget: 0.7,
  standard: 1.0,
  premium: 1.4,
  luxury: 2.0,
}

const complexityMultipliers = {
  simple: 0.9,
  standard: 1.0,
  complex: 1.4,
  bespoke: 2.0,
}

export function BathroomStageBuilder({ onCreateStage, onClose }: BathroomStageBuilderProps) {
  const [stageName, setStageName] = useState("Bathroom Fitting")

  const [specs, setSpecs] = useState<BathroomSpecs>({
    length: 2.5,
    width: 2.0,
    height: 2.4,
    layout: "standard",
    suiteGrade: "standard",
    complexity: "standard",
  })

  const [components, setComponents] = useState<BathroomComponent[]>([
    { id: "bath", name: "Bath", enabled: true, quantity: 1, unitCost: 320, unit: "unit" },
    { id: "shower", name: "Shower Enclosure", enabled: true, quantity: 1, unitCost: 280, unit: "unit" },
    { id: "toilet", name: "Toilet", enabled: true, quantity: 1, unitCost: 180, unit: "unit" },
    { id: "basin", name: "Basin", enabled: true, quantity: 1, unitCost: 120, unit: "unit" },
    { id: "vanity", name: "Vanity Unit", enabled: true, quantity: 1, unitCost: 240, unit: "unit" },
    { id: "taps", name: "Taps & Fittings", enabled: true, quantity: 3, unitCost: 85, unit: "set" },
    { id: "wall-tiles", name: "Wall Tiles", enabled: true, quantity: 15, unitCost: 28, unit: "m²" },
    { id: "floor-tiles", name: "Floor Tiles", enabled: true, quantity: 5, unitCost: 35, unit: "m²" },
    { id: "mirror", name: "Bathroom Mirror", enabled: true, quantity: 1, unitCost: 65, unit: "unit" },
    { id: "lighting", name: "Bathroom Lighting", enabled: true, quantity: 3, unitCost: 45, unit: "unit" },
    { id: "extractor", name: "Extractor Fan", enabled: true, quantity: 1, unitCost: 85, unit: "unit" },
    { id: "towel-rail", name: "Heated Towel Rail", enabled: true, quantity: 1, unitCost: 180, unit: "unit" },
    { id: "accessories", name: "Bathroom Accessories", enabled: true, quantity: 8, unitCost: 25, unit: "piece" },
  ])

  const [laborRates, setLaborRates] = useState<LaborRates>({
    fitter: 32,
    electrician: 45,
    plumber: 42,
    tiler: 28,
  })

  const [timeEstimates, setTimeEstimates] = useState<TimeEstimates>({
    fitter: 24,
    electrician: 12,
    plumber: 16,
    tiler: 20,
  })

  const [adjustments, setAdjustments] = useState({
    wasteFactor: 12,
    markup: 18,
    regionalMultiplier: 1.0,
    accessDifficulty: 1.0,
    disposalCost: 180,
  })

  const calculateTotals = () => {
    const area = specs.length * specs.width
    const layoutMult = layoutMultipliers[specs.layout as keyof typeof layoutMultipliers] || 1.0
    const suiteMult = suiteMultipliers[specs.suiteGrade as keyof typeof suiteMultipliers] || 1.0
    const complexityMult = complexityMultipliers[specs.complexity as keyof typeof complexityMultipliers] || 1.0

    // Materials cost
    const materialsSubtotal = components
      .filter((comp) => comp.enabled)
      .reduce((sum, comp) => sum + comp.quantity * comp.unitCost, 0)

    const materialsWithMultipliers = materialsSubtotal * layoutMult * suiteMult
    const materialsWithWaste = materialsWithMultipliers * (1 + adjustments.wasteFactor / 100)

    // Labor cost
    const laborSubtotal =
      timeEstimates.fitter * laborRates.fitter +
      timeEstimates.electrician * laborRates.electrician +
      timeEstimates.plumber * laborRates.plumber +
      timeEstimates.tiler * laborRates.tiler

    const laborWithMultipliers = laborSubtotal * complexityMult * adjustments.accessDifficulty

    // Total before markup
    const subtotal = materialsWithWaste + laborWithMultipliers + adjustments.disposalCost
    const subtotalWithRegional = subtotal * adjustments.regionalMultiplier

    // Final total with markup
    const total = subtotalWithRegional * (1 + adjustments.markup / 100)

    return {
      area,
      materialsSubtotal,
      materialsWithWaste,
      laborSubtotal,
      laborWithMultipliers,
      subtotal: subtotalWithRegional,
      total,
      costPerSqm: total / area,
      multipliers: {
        layout: layoutMult,
        suite: suiteMult,
        complexity: complexityMult,
      },
    }
  }

  const totals = calculateTotals()

  const handleCreateStage = () => {
    const items: Item[] = []

    // Add enabled components as items
    components
      .filter((comp) => comp.enabled)
      .forEach((comp) => {
        items.push({
          id: `bathroom-${comp.id}`,
          description: comp.name,
          quantity: comp.quantity,
          unit: comp.unit,
          unitCost: comp.unitCost,
          total: comp.quantity * comp.unitCost,
          category: "Material",
        })
      })

    // Add labor items
    if (timeEstimates.fitter > 0) {
      items.push({
        id: "bathroom-fitter-labor",
        description: "Bathroom Fitting Labor",
        quantity: timeEstimates.fitter,
        unit: "hours",
        unitCost: laborRates.fitter,
        total: timeEstimates.fitter * laborRates.fitter,
        category: "Labour",
      })
    }

    if (timeEstimates.electrician > 0) {
      items.push({
        id: "bathroom-electrical-labor",
        description: "Electrical Work",
        quantity: timeEstimates.electrician,
        unit: "hours",
        unitCost: laborRates.electrician,
        total: timeEstimates.electrician * laborRates.electrician,
        category: "Labour",
      })
    }

    if (timeEstimates.plumber > 0) {
      items.push({
        id: "bathroom-plumbing-labor",
        description: "Plumbing Work",
        quantity: timeEstimates.plumber,
        unit: "hours",
        unitCost: laborRates.plumber,
        total: timeEstimates.plumber * laborRates.plumber,
        category: "Labour",
      })
    }

    if (timeEstimates.tiler > 0) {
      items.push({
        id: "bathroom-tiling-labor",
        description: "Tiling Work",
        quantity: timeEstimates.tiler,
        unit: "hours",
        unitCost: laborRates.tiler,
        total: timeEstimates.tiler * laborRates.tiler,
        category: "Labour",
      })
    }

    // Add adjustments as separate items
    if (adjustments.disposalCost > 0) {
      items.push({
        id: "bathroom-disposal",
        description: "Existing Bathroom Disposal",
        quantity: 1,
        unit: "job",
        unitCost: adjustments.disposalCost,
        total: adjustments.disposalCost,
        category: "Other",
      })
    }

    const stage: Stage = {
      id: `bathroom-${Date.now()}`,
      name: stageName,
      items,
    }

    onCreateStage(stage)
    onClose()
  }

  return (
    <div className="w-full max-w-6xl mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Bath className="h-6 w-6 text-primary" />
          <div>
            <h2 className="text-2xl font-bold">Bathroom Stage Builder</h2>
            <p className="text-muted-foreground">Professional bathroom fitting cost calculator</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Input
            value={stageName}
            onChange={(e) => setStageName(e.target.value)}
            className="w-48"
            placeholder="Stage name"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Tabs defaultValue="specs" className="w-full">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="specs">Specifications</TabsTrigger>
              <TabsTrigger value="components">Components</TabsTrigger>
              <TabsTrigger value="labor">Labor</TabsTrigger>
              <TabsTrigger value="adjustments">Adjustments</TabsTrigger>
            </TabsList>

            <TabsContent value="specs" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Settings className="h-5 w-5" />
                    Bathroom Specifications
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <Label htmlFor="length">Length (m)</Label>
                      <Input
                        id="length"
                        type="number"
                        step="0.1"
                        value={specs.length}
                        onChange={(e) =>
                          setSpecs((prev) => ({ ...prev, length: Number.parseFloat(e.target.value) || 0 }))
                        }
                      />
                    </div>
                    <div>
                      <Label htmlFor="width">Width (m)</Label>
                      <Input
                        id="width"
                        type="number"
                        step="0.1"
                        value={specs.width}
                        onChange={(e) =>
                          setSpecs((prev) => ({ ...prev, width: Number.parseFloat(e.target.value) || 0 }))
                        }
                      />
                    </div>
                    <div>
                      <Label htmlFor="height">Height (m)</Label>
                      <Input
                        id="height"
                        type="number"
                        step="0.1"
                        value={specs.height}
                        onChange={(e) =>
                          setSpecs((prev) => ({ ...prev, height: Number.parseFloat(e.target.value) || 0 }))
                        }
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <Label>Bathroom Layout</Label>
                      <Select
                        value={specs.layout}
                        onValueChange={(value) => setSpecs((prev) => ({ ...prev, layout: value }))}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="ensuite">En-suite (0.8x)</SelectItem>
                          <SelectItem value="standard">Standard (1.0x)</SelectItem>
                          <SelectItem value="family">Family (1.2x)</SelectItem>
                          <SelectItem value="luxury">Luxury (1.5x)</SelectItem>
                          <SelectItem value="wetroom">Wet Room (1.3x)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label>Suite Grade</Label>
                      <Select
                        value={specs.suiteGrade}
                        onValueChange={(value) => setSpecs((prev) => ({ ...prev, suiteGrade: value }))}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="budget">Budget (0.7x)</SelectItem>
                          <SelectItem value="standard">Standard (1.0x)</SelectItem>
                          <SelectItem value="premium">Premium (1.4x)</SelectItem>
                          <SelectItem value="luxury">Luxury (2.0x)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label>Complexity</Label>
                      <Select
                        value={specs.complexity}
                        onValueChange={(value) => setSpecs((prev) => ({ ...prev, complexity: value }))}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="simple">Simple (0.9x)</SelectItem>
                          <SelectItem value="standard">Standard (1.0x)</SelectItem>
                          <SelectItem value="complex">Complex (1.4x)</SelectItem>
                          <SelectItem value="bespoke">Bespoke (2.0x)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="p-3 bg-muted rounded-lg">
                    <p className="text-sm">
                      <strong>Bathroom Area:</strong> {totals.area.toFixed(1)} m²
                      <span className="ml-4">
                        <strong>Applied Multipliers:</strong>
                        <Badge variant="secondary" className="ml-2">
                          Layout: {totals.multipliers.layout}x
                        </Badge>
                        <Badge variant="secondary" className="ml-1">
                          Suite: {totals.multipliers.suite}x
                        </Badge>
                        <Badge variant="secondary" className="ml-1">
                          Complexity: {totals.multipliers.complexity}x
                        </Badge>
                      </span>
                    </p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="components" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Bathroom Components</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {components.map((component) => (
                      <div key={component.id} className="flex items-center gap-4 p-3 border rounded-lg">
                        <Switch
                          checked={component.enabled}
                          onCheckedChange={(checked) =>
                            setComponents((prev) =>
                              prev.map((c) => (c.id === component.id ? { ...c, enabled: checked } : c)),
                            )
                          }
                        />
                        <div className="flex-1 grid grid-cols-4 gap-3">
                          <div>
                            <Label className="text-xs">{component.name}</Label>
                          </div>
                          <div>
                            <Input
                              type="number"
                              value={component.quantity}
                              onChange={(e) =>
                                setComponents((prev) =>
                                  prev.map((c) =>
                                    c.id === component.id
                                      ? { ...c, quantity: Number.parseInt(e.target.value) || 0 }
                                      : c,
                                  ),
                                )
                              }
                              disabled={!component.enabled}
                              className="h-8"
                            />
                            <Label className="text-xs text-muted-foreground">{component.unit}</Label>
                          </div>
                          <div>
                            <Input
                              type="number"
                              step="0.01"
                              value={component.unitCost}
                              onChange={(e) =>
                                setComponents((prev) =>
                                  prev.map((c) =>
                                    c.id === component.id
                                      ? { ...c, unitCost: Number.parseFloat(e.target.value) || 0 }
                                      : c,
                                  ),
                                )
                              }
                              disabled={!component.enabled}
                              className="h-8"
                            />
                            <Label className="text-xs text-muted-foreground">£ per {component.unit}</Label>
                          </div>
                          <div className="text-right">
                            <p className="font-medium">£{(component.quantity * component.unitCost).toFixed(2)}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="labor" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Wrench className="h-5 w-5" />
                    Labor Rates & Time Estimates
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-6">
                    <div>
                      <h4 className="font-medium mb-3">Hourly Rates (£)</h4>
                      <div className="space-y-3">
                        {Object.entries(laborRates).map(([role, rate]) => (
                          <div key={role} className="flex items-center justify-between">
                            <Label className="capitalize">{role}</Label>
                            <Input
                              type="number"
                              value={rate}
                              onChange={(e) =>
                                setLaborRates((prev) => ({ ...prev, [role]: Number.parseFloat(e.target.value) || 0 }))
                              }
                              className="w-20"
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                    <div>
                      <h4 className="font-medium mb-3">Time Estimates (hours)</h4>
                      <div className="space-y-3">
                        {Object.entries(timeEstimates).map(([role, hours]) => (
                          <div key={role} className="flex items-center justify-between">
                            <Label className="capitalize">{role}</Label>
                            <Input
                              type="number"
                              value={hours}
                              onChange={(e) =>
                                setTimeEstimates((prev) => ({
                                  ...prev,
                                  [role]: Number.parseFloat(e.target.value) || 0,
                                }))
                              }
                              className="w-20"
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                  <Separator />
                  <div className="p-3 bg-muted rounded-lg">
                    <p className="text-sm">
                      <strong>Total Labor Cost:</strong> £{totals.laborWithMultipliers.toFixed(2)}
                      <span className="ml-4 text-muted-foreground">
                        (Base: £{totals.laborSubtotal.toFixed(2)} × Complexity: {totals.multipliers.complexity}x)
                      </span>
                    </p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="adjustments" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Cost Adjustments</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-4">
                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <Label>Waste Factor</Label>
                        <span className="text-sm font-medium">{adjustments.wasteFactor}%</span>
                      </div>
                      <Slider
                        value={[adjustments.wasteFactor]}
                        onValueChange={([value]) => setAdjustments((prev) => ({ ...prev, wasteFactor: value }))}
                        max={25}
                        step={1}
                        className="w-full"
                      />
                    </div>

                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <Label>Markup Percentage</Label>
                        <span className="text-sm font-medium">{adjustments.markup}%</span>
                      </div>
                      <Slider
                        value={[adjustments.markup]}
                        onValueChange={([value]) => setAdjustments((prev) => ({ ...prev, markup: value }))}
                        max={50}
                        step={1}
                        className="w-full"
                      />
                    </div>

                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <Label>Regional Multiplier</Label>
                        <span className="text-sm font-medium">{adjustments.regionalMultiplier.toFixed(1)}x</span>
                      </div>
                      <Slider
                        value={[adjustments.regionalMultiplier]}
                        onValueChange={([value]) => setAdjustments((prev) => ({ ...prev, regionalMultiplier: value }))}
                        min={0.8}
                        max={1.5}
                        step={0.1}
                        className="w-full"
                      />
                    </div>

                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <Label>Access Difficulty</Label>
                        <span className="text-sm font-medium">{adjustments.accessDifficulty.toFixed(1)}x</span>
                      </div>
                      <Slider
                        value={[adjustments.accessDifficulty]}
                        onValueChange={([value]) => setAdjustments((prev) => ({ ...prev, accessDifficulty: value }))}
                        min={1.0}
                        max={2.0}
                        step={0.1}
                        className="w-full"
                      />
                    </div>

                    <div>
                      <Label htmlFor="disposal">Disposal Cost (£)</Label>
                      <Input
                        id="disposal"
                        type="number"
                        value={adjustments.disposalCost}
                        onChange={(e) =>
                          setAdjustments((prev) => ({ ...prev, disposalCost: Number.parseFloat(e.target.value) || 0 }))
                        }
                        className="mt-1"
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calculator className="h-5 w-5" />
                Cost Summary
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span>Materials Subtotal:</span>
                  <span>£{totals.materialsSubtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Materials + Waste:</span>
                  <span>£{totals.materialsWithWaste.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Labor Cost:</span>
                  <span>£{totals.laborWithMultipliers.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Disposal:</span>
                  <span>£{adjustments.disposalCost.toFixed(2)}</span>
                </div>
                <Separator />
                <div className="flex justify-between">
                  <span>Subtotal:</span>
                  <span>£{totals.subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Markup ({adjustments.markup}%):</span>
                  <span>£{(totals.total - totals.subtotal).toFixed(2)}</span>
                </div>
                <Separator />
                <div className="flex justify-between font-bold text-lg">
                  <span>Total:</span>
                  <span>£{totals.total.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>Cost per m²:</span>
                  <span>£{totals.costPerSqm.toFixed(2)}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="flex gap-2">
            <Button onClick={handleCreateStage} className="flex-1">
              Create Bathroom Stage
            </Button>
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
