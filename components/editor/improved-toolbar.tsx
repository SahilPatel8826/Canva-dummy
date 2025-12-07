"use client"

import { useEditor } from "@/lib/editor-context"
import { Button } from "@/components/ui/button"
import { Slider } from "@/components/ui/slider"
import { Separator } from "@/components/ui/separator"
import { Grid3X3, ZoomIn, ZoomOut, Maximize2, Type, ImageIcon, Square, Undo2, Redo2, Magnet } from "lucide-react"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { CanvasBackgroundPanel } from "@/components/editor/canvas-background-panel"
import { AlignmentTools } from "@/components/editor/alignment-tools"

export function ImprovedToolbar() {
  const { state, setZoom, toggleGrid, toggleSnapToGrid, undo, redo, canUndo, canRedo } = useEditor()

  const textCount = state.elements.filter((el) => el.type === "text").length
  const imageCount = state.elements.filter((el) => el.type === "image").length
  const shapeCount = state.elements.filter((el) => el.type === "shape").length

  return (
    <TooltipProvider delayDuration={300}>
      <div className="flex h-14 items-center justify-between border-b border-border bg-card px-4">
        {/* Left - Undo/Redo & Canvas Tools */}
        <div className="flex items-center gap-2">
          {/* Undo/Redo */}
          <div className="flex items-center gap-1">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="ghost" size="icon" onClick={undo} disabled={!canUndo} className="h-8 w-8">
                  <Undo2 className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Undo (Ctrl+Z)</TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="ghost" size="icon" onClick={redo} disabled={!canRedo} className="h-8 w-8">
                  <Redo2 className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Redo (Ctrl+Y)</TooltipContent>
            </Tooltip>
          </div>

          <Separator orientation="vertical" className="h-6" />

          {/* Canvas Background */}
          <CanvasBackgroundPanel />

          {/* Alignment Tools */}
          <AlignmentTools />

          <Separator orientation="vertical" className="h-6" />

          {/* Element Stats */}
          <div className="flex items-center gap-3 text-sm">
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="flex items-center gap-1.5 text-muted-foreground">
                  <Type className="h-4 w-4" />
                  <span>{textCount}</span>
                </div>
              </TooltipTrigger>
              <TooltipContent>
                {textCount} text element{textCount !== 1 ? "s" : ""}
              </TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <div className="flex items-center gap-1.5 text-muted-foreground">
                  <ImageIcon className="h-4 w-4" />
                  <span>{imageCount}</span>
                </div>
              </TooltipTrigger>
              <TooltipContent>
                {imageCount} image{imageCount !== 1 ? "s" : ""}
              </TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <div className="flex items-center gap-1.5 text-muted-foreground">
                  <Square className="h-4 w-4" />
                  <span>{shapeCount}</span>
                </div>
              </TooltipTrigger>
              <TooltipContent>
                {shapeCount} shape{shapeCount !== 1 ? "s" : ""}
              </TooltipContent>
            </Tooltip>
          </div>
        </div>

        {/* Center - Selection Info */}
        <div className="hidden md:block text-xs text-muted-foreground bg-secondary px-3 py-1.5 rounded-full">
          {state.selectedIds.length > 1
            ? `${state.selectedIds.length} elements selected`
            : state.selectedId
              ? "1 element selected"
              : "Click to select • Double-click text to edit"}
        </div>

        {/* Right - Zoom & Grid */}
        <div className="flex items-center gap-2">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant={state.snapToGrid ? "secondary" : "ghost"}
                size="icon"
                onClick={toggleSnapToGrid}
                className="h-8 w-8"
              >
                <Magnet className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Snap to Grid</TooltipContent>
          </Tooltip>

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
            <TooltipContent>Toggle Grid</TooltipContent>
          </Tooltip>

          <div className="flex items-center gap-2 rounded-lg bg-secondary px-3 py-1.5">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setZoom(state.zoom - 0.1)}
                  disabled={state.zoom <= 0.1}
                  className="h-7 w-7"
                >
                  <ZoomOut className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Zoom Out</TooltipContent>
            </Tooltip>

            <div className="w-24">
              <Slider
                value={[state.zoom * 100]}
                min={10}
                max={300}
                step={5}
                onValueChange={([value]) => setZoom(value / 100)}
                className="cursor-pointer"
              />
            </div>

            <span className="w-12 text-center text-xs font-medium tabular-nums">{Math.round(state.zoom * 100)}%</span>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setZoom(state.zoom + 0.1)}
                  disabled={state.zoom >= 3}
                  className="h-7 w-7"
                >
                  <ZoomIn className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Zoom In</TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="ghost" size="icon" onClick={() => setZoom(1)} className="h-7 w-7">
                  <Maximize2 className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Reset to 100%</TooltipContent>
            </Tooltip>
          </div>
        </div>
      </div>
    </TooltipProvider>
  )
}
