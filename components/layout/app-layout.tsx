"use client"

import type React from "react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { ChevronLeft, ChevronRight, Menu } from "lucide-react"
import { cn } from "@/lib/utils"

interface AppLayoutProps {
  leftPanel: React.ReactNode
  mainContent: React.ReactNode
  rightPanel?: React.ReactNode
  bottomPanel?: React.ReactNode
}

export function AppLayout({ leftPanel, mainContent, rightPanel, bottomPanel }: AppLayoutProps) {
  const [leftCollapsed, setLeftCollapsed] = useState(false)
  const [rightCollapsed, setRightCollapsed] = useState(false)
  const [bottomCollapsed, setBottomCollapsed] = useState(false)

  return (
    <div className="w-full h-full flex flex-col">
      <div className="flex-1 flex min-h-0 w-full">
        {/* Left Panel */}
        <div
          className={cn(
            "border-r bg-background flex flex-col transition-all duration-300 flex-shrink-0",
            leftCollapsed ? "w-10" : "w-80",
          )}
        >
          {leftCollapsed ? (
            <div className="p-2">
              <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => setLeftCollapsed(false)}>
                <Menu className="h-4 w-4" />
              </Button>
            </div>
          ) : (
            <>
              <div className="flex justify-between items-center p-3 border-b bg-muted/30">
                <h3 className="text-sm font-medium">Modules</h3>
                <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => setLeftCollapsed(true)}>
                  <ChevronLeft className="h-4 w-4" />
                </Button>
              </div>
              <div className="flex-1 overflow-y-auto overflow-x-hidden w-full">{leftPanel}</div>
            </>
          )}
        </div>

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col min-w-0 w-full">
          {/* Main Content */}
          <div className="flex-1 overflow-hidden w-full">{mainContent}</div>

          {/* Bottom Panel */}
          {bottomPanel && (
            <div
              className={cn(
                "border-t bg-background transition-all duration-300 w-full",
                bottomCollapsed ? "h-8" : "h-48",
              )}
            >
              <div className="flex justify-between items-center p-3 border-b bg-muted/30">
                <h3 className="text-sm font-medium">Summary</h3>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6"
                  onClick={() => setBottomCollapsed(!bottomCollapsed)}
                >
                  {bottomCollapsed ? (
                    <ChevronRight className="h-4 w-4 rotate-90" />
                  ) : (
                    <ChevronRight className="h-4 w-4 -rotate-90" />
                  )}
                </Button>
              </div>
              {!bottomCollapsed && <div className="p-3 flex-1 overflow-auto w-full">{bottomPanel}</div>}
            </div>
          )}
        </div>

        {/* Right Panel */}
        {rightPanel && (
          <div
            className={cn(
              "border-l bg-background flex flex-col transition-all duration-300 flex-shrink-0",
              rightCollapsed ? "w-10" : "w-80",
            )}
          >
            {rightCollapsed ? (
              <div className="p-2">
                <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => setRightCollapsed(false)}>
                  <Menu className="h-4 w-4" />
                </Button>
              </div>
            ) : (
              <>
                <div className="flex justify-between items-center p-3 border-b bg-muted/30">
                  <h3 className="text-sm font-medium">Stages</h3>
                  <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => setRightCollapsed(true)}>
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
                <div className="flex-1 overflow-auto w-full">{rightPanel}</div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
