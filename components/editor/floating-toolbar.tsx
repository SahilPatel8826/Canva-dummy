"use client"

import { useEditor } from "@/lib/editor-context"
import type { CanvasElement } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { Copy, Trash2, Lock, Unlock, MoveUp, MoveDown, Eye, EyeOff } from "lucide-react"

interface FloatingToolbarProps {
  element: CanvasElement
  scale: number
}

export function FloatingToolbar({ element, scale }: FloatingToolbarProps) {
  const { duplicateElement, deleteElement, toggleLock, toggleVisibility, reorderElements, state } = useEditor()

  const handleMoveUp = () => {
    const currentIndex = state.elements.findIndex((el) => el.id === element.id)
    if (currentIndex < state.elements.length - 1) {
      const newElements = [...state.elements]
      ;[newElements[currentIndex], newElements[currentIndex + 1]] = [
        newElements[currentIndex + 1],
        newElements[currentIndex],
      ]
      reorderElements(newElements)
    }
  }

  const handleMoveDown = () => {
    const currentIndex = state.elements.findIndex((el) => el.id === element.id)
    if (currentIndex > 0) {
      const newElements = [...state.elements]
      ;[newElements[currentIndex], newElements[currentIndex - 1]] = [
        newElements[currentIndex - 1],
        newElements[currentIndex],
      ]
      reorderElements(newElements)
    }
  }

  return (
    <TooltipProvider delayDuration={200}>
      <div
        className="absolute z-50 flex items-center gap-1 rounded-lg border border-border bg-popover p-1 shadow-lg"
        style={{
          left: element.x * scale,
          top: element.y * scale - 48,
          transform: "translateY(-4px)",
        }}
      >
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => duplicateElement(element.id)}>
              <Copy className="h-4 w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="top">
            <p>Duplicate</p>
          </TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => toggleLock(element.id)}>
              {element.locked ? <Lock className="h-4 w-4" /> : <Unlock className="h-4 w-4" />}
            </Button>
          </TooltipTrigger>
          <TooltipContent side="top">
            <p>{element.locked ? "Unlock" : "Lock"}</p>
          </TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => toggleVisibility(element.id)}>
              {element.visible ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
            </Button>
          </TooltipTrigger>
          <TooltipContent side="top">
            <p>{element.visible ? "Hide" : "Show"}</p>
          </TooltipContent>
        </Tooltip>

        <div className="mx-1 h-6 w-px bg-border" />

        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={handleMoveUp}>
              <MoveUp className="h-4 w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="top">
            <p>Bring Forward</p>
          </TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={handleMoveDown}>
              <MoveDown className="h-4 w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="top">
            <p>Send Backward</p>
          </TooltipContent>
        </Tooltip>

        <div className="mx-1 h-6 w-px bg-border" />

        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-destructive hover:text-destructive"
              onClick={() => deleteElement(element.id)}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="top">
            <p>Delete</p>
          </TooltipContent>
        </Tooltip>
      </div>
    </TooltipProvider>
  )
}
