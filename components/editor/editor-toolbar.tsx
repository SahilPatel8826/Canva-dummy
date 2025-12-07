"use client"

import { useEditor } from "@/lib/editor-context"
import { Button } from "@/components/ui/button"
import { Slider } from "@/components/ui/slider"
import { Grid3X3, ZoomIn, ZoomOut, Maximize2 } from "lucide-react"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"

export function EditorToolbar() {
  const { state, setZoom, toggleGrid } = useEditor()

  return (
    <TooltipProvider delayDuration={300}>
      <div className="flex h-12 items-center justify-between border-b border-border bg-card/50 px-4">
        {/* Left - Quick tips */}
        <div className="text-xs text-muted-foreground">
          <span className="hidden md:inline">Click to select • Double-click text to edit • Drag to move</span>
        </div>

        {/* Right - Zoom Controls */}
        <div className="flex items-center gap-3">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant={state.showGrid ? "secondary" : "ghost"}
                size="icon"
                onClick={toggleGrid}
                className="h-8 w-8"
              >
                <Grid3X3 className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom">
              <p>Toggle Grid</p>
            </TooltipContent>
          </Tooltip>

          <div className="flex items-center gap-2 rounded-lg bg-secondary px-2 py-1">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setZoom(state.zoom - 0.1)}
                  disabled={state.zoom <= 0.25}
                  className="h-7 w-7"
                >
                  <ZoomOut className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom">
                <p>Zoom Out</p>
              </TooltipContent>
            </Tooltip>

            <div className="w-24">
              <Slider
                value={[state.zoom * 100]}
                min={25}
                max={200}
                step={5}
                onValueChange={([value]) => setZoom(value / 100)}
                className="cursor-pointer"
              />
            </div>

            <span className="w-12 text-center text-xs font-medium">{Math.round(state.zoom * 100)}%</span>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setZoom(state.zoom + 0.1)}
                  disabled={state.zoom >= 2}
                  className="h-7 w-7"
                >
                  <ZoomIn className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom">
                <p>Zoom In</p>
              </TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="ghost" size="icon" onClick={() => setZoom(1)} className="h-7 w-7">
                  <Maximize2 className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom">
                <p>Reset Zoom</p>
              </TooltipContent>
            </Tooltip>
          </div>
        </div>
      </div>
    </TooltipProvider>
  )
}
