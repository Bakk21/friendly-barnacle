"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import { Search, ArrowRight } from "lucide-react"

export function SavedModulesList({
  savedModuleWorks = [],
  savedStages = [],
  onLoadSavedModule,
  onLoadSavedStage,
  settings,
}) {
  const [searchTerm, setSearchTerm] = useState("")
  const [activeTab, setActiveTab] = useState("modules")

  // Filter saved items based on search term
  const filteredModules = savedModuleWorks.filter((module) =>
    module.name.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const filteredStages = savedStages.filter((stage) => stage.name.toLowerCase().includes(searchTerm.toLowerCase()))

  return (
    <div className="w-full h-full flex flex-col">
      <div className="p-3 border-b bg-muted/20">
        <div className="relative mb-3">
          <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search saved items..."
            className="pl-8 h-9"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="w-full">
            <TabsTrigger value="modules" className="flex-1">
              Modules
            </TabsTrigger>
            <TabsTrigger value="stages" className="flex-1">
              Stages
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      <div className="flex-1 overflow-y-auto p-3">
        <TabsContent value="modules" className="m-0 p-0">
          <div className="space-y-3">
            {filteredModules.length === 0 ? (
              <p className="text-center text-muted-foreground py-4">
                {searchTerm ? "No matching modules found" : "No saved modules"}
              </p>
            ) : (
              filteredModules.map((moduleWork) => (
                <Card key={moduleWork.id} className="overflow-hidden">
                  <CardContent className="p-3">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <h3 className="font-medium text-sm">{moduleWork.name}</h3>
                        <p className="text-xs text-muted-foreground">
                          {moduleWork.stages.length} stages • {settings.currency}
                          {moduleWork.total.toFixed(2)}
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                          Saved: {new Date(moduleWork.savedAt || Date.now()).toLocaleDateString()}
                        </p>
                      </div>
                      <Button
                        size="sm"
                        className="h-8"
                        onClick={() => onLoadSavedModule && onLoadSavedModule(moduleWork)}
                      >
                        Use <ArrowRight className="ml-1 h-3 w-3" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </TabsContent>

        <TabsContent value="stages" className="m-0 p-0">
          <div className="space-y-3">
            {filteredStages.length === 0 ? (
              <p className="text-center text-muted-foreground py-4">
                {searchTerm ? "No matching stages found" : "No saved stages"}
              </p>
            ) : (
              filteredStages.map((stage) => (
                <Card key={stage.id} className="overflow-hidden">
                  <CardContent className="p-3">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <h3 className="font-medium text-sm">{stage.name}</h3>
                        <p className="text-xs text-muted-foreground">
                          {stage.category || "General"} • {(stage.items || []).length} items • {settings.currency}
                          {stage.total.toFixed(2)}
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                          Saved: {new Date(stage.savedAt || Date.now()).toLocaleDateString()}
                        </p>
                      </div>
                      <Button size="sm" className="h-8" onClick={() => onLoadSavedStage && onLoadSavedStage(stage)}>
                        Use <ArrowRight className="ml-1 h-3 w-3" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </TabsContent>
      </div>
    </div>
  )
}
