"use client"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import type { TaxSettings, ProfitSettings } from "@/lib/types"

interface EstimateSettingsProps {
  taxSettings: TaxSettings
  profitSettings: ProfitSettings
  onTaxSettingsChange: (settings: TaxSettings) => void
  onProfitSettingsChange: (settings: ProfitSettings) => void
}

export function EstimateSettings({
  taxSettings,
  profitSettings,
  onTaxSettingsChange,
  onProfitSettingsChange,
}: EstimateSettingsProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Label htmlFor="tax-enabled" className="flex items-center space-x-2">
          <span>Enable Tax</span>
          <Switch
            id="tax-enabled"
            checked={taxSettings.enabled}
            onCheckedChange={(checked) => onTaxSettingsChange({ ...taxSettings, enabled: checked })}
          />
        </Label>
        {taxSettings.enabled && (
          <div className="flex items-center space-x-2">
            <Label htmlFor="tax-rate">Tax Rate (%)</Label>
            <Input
              id="tax-rate"
              type="number"
              value={taxSettings.rate}
              onChange={(e) => onTaxSettingsChange({ ...taxSettings, rate: Number.parseFloat(e.target.value) || 0 })}
              className="w-20"
            />
          </div>
        )}
      </div>

      <div className="flex items-center justify-between">
        <Label htmlFor="profit-enabled" className="flex items-center space-x-2">
          <span>Enable Profit</span>
          <Switch
            id="profit-enabled"
            checked={profitSettings.enabled}
            onCheckedChange={(checked) => onProfitSettingsChange({ ...profitSettings, enabled: checked })}
          />
        </Label>
        {profitSettings.enabled && (
          <>
            <div className="flex items-center space-x-2">
              <Label htmlFor="profit-rate">Profit Rate (%)</Label>
              <Input
                id="profit-rate"
                type="number"
                value={profitSettings.rate}
                onChange={(e) =>
                  onProfitSettingsChange({ ...profitSettings, rate: Number.parseFloat(e.target.value) || 0 })
                }
                className="w-20"
              />
            </div>
            <Label htmlFor="profit-visible" className="flex items-center space-x-2">
              <span>Show Profit</span>
              <Switch
                id="profit-visible"
                checked={profitSettings.visible}
                onCheckedChange={(checked) => onProfitSettingsChange({ ...profitSettings, visible: checked })}
              />
            </Label>
          </>
        )}
      </div>
    </div>
  )
}
