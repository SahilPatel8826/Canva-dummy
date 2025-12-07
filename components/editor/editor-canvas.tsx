"use client"

import type React from "react"

import { useRef, useEffect, useCallback, useState } from "react"
import { useEditor } from "@/lib/editor-context"
import type { CanvasElement } from "@/lib/types"
import { FloatingToolbar } from "./floating-toolbar"

export function EditorCanvas() {
  const { state, selectElement, startEditing, stopEditing, updateElement, moveElement } = useEditor()

  const canvasRef = useRef<HTMLDivElement>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 })
  const [elementStart, setElementStart] = useState({ x: 0, y: 0 })

  // Handle keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        stopEditing()
        selectElement(null)
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [stopEditing, selectElement])

  // Handle canvas click to deselect
  const handleCanvasClick = useCallback(
    (e: React.MouseEvent) => {
      if (e.target === canvasRef.current || (e.target as HTMLElement).dataset.canvasBg) {
        selectElement(null)
        stopEditing()
      }
    },
    [selectElement, stopEditing],
  )

  // Handle element selection
  const handleElementClick = useCallback(
    (e: React.MouseEvent, elementId: string) => {
      e.stopPropagation()
      const element = state.elements.find((el) => el.id === elementId)
      if (element?.locked) return
      selectElement(elementId)
    },
    [selectElement, state.elements],
  )

  // Handle double click to edit text
  const handleElementDoubleClick = useCallback(
    (e: React.MouseEvent, element: CanvasElement) => {
      e.stopPropagation()
      if (element.type === "text" && !element.locked) {
        startEditing(element.id)
      }
    },
    [startEditing],
  )

  // Handle drag start
  const handleDragStart = useCallback(
    (e: React.MouseEvent, element: CanvasElement) => {
      if (element.locked || state.editingId === element.id) return
      e.preventDefault()
      setIsDragging(true)
      setDragStart({ x: e.clientX, y: e.clientY })
      setElementStart({ x: element.x, y: element.y })
    },
    [state.editingId],
  )

  // Handle drag move
  useEffect(() => {
    if (!isDragging || !state.selectedId) return

    const handleMouseMove = (e: MouseEvent) => {
      const dx = (e.clientX - dragStart.x) / state.zoom
      const dy = (e.clientY - dragStart.y) / state.zoom
      moveElement(state.selectedId!, elementStart.x + dx, elementStart.y + dy)
    }

    const handleMouseUp = () => {
      setIsDragging(false)
    }

    window.addEventListener("mousemove", handleMouseMove)
    window.addEventListener("mouseup", handleMouseUp)

    return () => {
      window.removeEventListener("mousemove", handleMouseMove)
      window.removeEventListener("mouseup", handleMouseUp)
    }
  }, [isDragging, state.selectedId, dragStart, elementStart, state.zoom, moveElement])

  // Handle text content change
  const handleTextChange = useCallback(
    (e: React.FormEvent<HTMLDivElement>, elementId: string) => {
      const content = e.currentTarget.innerText
      updateElement(elementId, { content })
    },
    [updateElement],
  )

  if (!state.template) return null

  const scale = state.zoom
  const selectedElement = state.elements.find((el) => el.id === state.selectedId)

  return (
    <div
      ref={canvasRef}
      className="relative flex-1 overflow-auto bg-[#1a1a1a]"
      onClick={handleCanvasClick}
      style={{
        backgroundImage: state.showGrid ? "radial-gradient(circle, #333 1px, transparent 1px)" : "none",
        backgroundSize: `${20 * scale}px ${20 * scale}px`,
      }}
    >
      {/* Canvas Container */}
      <div className="flex min-h-full items-center justify-center p-8">
        <div
          className="relative shadow-2xl"
          style={{
            width: state.template.width * scale,
            height: state.template.height * scale,
            transform: `scale(1)`,
            transformOrigin: "center center",
          }}
        >
          {/* Canvas Background */}
          <div
            data-canvas-bg="true"
            className="absolute inset-0 bg-white"
            style={{
              width: state.template.width * scale,
              height: state.template.height * scale,
            }}
          />

          {/* Render Elements */}
          {state.elements.map((element) => {
            if (!element.visible) return null

            const isSelected = state.selectedId === element.id
            const isEditing = state.editingId === element.id

            const baseStyle: React.CSSProperties = {
              position: "absolute",
              left: element.x * scale,
              top: element.y * scale,
              width: element.width * scale,
              height: element.height * scale,
              opacity: element.opacity,
              transform: `rotate(${element.rotation}deg)`,
              cursor: element.locked ? "not-allowed" : isDragging && isSelected ? "grabbing" : "pointer",
            }

            if (element.type === "shape") {
              return (
                <div
                  key={element.id}
                  style={{
                    ...baseStyle,
                    backgroundColor: element.backgroundColor,
                  }}
                  onClick={(e) => handleElementClick(e, element.id)}
                  onMouseDown={(e) => handleDragStart(e, element)}
                  className={`
                    ${isSelected ? "ring-2 ring-primary ring-offset-2 ring-offset-transparent" : ""}
                    ${element.locked ? "opacity-80" : ""}
                  `}
                />
              )
            }

            if (element.type === "image") {
              return (
                <div
                  key={element.id}
                  style={baseStyle}
                  onClick={(e) => handleElementClick(e, element.id)}
                  onMouseDown={(e) => handleDragStart(e, element)}
                  className={`
                    ${isSelected ? "ring-2 ring-primary ring-offset-2 ring-offset-transparent" : ""}
                    ${element.locked ? "opacity-80" : ""}
                  `}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={element.src || "/placeholder.svg"}
                    alt={element.name}
                    className="h-full w-full object-cover pointer-events-none"
                    draggable={false}
                  />
                </div>
              )
            }

            if (element.type === "text") {
              return (
                <div
                  key={element.id}
                  style={{
                    ...baseStyle,
                    display: "flex",
                    alignItems: "flex-start",
                  }}
                  onClick={(e) => handleElementClick(e, element.id)}
                  onDoubleClick={(e) => handleElementDoubleClick(e, element)}
                  onMouseDown={(e) => !isEditing && handleDragStart(e, element)}
                  className={`
                    ${isSelected && !isEditing ? "ring-2 ring-primary ring-offset-2 ring-offset-transparent" : ""}
                    ${isEditing ? "ring-2 ring-primary" : ""}
                    ${element.locked ? "opacity-80" : ""}
                  `}
                >
                  <div
                    contentEditable={isEditing}
                    suppressContentEditableWarning
                    onInput={(e) => handleTextChange(e, element.id)}
                    onBlur={stopEditing}
                    style={{
                      fontSize: (element.fontSize || 16) * scale,
                      fontFamily: element.fontFamily || "inherit",
                      fontWeight: element.fontWeight || "normal",
                      color: element.color || "#000000",
                      lineHeight: 1.2,
                      outline: "none",
                      width: "100%",
                      whiteSpace: "pre-wrap",
                      wordBreak: "break-word",
                    }}
                    className={isEditing ? "cursor-text" : ""}
                  >
                    {element.content}
                  </div>
                </div>
              )
            }

            return null
          })}

          {/* Floating Toolbar for selected element */}
          {selectedElement && !state.editingId && <FloatingToolbar element={selectedElement} scale={scale} />}
        </div>
      </div>
    </div>
  )
}
