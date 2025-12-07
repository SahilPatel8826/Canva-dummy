"use client"

import type React from "react"

import { useEditor } from "@/lib/editor-context"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  Layers,
  Type,
  ImageIcon,
  Square,
  Eye,
  EyeOff,
  Lock,
  Unlock,
  GripVertical,
  ChevronLeft,
  ChevronRight,
} from "lucide-react"
import { useState } from "react"

export function LayersPanel() {
  const { state, selectElement, toggleVisibility, toggleLock, reorderElements } = useEditor()

  const [isCollapsed, setIsCollapsed] = useState(false)

  const getElementIcon = (type: string) => {
    switch (type) {
      case "text":
        return <Type className="h-4 w-4" />
      case "image":
        return <ImageIcon className="h-4 w-4" />
      case "shape":
        return <Square className="h-4 w-4" />
      default:
        return <Layers className="h-4 w-4" />
    }
  }

  // Reverse elements for layer display (top element first)
  const layerElements = [...state.elements].reverse()

  const handleDragStart = (e: React.DragEvent, index: number) => {
    e.dataTransfer.setData("layerIndex", index.toString())
  }

  const handleDrop = (e: React.DragEvent, dropIndex: number) => {
    e.preventDefault()
    const dragIndex = Number.parseInt(e.dataTransfer.getData("layerIndex"))
    if (dragIndex === dropIndex) return

    const newElements = [...layerElements]
    const [draggedElement] = newElements.splice(dragIndex, 1)
    newElements.splice(dropIndex, 0, draggedElement)

    // Reverse back before saving
    reorderElements([...newElements].reverse())
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
  }

  if (isCollapsed) {
    return (
      <div className="flex h-full w-12 flex-col border-r border-border bg-card">
        <Button variant="ghost" size="icon" onClick={() => setIsCollapsed(false)} className="m-2">
          <ChevronRight className="h-4 w-4" />
        </Button>
        <div className="flex flex-1 flex-col items-center gap-2 pt-4">
          <Layers className="h-5 w-5 text-muted-foreground" />
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-full w-64 flex-col border-r border-border bg-card">
      {/* Header */}
      <div className="flex h-12 items-center justify-between border-b border-border px-4">
        <div className="flex items-center gap-2">
          <Layers className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm font-medium">Layers</span>
        </div>
        <Button variant="ghost" size="icon" onClick={() => setIsCollapsed(true)} className="h-8 w-8">
          <ChevronLeft className="h-4 w-4" />
        </Button>
      </div>

      {/* Layer List */}
      <ScrollArea className="flex-1">
        <div className="p-2">
          {layerElements.length === 0 ? (
            <p className="p-4 text-center text-sm text-muted-foreground">No elements</p>
          ) : (
            <div className="space-y-1">
              {layerElements.map((element, index) => (
                <div
                  key={element.id}
                  draggable
                  onDragStart={(e) => handleDragStart(e, index)}
                  onDrop={(e) => handleDrop(e, index)}
                  onDragOver={handleDragOver}
                  onClick={() => selectElement(element.id)}
                  className={`
                    group flex cursor-pointer items-center gap-2 rounded-lg p-2 transition-colors
                    ${state.selectedId === element.id ? "bg-primary/20 text-primary" : "hover:bg-secondary"}
                    ${!element.visible ? "opacity-50" : ""}
                  `}
                >
                  {/* Drag Handle */}
                  <GripVertical className="h-4 w-4 cursor-grab text-muted-foreground opacity-0 group-hover:opacity-100" />

                  {/* Icon */}
                  <div className="flex h-8 w-8 items-center justify-center rounded bg-secondary">
                    {getElementIcon(element.type)}
                  </div>

                  {/* Name */}
                  <span className="flex-1 truncate text-sm">{element.name}</span>

                  {/* Actions */}
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6"
                      onClick={(e) => {
                        e.stopPropagation()
                        toggleVisibility(element.id)
                      }}
                    >
                      {element.visible ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6"
                      onClick={(e) => {
                        e.stopPropagation()
                        toggleLock(element.id)
                      }}
                    >
                      {element.locked ? <Lock className="h-3 w-3" /> : <Unlock className="h-3 w-3" />}
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </ScrollArea>

      {/* Help Text */}
      <div className="border-t border-border p-3">
        <p className="text-xs text-muted-foreground">Drag layers to reorder. Click to select.</p>
      </div>
    </div>
  )
}
