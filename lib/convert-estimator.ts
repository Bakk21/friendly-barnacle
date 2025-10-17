import type { Stage, Item, Estimate } from "./types"

// Convert from JobEstimator format to EstimatorTool format
export function convertJobEstimatorToEstimatorTool(sections) {
  const stages: Stage[] = sections.map((section) => {
    // Convert materials to items
    const materialItems: Item[] = section.materials.map((material) => ({
      id: `material-${material.id}`,
      description: material.name,
      category: "Material",
      unit: material.unit,
      quantity: material.qty,
      unitPrice: material.priceIncVAT,
    }))

    // Convert labor to items
    const laborItems: Item[] = section.labor.map((labor) => ({
      id: `labor-${labor.id}`,
      description: labor.name,
      category: "Labour",
      unit: labor.unit,
      quantity: labor.qty,
      unitPrice: labor.priceExcVAT,
    }))

    return {
      id: section.id.toString(),
      name: section.title,
      items: [...materialItems, ...laborItems],
    }
  })

  const estimate: Estimate = {
    id: Date.now().toString(),
    name: "Converted Estimate",
    stages,
    createdAt: new Date().toISOString(),
    taxSettings: { enabled: false, rate: 20 },
    profitSettings: { enabled: false, rate: 10, visible: true },
  }

  return estimate
}

// Convert from EstimatorTool format to JobEstimator format
export function convertEstimatorToolToJobEstimator(estimate: Estimate) {
  // Ensure estimate has the required properties
  const safeEstimate = {
    ...estimate,
    taxSettings: estimate.taxSettings || { enabled: false, rate: 20 },
    profitSettings: estimate.profitSettings || { enabled: false, rate: 10, visible: true },
  }

  const sections = safeEstimate.stages.map((stage) => {
    // Separate items into materials and labor
    const materials = stage.items
      .filter((item) => item.category === "Material")
      .map((item, index) => ({
        id: index + 1,
        name: item.description,
        wastage: "0%",
        qty: item.quantity,
        unit: item.unit,
        priceIncVAT: item.unitPrice,
        total: item.quantity * item.unitPrice,
      }))

    const labor = stage.items
      .filter((item) => item.category === "Labour" || item.category === "Preparation")
      .map((item, index) => ({
        id: index + 1,
        name: item.description,
        tradesperson: item.category === "Labour" ? "General" : "Preparation",
        qty: item.quantity,
        unit: item.unit,
        priceExcVAT: item.unitPrice,
        total: item.quantity * item.unitPrice,
      }))

    const materialsTotal = materials.reduce((sum, m) => sum + m.total, 0)
    const laborTotal = labor.reduce((sum, l) => sum + l.total, 0)

    return {
      id: Number.parseInt(stage.id) || Date.now(),
      title: stage.name,
      area: "",
      expanded: true,
      total: materialsTotal + laborTotal,
      materials,
      labor,
      materialsTotal,
      laborTotal,
    }
  })

  return sections
}
