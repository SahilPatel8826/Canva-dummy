"use client"

import type React from "react"

import { useEditor } from "@/lib/editor-context"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Input } from "@/components/ui/input"
import {
  Type,
  ImageIcon,
  Pencil,
  Upload,
  Eye,
  EyeOff,
  Lock,
  Unlock,
  Trash2,
  GripVertical,
  Copy,
  ChevronUp,
  ChevronDown,
  MousePointer,
  Layers,
  Frame,
} from "lucide-react"
import { useState, useRef } from "react"
import { cn } from "@/lib/utils"

export function QuickEditPanel() {
  const {
    state,
    selectElement,
    startEditing,
    updateElement,
    deleteElement,
    toggleVisibility,
    toggleLock,
    duplicateElement,
    bringForward,
    sendBackward,
    reorderElements,
  } = useEditor()

  const [editingName, setEditingName] = useState<string | null>(null)
  const [draggedId, setDraggedId] = useState<string | null>(null)
  const [dragOverId, setDragOverId] = useState<string | null>(null)
  const dragRef = useRef<{ startIndex: number; currentIndex: number } | null>(null)

  const handleEditText = (elementId: string) => {
    selectElement(elementId)
    startEditing(elementId)
  }

  const handleReplaceImage = (elementId: string) => {
    const input = document.createElement("input")
    input.type = "file"
    input.accept = "image/*"
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0]
      if (file) {
        const reader = new FileReader()
        reader.onload = (ev) => {
          updateElement(elementId, { src: ev.target?.result as string })
        }
        reader.readAsDataURL(file)
      }
    }
    input.click()
  }

  const handleNameDoubleClick = (elementId: string) => {
    setEditingName(elementId)
  }

  const handleNameChange = (elementId: string, newName: string) => {
    updateElement(elementId, { name: newName })
    setEditingName(null)
  }

  const handleDragStart = (e: React.DragEvent, elementId: string, index: number) => {
    setDraggedId(elementId)
    dragRef.current = { startIndex: index, currentIndex: index }
    e.dataTransfer.effectAllowed = "move"
  }

  const handleDragOver = (e: React.DragEvent, elementId: string, index: number) => {
    e.preventDefault()
    if (draggedId && elementId !== draggedId) {
      setDragOverId(elementId)
      if (dragRef.current) {
        dragRef.current.currentIndex = index
      }
    }
  }

  const handleDragEnd = () => {
    if (dragRef.current && dragRef.current.startIndex !== dragRef.current.currentIndex) {
      const reversedElements = [...state.elements].reverse()
      const draggedElement = reversedElements[dragRef.current.startIndex]
      const newElements = [...reversedElements]
      newElements.splice(dragRef.current.startIndex, 1)
      newElements.splice(dragRef.current.currentIndex, 0, draggedElement)
      reorderElements([...newElements].reverse())
    }
    setDraggedId(null)
    setDragOverId(null)
    dragRef.current = null
  }

  const handleQuickColorChange = (elementId: string, color: string) => {
    updateElement(elementId, { backgroundColor: color })
  }

  const reversedElements = [...state.elements].reverse()

  const renderLayerItem = (element: (typeof state.elements)[0], index: number) => {
    const isSelected = state.selectedIds.includes(element.id)
    const isDragged = draggedId === element.id
    const isDragOver = dragOverId === element.id

    return (
      <div
        key={element.id}
        draggable
        onDragStart={(e) => handleDragStart(e, element.id, index)}
        onDragOver={(e) => handleDragOver(e, element.id, index)}
        onDragEnd={handleDragEnd}
        className={cn(
          "group flex items-center gap-2 p-2.5 rounded-xl transition-all cursor-pointer",
          isSelected
            ? "bg-primary/10 border-2 border-primary shadow-sm"
            : "hover:bg-secondary border-2 border-transparent",
          !element.visible && "opacity-40",
          isDragged && "opacity-50 scale-95",
          isDragOver && "border-primary border-dashed bg-primary/5",
        )}
        onClick={() => selectElement(element.id)}
      >
        {/* Drag Handle */}
        <div className="cursor-grab active:cursor-grabbing touch-none">
          <GripVertical className="h-4 w-4 text-muted-foreground opacity-40 group-hover:opacity-100 transition-opacity" />
        </div>

        {/* Element Preview */}
        <div className="h-10 w-10 rounded-lg bg-secondary flex items-center justify-center flex-shrink-0 overflow-hidden border border-border">
          {element.type === "text" && (
            <div className="flex items-center justify-center w-full h-full bg-gradient-to-br from-blue-50 to-blue-100">
              <Type className="h-5 w-5 text-blue-600" />
            </div>
          )}
          {element.type === "image" && element.src ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={element.src || "/placeholder.svg"} alt="" className="h-full w-full object-cover" />
          ) : element.type === "image" ? (
            <div className="flex items-center justify-center w-full h-full bg-gradient-to-br from-green-50 to-green-100">
              <ImageIcon className="h-5 w-5 text-green-600" />
            </div>
          ) : null}
          {element.type === "shape" && (
            <div
              className="h-6 w-6 rounded"
              style={{
                backgroundColor: element.backgroundColor,
                borderRadius: element.shapeType === "circle" ? "50%" : element.borderRadius || 4,
              }}
            />
          )}
          {element.type === "frame" && (
            <div className="flex items-center justify-center w-full h-full bg-gradient-to-br from-purple-50 to-purple-100">
              <Frame className="h-5 w-5 text-purple-600" />
            </div>
          )}
        </div>

        {/* Element Name & Info */}
        <div className="flex-1 min-w-0">
          {editingName === element.id ? (
            <Input
              autoFocus
              defaultValue={element.name}
              className="h-6 text-xs px-1"
              onBlur={(e) => handleNameChange(element.id, e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  handleNameChange(element.id, e.currentTarget.value)
                } else if (e.key === "Escape") {
                  setEditingName(null)
                }
              }}
              onClick={(e) => e.stopPropagation()}
            />
          ) : (
            <p
              className="text-xs font-medium truncate cursor-text hover:text-primary transition-colors"
              onDoubleClick={(e) => {
                e.stopPropagation()
                handleNameDoubleClick(element.id)
              }}
              title="Double-click to rename"
            >
              {element.name}
            </p>
          )}
          {element.type === "text" && (
            <p className="text-[10px] text-muted-foreground truncate mt-0.5">{element.content}</p>
          )}
          {element.type === "shape" && (
            <p className="text-[10px] text-muted-foreground capitalize mt-0.5">{element.shapeType}</p>
          )}
          {element.type === "frame" && (
            <p className="text-[10px] text-muted-foreground capitalize mt-0.5">{element.frameType} frame</p>
          )}
        </div>

        {/* Quick Actions */}
        <div className="flex items-center gap-0.5">
          {/* Quick color for shapes */}
          {element.type === "shape" && (
            <div className="hidden group-hover:flex items-center gap-1 mr-1">
              {["#6366f1", "#ef4444", "#10b981", "#f59e0b"].map((color) => (
                <button
                  key={color}
                  onClick={(e) => {
                    e.stopPropagation()
                    handleQuickColorChange(element.id, color)
                  }}
                  className="h-4 w-4 rounded-full border border-white shadow-sm hover:scale-125 transition-transform"
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
          )}

          {/* Edit Button */}
          {element.type === "text" && (
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity"
              onClick={(e) => {
                e.stopPropagation()
                handleEditText(element.id)
              }}
              title="Edit text"
            >
              <Pencil className="h-3.5 w-3.5" />
            </Button>
          )}
          {(element.type === "image" || element.type === "frame") && (
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity"
              onClick={(e) => {
                e.stopPropagation()
                handleReplaceImage(element.id)
              }}
              title="Replace image"
            >
              <Upload className="h-3.5 w-3.5" />
            </Button>
          )}

          {/* Layer Order */}
          <div className="hidden group-hover:flex flex-col">
            <Button
              variant="ghost"
              size="icon"
              className="h-5 w-5"
              onClick={(e) => {
                e.stopPropagation()
                bringForward(element.id)
              }}
              title="Bring forward"
              disabled={index === 0}
            >
              <ChevronUp className="h-3 w-3" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-5 w-5"
              onClick={(e) => {
                e.stopPropagation()
                sendBackward(element.id)
              }}
              title="Send backward"
              disabled={index === reversedElements.length - 1}
            >
              <ChevronDown className="h-3 w-3" />
            </Button>
          </div>

          {/* Duplicate */}
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity"
            onClick={(e) => {
              e.stopPropagation()
              duplicateElement(element.id)
            }}
            title="Duplicate"
          >
            <Copy className="h-3.5 w-3.5" />
          </Button>

          {/* Visibility */}
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={(e) => {
              e.stopPropagation()
              toggleVisibility(element.id)
            }}
            title={element.visible ? "Hide" : "Show"}
          >
            {element.visible ? (
              <Eye className="h-3.5 w-3.5 text-muted-foreground" />
            ) : (
              <EyeOff className="h-3.5 w-3.5 text-muted-foreground" />
            )}
          </Button>

          {/* Lock */}
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={(e) => {
              e.stopPropagation()
              toggleLock(element.id)
            }}
            title={element.locked ? "Unlock" : "Lock"}
          >
            {element.locked ? (
              <Lock className="h-3.5 w-3.5 text-primary" />
            ) : (
              <Unlock className="h-3.5 w-3.5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
            )}
          </Button>

          {/* Delete */}
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7 text-destructive hover:text-destructive hover:bg-destructive/10 opacity-0 group-hover:opacity-100 transition-opacity"
            onClick={(e) => {
              e.stopPropagation()
              deleteElement(element.id)
            }}
            title="Delete"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>
    )
  }

  return (
    <ScrollArea className="flex-1">
      <div className="p-3 space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-2">
            <Layers className="h-4 w-4 text-muted-foreground" />
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Layers</p>
          </div>
          <span className="text-xs text-muted-foreground bg-secondary px-2 py-0.5 rounded-full">
            {state.elements.length}
          </span>
        </div>

        {/* Layers List */}
        <div className="space-y-1.5">{reversedElements.map((element, index) => renderLayerItem(element, index))}</div>

        {/* Empty State */}
        {state.elements.length === 0 && (
          <div className="text-center py-12 px-4">
            <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-primary/20 to-primary/5 mx-auto flex items-center justify-center mb-4">
              <MousePointer className="h-8 w-8 text-primary" />
            </div>
            <p className="text-sm font-medium">No elements yet</p>
            <p className="text-xs text-muted-foreground mt-1 max-w-[200px] mx-auto">
              Add text, shapes, or images from the sidebar to start designing
            </p>
          </div>
        )}

        {/* Help Text */}
        {state.elements.length > 0 && (
          <div className="text-[10px] text-muted-foreground text-center pt-2 border-t border-border">
            Drag to reorder layers
          </div>
        )}
      </div>
    </ScrollArea>
  )
}
