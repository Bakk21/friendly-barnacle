"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { generateId } from "./utils"
import { X, Plus, Save, Paintbrush } from "lucide-react"

export function SprayCabinetsStageBuilder({ onCreateStage, onClose }) {
  // Basic stage information
  const [stageName, setStageName] = useState("Spray Kitchen Cabinets/Doors")
  const [activeTab, setActiveTab] = useState("cabinet-details")

  // Cabinet details
  const [cabinetDoors, setCabinetDoors] = useState(10)
  const [drawerFronts, setDrawerFronts] = useState(5)
  const [cabinetBoxes, setCabinetBoxes] = useState(8)
  const [totalSurfaceArea, setTotalSurfaceArea] = useState(15) // in square meters
  const [cabinetMaterial, setCabinetMaterial] = useState("mdf")
  const [cabinetCondition, setCabinetCondition] = useState("good")

  // Finish options
  const [finishType, setFinishType] = useState("paint")
  const [finishColor, setFinishColor] = useState("white")
  const [finishSheen, setFinishSheen] = useState("satin")
  const [coatsRequired, setCoatsRequired] = useState(2)

  // Preparation options
  const [requiresSanding, setRequiresSanding] = useState(true)
  const [requiresPriming, setRequiresPriming] = useState(true)
  const [requiresRepairs, setRequiresRepairs] = useState(false)
  const [requiresHardwareRemoval, setRequiresHardwareRemoval] = useState(true)

  // Labor and materials
  const [laborRate, setLaborRate] = useState(35)
  const [estimatedHours, setEstimatedHours] = useState(16)
  const [materialsList, setMaterialsList] = useState([
    { id: "primer", name: "High Adhesion Primer", quantity: 1, unit: "gallon", unitPrice: 45, total: 45 },
    { id: "paint", name: "Cabinet Paint", quantity: 2, unit: "gallon", unitPrice: 65, total: 130 },
    { id: "sandpaper", name: "Sandpaper Assortment", quantity: 1, unit: "pack", unitPrice: 25, total: 25 },
    { id: "brushes", name: "Brushes and Rollers", quantity: 1, unit: "set", unitPrice: 30, total: 30 },
    { id: "masking", name: "Masking Materials", quantity: 1, unit: "set", unitPrice: 20, total: 20 },
  ])

  // Equipment
  const [equipmentList, setEquipmentList] = useState([
    { id: "sprayer", name: "Paint Sprayer", quantity: 1, unit: "day", unitPrice: 75, total: 75 },
    { id: "dropcloth", name: "Drop Cloths", quantity: 1, unit: "set", unitPrice: 15, total: 15 },
  ])

  // Summary calculations
  const [laborTotal, setLaborTotal] = useState(0)
  const [materialsTotal, setMaterialsTotal] = useState(0)
  const [equipmentTotal, setEquipmentTotal] = useState(0)
  const [stageTotal, setStageTotal] = useState(0)

  // Calculate totals when inputs change
  useEffect(() => {
    // Calculate labor total
    const newLaborTotal = laborRate * estimatedHours
    setLaborTotal(newLaborTotal)

    // Calculate materials total
    const newMaterialsTotal = materialsList.reduce((sum, item) => sum + item.total, 0)
    setMaterialsTotal(newMaterialsTotal)

    // Calculate equipment total
    const newEquipmentTotal = equipmentList.reduce((sum, item) => sum + item.total, 0)
    setEquipmentTotal(newEquipmentTotal)

    // Calculate stage total
    setStageTotal(newLaborTotal + newMaterialsTotal + newEquipmentTotal)
  }, [laborRate, estimatedHours, materialsList, equipmentList])

  // Update estimated hours based on cabinet details
  useEffect(() => {
    // Base hours calculation
    let baseHours = 8

    // Add hours based on number of doors and drawers
    const totalPieces = cabinetDoors + drawerFronts
    baseHours += totalPieces * 0.5

    // Add hours for preparation
    if (requiresSanding) baseHours += 2
    if (requiresPriming) baseHours += 2
    if (requiresRepairs) baseHours += 3
    if (requiresHardwareRemoval) baseHours += 1

    // Add hours based on number of coats
    baseHours += (coatsRequired - 1) * 4

    // Adjust based on cabinet condition
    if (cabinetCondition === "poor") baseHours *= 1.3

    setEstimatedHours(Math.round(baseHours))
  }, [
    cabinetDoors,
    drawerFronts,
    cabinetCondition,
    requiresSanding,
    requiresPriming,
    requiresRepairs,
    requiresHardwareRemoval,
    coatsRequired,
  ])

  // Update materials based on cabinet details
  useEffect(() => {
    // Calculate primer quantity based on surface area and whether priming is required
    const primerQuantity = requiresPriming ? Math.ceil(totalSurfaceArea / 10) : 0

    // Calculate paint quantity based on surface area and number of coats
    const paintQuantity = Math.ceil((totalSurfaceArea * coatsRequired) / 8)

    // Update materials list with new quantities
    setMaterialsList((prev) => {
      const updated = [...prev]

      // Update primer
      const primerIndex = updated.findIndex((item) => item.id === "primer")
      if (primerIndex >= 0) {
        updated[primerIndex] = {
          ...updated[primerIndex],
          quantity: primerQuantity,
          total: primerQuantity * updated[primerIndex].unitPrice,
        }
      }

      // Update paint
      const paintIndex = updated.findIndex((item) => item.id === "paint")
      if (paintIndex >= 0) {
        updated[paintIndex] = {
          ...updated[paintIndex],
          quantity: paintQuantity,
          total: paintQuantity * updated[paintIndex].unitPrice,
        }
      }

      return updated
    })
  }, [totalSurfaceArea, requiresPriming, coatsRequired])

  // Handle adding a new material
  const handleAddMaterial = () => {
    const newMaterial = {
      id: `material-${Date.now()}`,
      name: "New Material",
      quantity: 1,
      unit: "each",
      unitPrice: 0,
      total: 0,
    }
    setMaterialsList([...materialsList, newMaterial])
  }

  // Handle updating a material
  const handleUpdateMaterial = (id, field, value) => {
    setMaterialsList((prev) => {
      return prev.map((item) => {
        if (item.id === id) {
          const updatedItem = { ...item, [field]: value }
          // Recalculate total if quantity or unitPrice changes
          if (field === "quantity" || field === "unitPrice") {
            updatedItem.total = updatedItem.quantity * updatedItem.unitPrice
          }
          return updatedItem
        }
        return item
      })
    })
  }

  // Handle removing a material
  const handleRemoveMaterial = (id) => {
    setMaterialsList((prev) => prev.filter((item) => item.id !== id))
  }

  // Handle adding a new equipment item
  const handleAddEquipment = () => {
    const newEquipment = {
      id: `equipment-${Date.now()}`,
      name: "New Equipment",
      quantity: 1,
      unit: "day",
      unitPrice: 0,
      total: 0,
    }
    setEquipmentList([...equipmentList, newEquipment])
  }

  // Handle updating an equipment item
  const handleUpdateEquipment = (id, field, value) => {
    setEquipmentList((prev) => {
      return prev.map((item) => {
        if (item.id === id) {
          const updatedItem = { ...item, [field]: value }
          // Recalculate total if quantity or unitPrice changes
          if (field === "quantity" || field === "unitPrice") {
            updatedItem.total = updatedItem.quantity * updatedItem.unitPrice
          }
          return updatedItem
        }
        return item
      })
    })
  }

  // Handle removing an equipment item
  const handleRemoveEquipment = (id) => {
    setEquipmentList((prev) => prev.filter((item) => item.id !== id))
  }

  // Handle creating the stage
  const handleCreateStage = () => {
    // Create labor items
    const laborItems = [
      {
        id: generateId("labour"),
        type: "labour",
        name: "Cabinet Spraying Labor",
        tradesperson: "Painter",
        quantity: estimatedHours,
        unit: "hour",
        price: laborRate,
        total: laborTotal,
      },
    ]

    // Create material items
    const materialItems = materialsList.map((material) => ({
      id: generateId("material"),
      type: "material",
      name: material.name,
      quantity: material.quantity,
      unit: material.unit,
      price: material.unitPrice,
      total: material.total,
    }))

    // Create equipment items
    const equipmentItems = equipmentList.map((equipment) => ({
      id: generateId("plant"),
      type: "plant",
      name: equipment.name,
      quantity: equipment.quantity,
      unit: equipment.unit,
      price: equipment.unitPrice,
      total: equipment.total,
    }))

    // Create preparation items if needed
    const prepItems = []
    if (requiresHardwareRemoval) {
      prepItems.push({
        id: generateId("preparation"),
        type: "preparation",
        name: "Hardware Removal and Reinstallation",
        quantity: 1,
        unit: "job",
        price: 75,
        total: 75,
      })
    }

    // Combine all items
    const allItems = [...laborItems, ...materialItems, ...equipmentItems, ...prepItems]

    // Create the stage object
    const stage = {
      id: generateId("stage"),
      name: stageName,
      category: "Kitchen",
      items: allItems,
      total: stageTotal,
      metadata: {
        cabinetDoors,
        drawerFronts,
        cabinetBoxes,
        totalSurfaceArea,
        cabinetMaterial,
        cabinetCondition,
        finishType,
        finishColor,
        finishSheen,
        coatsRequired,
        requiresSanding,
        requiresPriming,
        requiresRepairs,
        requiresHardwareRemoval,
      },
    }

    // Call the onCreateStage callback with the new stage
    onCreateStage(stage)
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between p-4 border-b">
        <div className="flex items-center gap-2">
          <Paintbrush className="h-5 w-5" />
          <h2 className="text-lg font-semibold">Spray Kitchen Cabinets/Doors Stage Builder</h2>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button size="sm" onClick={handleCreateStage}>
            <Save className="h-4 w-4 mr-2" />
            Create Stage
          </Button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Stage Details */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Stage Details</CardTitle>
                <CardDescription>Basic information about this stage</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="stage-name">Stage Name</Label>
                  <Input id="stage-name" value={stageName} onChange={(e) => setStageName(e.target.value)} />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Cabinet Details</CardTitle>
                <CardDescription>Information about the cabinets to be sprayed</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="cabinet-doors">Number of Cabinet Doors</Label>
                    <Input
                      id="cabinet-doors"
                      type="number"
                      min="0"
                      value={cabinetDoors}
                      onChange={(e) => setCabinetDoors(Number.parseInt(e.target.value) || 0)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="drawer-fronts">Number of Drawer Fronts</Label>
                    <Input
                      id="drawer-fronts"
                      type="number"
                      min="0"
                      value={drawerFronts}
                      onChange={(e) => setDrawerFronts(Number.parseInt(e.target.value) || 0)}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="cabinet-boxes">Number of Cabinet Boxes</Label>
                    <Input
                      id="cabinet-boxes"
                      type="number"
                      min="0"
                      value={cabinetBoxes}
                      onChange={(e) => setCabinetBoxes(Number.parseInt(e.target.value) || 0)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="surface-area">Total Surface Area (m²)</Label>
                    <Input
                      id="surface-area"
                      type="number"
                      min="0"
                      step="0.1"
                      value={totalSurfaceArea}
                      onChange={(e) => setTotalSurfaceArea(Number.parseFloat(e.target.value) || 0)}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="cabinet-material">Cabinet Material</Label>
                    <Select value={cabinetMaterial} onValueChange={setCabinetMaterial}>
                      <SelectTrigger id="cabinet-material">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="mdf">MDF</SelectItem>
                        <SelectItem value="wood">Solid Wood</SelectItem>
                        <SelectItem value="laminate">Laminate</SelectItem>
                        <SelectItem value="thermofoil">Thermofoil</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="cabinet-condition">Cabinet Condition</Label>
                    <Select value={cabinetCondition} onValueChange={setCabinetCondition}>
                      <SelectTrigger id="cabinet-condition">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="excellent">Excellent</SelectItem>
                        <SelectItem value="good">Good</SelectItem>
                        <SelectItem value="fair">Fair</SelectItem>
                        <SelectItem value="poor">Poor</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Finish Options</CardTitle>
                <CardDescription>Details about the finish to be applied</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="finish-type">Finish Type</Label>
                    <Select value={finishType} onValueChange={setFinishType}>
                      <SelectTrigger id="finish-type">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="paint">Paint</SelectItem>
                        <SelectItem value="lacquer">Lacquer</SelectItem>
                        <SelectItem value="varnish">Varnish</SelectItem>
                        <SelectItem value="stain">Stain</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="finish-color">Color</Label>
                    <Select value={finishColor} onValueChange={setFinishColor}>
                      <SelectTrigger id="finish-color">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="white">White</SelectItem>
                        <SelectItem value="offwhite">Off-White</SelectItem>
                        <SelectItem value="grey">Grey</SelectItem>
                        <SelectItem value="black">Black</SelectItem>
                        <SelectItem value="blue">Blue</SelectItem>
                        <SelectItem value="green">Green</SelectItem>
                        <SelectItem value="custom">Custom Color</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="finish-sheen">Sheen</Label>
                    <Select value={finishSheen} onValueChange={setFinishSheen}>
                      <SelectTrigger id="finish-sheen">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="flat">Flat</SelectItem>
                        <SelectItem value="eggshell">Eggshell</SelectItem>
                        <SelectItem value="satin">Satin</SelectItem>
                        <SelectItem value="semi-gloss">Semi-Gloss</SelectItem>
                        <SelectItem value="gloss">Gloss</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="coats-required">Coats Required</Label>
                    <Select
                      value={coatsRequired.toString()}
                      onValueChange={(value) => setCoatsRequired(Number.parseInt(value))}
                    >
                      <SelectTrigger id="coats-required">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1">1 Coat</SelectItem>
                        <SelectItem value="2">2 Coats</SelectItem>
                        <SelectItem value="3">3 Coats</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Preparation Requirements</CardTitle>
                <CardDescription>Preparation work needed before spraying</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center space-x-2">
                  <Checkbox id="requires-sanding" checked={requiresSanding} onCheckedChange={setRequiresSanding} />
                  <Label htmlFor="requires-sanding">Requires Sanding</Label>
                </div>

                <div className="flex items-center space-x-2">
                  <Checkbox id="requires-priming" checked={requiresPriming} onCheckedChange={setRequiresPriming} />
                  <Label htmlFor="requires-priming">Requires Priming</Label>
                </div>

                <div className="flex items-center space-x-2">
                  <Checkbox id="requires-repairs" checked={requiresRepairs} onCheckedChange={setRequiresRepairs} />
                  <Label htmlFor="requires-repairs">Requires Repairs</Label>
                </div>

                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="requires-hardware-removal"
                    checked={requiresHardwareRemoval}
                    onCheckedChange={setRequiresHardwareRemoval}
                  />
                  <Label htmlFor="requires-hardware-removal">Requires Hardware Removal</Label>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Labor, Materials, Equipment */}
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Labor</CardTitle>
                <CardDescription>Labor costs for cabinet spraying</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="labor-rate">Labor Rate (per hour)</Label>
                    <Input
                      id="labor-rate"
                      type="number"
                      min="0"
                      step="0.01"
                      value={laborRate}
                      onChange={(e) => setLaborRate(Number.parseFloat(e.target.value) || 0)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="estimated-hours">Estimated Hours</Label>
                    <Input
                      id="estimated-hours"
                      type="number"
                      min="0"
                      value={estimatedHours}
                      onChange={(e) => setEstimatedHours(Number.parseInt(e.target.value) || 0)}
                    />
                  </div>
                </div>

                <div className="flex justify-end">
                  <div className="bg-muted/20 p-3 rounded-md">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">Labor Total:</span>
                      <span className="text-lg font-bold">£{laborTotal.toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Materials</CardTitle>
                  <CardDescription>Materials needed for cabinet spraying</CardDescription>
                </div>
                <Button size="sm" variant="outline" onClick={handleAddMaterial}>
                  <Plus className="h-4 w-4 mr-1" /> Add Material
                </Button>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[300px]">Material</TableHead>
                      <TableHead>Quantity</TableHead>
                      <TableHead>Unit</TableHead>
                      <TableHead>Unit Price</TableHead>
                      <TableHead>Total</TableHead>
                      <TableHead className="w-[50px]"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {materialsList.map((material) => (
                      <TableRow key={material.id}>
                        <TableCell>
                          <Input
                            value={material.name}
                            onChange={(e) => handleUpdateMaterial(material.id, "name", e.target.value)}
                            className="h-8"
                          />
                        </TableCell>
                        <TableCell>
                          <Input
                            type="number"
                            min="0"
                            step="0.01"
                            value={material.quantity}
                            onChange={(e) =>
                              handleUpdateMaterial(material.id, "quantity", Number.parseFloat(e.target.value) || 0)
                            }
                            className="h-8 w-20"
                          />
                        </TableCell>
                        <TableCell>
                          <Select
                            value={material.unit}
                            onValueChange={(value) => handleUpdateMaterial(material.id, "unit", value)}
                          >
                            <SelectTrigger className="h-8 w-24">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="each">each</SelectItem>
                              <SelectItem value="gallon">gallon</SelectItem>
                              <SelectItem value="quart">quart</SelectItem>
                              <SelectItem value="liter">liter</SelectItem>
                              <SelectItem value="pack">pack</SelectItem>
                              <SelectItem value="set">set</SelectItem>
                              <SelectItem value="roll">roll</SelectItem>
                            </SelectContent>
                          </Select>
                        </TableCell>
                        <TableCell>
                          <Input
                            type="number"
                            min="0"
                            step="0.01"
                            value={material.unitPrice}
                            onChange={(e) =>
                              handleUpdateMaterial(material.id, "unitPrice", Number.parseFloat(e.target.value) || 0)
                            }
                            className="h-8 w-24"
                          />
                        </TableCell>
                        <TableCell className="font-medium">£{material.total.toFixed(2)}</TableCell>
                        <TableCell>
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => handleRemoveMaterial(material.id)}
                            className="h-8 w-8"
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>

                <div className="flex justify-end mt-4">
                  <div className="bg-muted/20 p-3 rounded-md">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">Materials Total:</span>
                      <span className="text-lg font-bold">£{materialsTotal.toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Equipment</CardTitle>
                  <CardDescription>Equipment needed for cabinet spraying</CardDescription>
                </div>
                <Button size="sm" variant="outline" onClick={handleAddEquipment}>
                  <Plus className="h-4 w-4 mr-1" /> Add Equipment
                </Button>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[300px]">Equipment</TableHead>
                      <TableHead>Quantity</TableHead>
                      <TableHead>Unit</TableHead>
                      <TableHead>Unit Price</TableHead>
                      <TableHead>Total</TableHead>
                      <TableHead className="w-[50px]"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {equipmentList.map((equipment) => (
                      <TableRow key={equipment.id}>
                        <TableCell>
                          <Input
                            value={equipment.name}
                            onChange={(e) => handleUpdateEquipment(equipment.id, "name", e.target.value)}
                            className="h-8"
                          />
                        </TableCell>
                        <TableCell>
                          <Input
                            type="number"
                            min="0"
                            step="0.01"
                            value={equipment.quantity}
                            onChange={(e) =>
                              handleUpdateEquipment(equipment.id, "quantity", Number.parseFloat(e.target.value) || 0)
                            }
                            className="h-8 w-20"
                          />
                        </TableCell>
                        <TableCell>
                          <Select
                            value={equipment.unit}
                            onValueChange={(value) => handleUpdateEquipment(equipment.id, "unit", value)}
                          >
                            <SelectTrigger className="h-8 w-24">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="day">day</SelectItem>
                              <SelectItem value="week">week</SelectItem>
                              <SelectItem value="each">each</SelectItem>
                              <SelectItem value="set">set</SelectItem>
                            </SelectContent>
                          </Select>
                        </TableCell>
                        <TableCell>
                          <Input
                            type="number"
                            min="0"
                            step="0.01"
                            value={equipment.unitPrice}
                            onChange={(e) =>
                              handleUpdateEquipment(equipment.id, "unitPrice", Number.parseFloat(e.target.value) || 0)
                            }
                            className="h-8 w-24"
                          />
                        </TableCell>
                        <TableCell className="font-medium">£{equipment.total.toFixed(2)}</TableCell>
                        <TableCell>
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => handleRemoveEquipment(equipment.id)}
                            className="h-8 w-8"
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>

                <div className="flex justify-end mt-4">
                  <div className="bg-muted/20 p-3 rounded-md">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">Equipment Total:</span>
                      <span className="text-lg font-bold">£{equipmentTotal.toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Stage Summary</CardTitle>
                <CardDescription>Summary of all costs for this stage</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span>Labor:</span>
                    <span>£{laborTotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Materials:</span>
                    <span>£{materialsTotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Equipment:</span>
                    <span>£{equipmentTotal.toFixed(2)}</span>
                  </div>
                  <div className="border-t pt-2 mt-2 flex justify-between font-bold">
                    <span>Stage Total:</span>
                    <span>£{stageTotal.toFixed(2)}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
