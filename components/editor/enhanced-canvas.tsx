"use client"

import type React from "react"
import { useRef, useEffect, useCallback, useState, forwardRef, useImperativeHandle } from "react"
import { useEditor } from "@/lib/editor-context"
import type { CanvasElement } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { Pencil, Upload, Plus } from "lucide-react"
import { ContextMenuWrapper } from "@/components/editor/context-menu"
import { ContextMenuTrigger } from "@/components/ui/context-menu"

export interface CanvasHandle {
  exportCanvas: () => Promise<void>
}

export const EnhancedCanvas = forwardRef<CanvasHandle, object>(function EnhancedCanvas(_, ref) {
  const {
    state,
    selectElement,
    addToSelection,
    startEditing,
    stopEditing,
    updateElement,
    moveElement,
    resizeElement,
    addPage,
  } = useEditor()

  const canvasRef = useRef<HTMLDivElement>(null)
  const canvasContentRef = useRef<HTMLDivElement>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [isResizing, setIsResizing] = useState(false)
  const [resizeHandle, setResizeHandle] = useState<string | null>(null)
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 })
  const [elementStart, setElementStart] = useState({ x: 0, y: 0, width: 0, height: 0 })
  const [hoveredId, setHoveredId] = useState<string | null>(null)

  useImperativeHandle(ref, () => ({
    exportCanvas: async () => {
      if (!canvasContentRef.current || !state.template) return

      selectElement(null)
      stopEditing()

      await new Promise((resolve) => setTimeout(resolve, 100))

      try {
        const html2canvas = (await import("html2canvas")).default
        const canvas = await html2canvas(canvasContentRef.current, {
          scale: 2,
          useCORS: true,
          allowTaint: true,
          backgroundColor: state.canvasBackground.color || "#ffffff",
          width: state.template.width,
          height: state.template.height,
        })

        const link = document.createElement("a")
        link.download = `${state.template.name.replace(/\s+/g, "-").toLowerCase()}-export.png`
        link.href = canvas.toDataURL("image/png")
        link.click()
      } catch (error) {
        console.error("Export failed:", error)
        alert("Export failed. Please try again.")
      }
    },
  }))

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

  const handleCanvasClick = useCallback(
    (e: React.MouseEvent) => {
      if (e.target === canvasRef.current || (e.target as HTMLElement).dataset.canvasBg) {
        selectElement(null)
        stopEditing()
      }
    },
    [selectElement, stopEditing],
  )

  const handleElementClick = useCallback(
    (e: React.MouseEvent, elementId: string) => {
      e.stopPropagation()
      const element = state.elements.find((el) => el.id === elementId)
      if (element?.locked) return

      if (e.shiftKey) {
        addToSelection(elementId)
      } else {
        selectElement(elementId)
      }
    },
    [selectElement, addToSelection, state.elements],
  )

  const handleElementDoubleClick = useCallback(
    (e: React.MouseEvent, element: CanvasElement) => {
      e.stopPropagation()
      if (element.type === "text" && !element.locked) {
        startEditing(element.id)
      }
    },
    [startEditing],
  )

  const handleDragStart = useCallback(
    (e: React.MouseEvent, element: CanvasElement) => {
      if (element.locked || state.editingId === element.id) return
      e.preventDefault()
      setIsDragging(true)
      setDragStart({ x: e.clientX, y: e.clientY })
      setElementStart({ x: element.x, y: element.y, width: element.width, height: element.height })
    },
    [state.editingId],
  )

  const handleResizeStart = useCallback((e: React.MouseEvent, element: CanvasElement, handle: string) => {
    if (element.locked) return
    e.preventDefault()
    e.stopPropagation()
    setIsResizing(true)
    setResizeHandle(handle)
    setDragStart({ x: e.clientX, y: e.clientY })
    setElementStart({ x: element.x, y: element.y, width: element.width, height: element.height })
  }, [])

  useEffect(() => {
    if (!isDragging && !isResizing) return
    if (!state.selectedId) return

    const handleMouseMove = (e: MouseEvent) => {
      const dx = (e.clientX - dragStart.x) / state.zoom
      const dy = (e.clientY - dragStart.y) / state.zoom

      if (isDragging) {
        moveElement(state.selectedId!, elementStart.x + dx, elementStart.y + dy)
      } else if (isResizing && resizeHandle) {
        let newWidth = elementStart.width
        let newHeight = elementStart.height
        let newX = elementStart.x
        let newY = elementStart.y

        if (resizeHandle.includes("e")) newWidth = Math.max(20, elementStart.width + dx)
        if (resizeHandle.includes("w")) {
          newWidth = Math.max(20, elementStart.width - dx)
          newX = elementStart.x + dx
        }
        if (resizeHandle.includes("s")) newHeight = Math.max(20, elementStart.height + dy)
        if (resizeHandle.includes("n")) {
          newHeight = Math.max(20, elementStart.height - dy)
          newY = elementStart.y + dy
        }

        resizeElement(state.selectedId!, newWidth, newHeight, newX, newY)
      }
    }

    const handleMouseUp = () => {
      setIsDragging(false)
      setIsResizing(false)
      setResizeHandle(null)
    }

    window.addEventListener("mousemove", handleMouseMove)
    window.addEventListener("mouseup", handleMouseUp)

    return () => {
      window.removeEventListener("mousemove", handleMouseMove)
      window.removeEventListener("mouseup", handleMouseUp)
    }
  }, [
    isDragging,
    isResizing,
    state.selectedId,
    dragStart,
    elementStart,
    state.zoom,
    moveElement,
    resizeElement,
    resizeHandle,
  ])

  const handleTextChange = useCallback(
    (e: React.FormEvent<HTMLDivElement>, elementId: string) => {
      const content = e.currentTarget.innerText
      updateElement(elementId, { content })
    },
    [updateElement],
  )

  const handleImageReplace = useCallback(
    (elementId: string) => {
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
    },
    [updateElement],
  )

  if (!state.template) return null

  const scale = state.zoom
  const resizeHandles = ["nw", "ne", "se", "sw"]

  const renderShape = (element: CanvasElement) => {
    const baseStyle: React.CSSProperties = {
      backgroundColor: element.backgroundColor,
      borderRadius: element.borderRadius,
      border: element.borderWidth ? `${element.borderWidth}px solid ${element.borderColor || "#000"}` : undefined,
    }

    if (element.shapeType === "circle") {
      return <div className="h-full w-full rounded-full" style={{ ...baseStyle, borderRadius: "50%" }} />
    }

    if (element.shapeType === "triangle") {
      return (
        <div
          className="h-full w-full"
          style={{
            width: 0,
            height: 0,
            backgroundColor: "transparent",
            borderLeft: `${(element.width * scale) / 2}px solid transparent`,
            borderRight: `${(element.width * scale) / 2}px solid transparent`,
            borderBottom: `${element.height * scale}px solid ${element.backgroundColor || "#6366f1"}`,
          }}
        />
      )
    }

    if (element.shapeType === "line") {
      return (
        <div
          className="w-full"
          style={{
            height: 4,
            backgroundColor: element.backgroundColor,
            marginTop: (element.height * scale) / 2 - 2,
          }}
        />
      )
    }

    if (element.shapeType === "star") {
      return (
        <svg viewBox="0 0 24 24" fill={element.backgroundColor || "#6366f1"} className="h-full w-full">
          <polygon points="12,2 15,9 22,9 17,14 19,22 12,18 5,22 7,14 2,9 9,9" />
        </svg>
      )
    }

    if (element.shapeType === "heart") {
      return (
        <svg viewBox="0 0 24 24" fill={element.backgroundColor || "#ef4444"} className="h-full w-full">
          <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
        </svg>
      )
    }

    if (element.shapeType === "hexagon") {
      return (
        <svg viewBox="0 0 24 24" fill={element.backgroundColor || "#3b82f6"} className="h-full w-full">
          <polygon points="12,2 22,7 22,17 12,22 2,17 2,7" />
        </svg>
      )
    }

    // Default rectangle
    return <div className="h-full w-full" style={baseStyle} />
  }

  const renderFrame = (element: CanvasElement) => {
    return (
      <div
        className="h-full w-full overflow-hidden"
        style={{
          clipPath: element.clipPath,
          border: element.borderWidth
            ? `${element.borderWidth}px solid ${element.borderColor || "#e2e8f0"}`
            : undefined,
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={element.src || "/placeholder.svg?height=200&width=200&query=frame placeholder"}
          alt={element.name}
          className="h-full w-full object-cover"
          draggable={false}
        />
      </div>
    )
  }

  const getImageFilter = (element: CanvasElement) => {
    const filters = element.filters || {}
    const parts = []
    if (filters.brightness !== undefined && filters.brightness !== 100) parts.push(`brightness(${filters.brightness}%)`)
    if (filters.contrast !== undefined && filters.contrast !== 100) parts.push(`contrast(${filters.contrast}%)`)
    if (filters.saturation !== undefined && filters.saturation !== 100) parts.push(`saturate(${filters.saturation}%)`)
    if (filters.blur !== undefined && filters.blur !== 0) parts.push(`blur(${filters.blur}px)`)
    if (filters.grayscale !== undefined && filters.grayscale !== 0) parts.push(`grayscale(${filters.grayscale}%)`)
    return parts.length > 0 ? parts.join(" ") : undefined
  }

  const getShadowStyle = (element: CanvasElement): React.CSSProperties => {
    if (!element.shadow?.enabled) return {}
    return {
      boxShadow: `${element.shadow.offsetX}px ${element.shadow.offsetY}px ${element.shadow.blur}px ${element.shadow.color}`,
    }
  }

  return (
    <div
      ref={canvasRef}
      className="relative flex-1 overflow-auto"
      onClick={handleCanvasClick}
      style={{
        backgroundColor: "#e5e5e5",
        backgroundImage: state.showGrid
          ? `radial-gradient(circle, #ccc 1px, transparent 1px)`
          : "linear-gradient(45deg, #d0d0d0 25%, transparent 25%), linear-gradient(-45deg, #d0d0d0 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #d0d0d0 75%), linear-gradient(-45deg, transparent 75%, #d0d0d0 75%)",
        backgroundSize: state.showGrid ? `${state.gridSize * scale}px ${state.gridSize * scale}px` : "20px 20px",
        backgroundPosition: state.showGrid ? undefined : "0 0, 0 10px, 10px -10px, -10px 0px",
      }}
    >
      <div className="flex flex-col items-center justify-center min-h-full p-8">
        {/* Canvas */}
        <div
          ref={canvasContentRef}
          id="canvas-export-area"
          className="relative shadow-2xl rounded-sm overflow-hidden"
          style={{
            width: state.template.width * scale,
            height: state.template.height * scale,
            boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25), 0 0 0 1px rgba(0, 0, 0, 0.05)",
          }}
        >
          <div
            data-canvas-bg="true"
            className="absolute inset-0"
            style={{
              width: state.template.width * scale,
              height: state.template.height * scale,
              backgroundColor: state.canvasBackground.color,
              backgroundImage:
                state.canvasBackground.gradient ||
                (state.canvasBackground.image ? `url(${state.canvasBackground.image})` : undefined),
              backgroundSize: "cover",
              backgroundPosition: "center",
            }}
          />

          {/* Render Elements */}
          {state.elements.map((element) => {
            if (!element.visible) return null

            const isSelected = state.selectedIds.includes(element.id)
            const isEditing = state.editingId === element.id
            const isHovered = hoveredId === element.id && !isSelected

            const baseStyle: React.CSSProperties = {
              position: "absolute",
              left: element.x * scale,
              top: element.y * scale,
              width: element.width * scale,
              height: element.height * scale,
              opacity: element.opacity,
              transform: `rotate(${element.rotation}deg)`,
              cursor: element.locked ? "not-allowed" : isDragging && isSelected ? "grabbing" : "pointer",
              ...getShadowStyle(element),
            }

            const renderElement = () => {
              if (element.type === "shape") {
                return renderShape(element)
              }

              if (element.type === "frame") {
                return renderFrame(element)
              }

              if (element.type === "image") {
                return (
                  <>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={element.src || "/placeholder.svg"}
                      alt={element.name}
                      className="h-full w-full object-cover pointer-events-none"
                      draggable={false}
                      style={{
                        filter: getImageFilter(element),
                        transform: `${element.flipX ? "scaleX(-1)" : ""} ${element.flipY ? "scaleY(-1)" : ""}`,
                      }}
                    />
                    {isSelected && !element.locked && (
                      <div className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 hover:opacity-100 transition-opacity">
                        <Button
                          size="sm"
                          className="gap-2 shadow-lg"
                          onClick={(e) => {
                            e.stopPropagation()
                            handleImageReplace(element.id)
                          }}
                        >
                          <Upload className="h-4 w-4" />
                          Replace
                        </Button>
                      </div>
                    )}
                  </>
                )
              }

              if (element.type === "text") {
                return (
                  <div
                    contentEditable={isEditing}
                    suppressContentEditableWarning
                    onInput={(e) => handleTextChange(e, element.id)}
                    onBlur={stopEditing}
                    style={{
                      fontSize: (element.fontSize || 16) * scale,
                      fontFamily: element.fontFamily || "inherit",
                      fontWeight: element.fontWeight || "normal",
                      fontStyle: element.fontStyle || "normal",
                      textDecoration: element.textDecoration || "none",
                      textAlign: element.textAlign || "left",
                      lineHeight: element.lineHeight || 1.2,
                      letterSpacing: element.letterSpacing ? `${element.letterSpacing}px` : undefined,
                      color: element.color || "#000000",
                      outline: "none",
                      width: "100%",
                      height: "100%",
                      whiteSpace: "pre-wrap",
                      wordBreak: "break-word",
                    }}
                    className={isEditing ? "cursor-text" : ""}
                  >
                    {element.content}
                  </div>
                )
              }

              return null
            }

            return (
              <ContextMenuWrapper key={element.id} elementId={element.id}>
                <ContextMenuTrigger asChild>
                  <div
                    style={baseStyle}
                    onClick={(e) => handleElementClick(e, element.id)}
                    onDoubleClick={(e) => handleElementDoubleClick(e, element)}
                    onMouseDown={(e) => !isEditing && handleDragStart(e, element)}
                    onMouseEnter={() => !element.locked && setHoveredId(element.id)}
                    onMouseLeave={() => setHoveredId(null)}
                    className={`
                      group relative transition-all duration-100
                      ${isSelected ? "ring-2 ring-primary ring-offset-2 ring-offset-white z-10" : ""}
                      ${isEditing ? "ring-2 ring-primary z-10" : ""}
                      ${isHovered && !isEditing ? "ring-2 ring-primary/40" : ""}
                      ${element.locked ? "opacity-80" : ""}
                    `}
                  >
                    {renderElement()}

                    {element.type === "text" && isHovered && !isSelected && !element.locked && (
                      <div className="absolute -top-9 left-1/2 -translate-x-1/2 px-3 py-1.5 bg-foreground text-background text-xs rounded-full whitespace-nowrap shadow-lg z-20">
                        Double-click to edit
                      </div>
                    )}

                    {isSelected && element.type === "text" && !isEditing && !element.locked && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          startEditing(element.id)
                        }}
                        className="absolute -top-12 left-1/2 -translate-x-1/2 flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground text-xs font-medium rounded-full shadow-lg hover:bg-primary/90 transition-colors z-20"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Edit Text
                      </button>
                    )}

                    {isSelected && element.type === "frame" && !element.locked && (
                      <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 hover:opacity-100 transition-opacity">
                        <Button
                          size="sm"
                          className="gap-2 shadow-lg"
                          onClick={(e) => {
                            e.stopPropagation()
                            handleImageReplace(element.id)
                          }}
                        >
                          <Upload className="h-4 w-4" />
                          Replace Image
                        </Button>
                      </div>
                    )}

                    {isSelected && !isEditing && !element.locked && (
                      <>
                        {resizeHandles.map((handle) => {
                          const positions: Record<string, React.CSSProperties> = {
                            nw: { top: -5, left: -5, cursor: "nw-resize" },
                            ne: { top: -5, right: -5, cursor: "ne-resize" },
                            se: { bottom: -5, right: -5, cursor: "se-resize" },
                            sw: { bottom: -5, left: -5, cursor: "sw-resize" },
                          }

                          return (
                            <div
                              key={handle}
                              className="absolute h-3 w-3 rounded-full bg-primary border-2 border-white shadow-md z-20 hover:scale-125 transition-transform"
                              style={positions[handle]}
                              onMouseDown={(e) => handleResizeStart(e, element, handle)}
                            />
                          )
                        })}
                      </>
                    )}
                  </div>
                </ContextMenuTrigger>
              </ContextMenuWrapper>
            )
          })}
        </div>

        <button
          onClick={addPage}
          className="mt-6 w-full max-w-[600px] py-3 border-2 border-dashed border-border rounded-lg text-muted-foreground hover:border-primary hover:text-primary transition-colors flex items-center justify-center gap-2"
        >
          <Plus className="h-4 w-4" />
          Add Page
        </button>
      </div>

      {/* Canvas info */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 px-4 py-2 bg-card/95 backdrop-blur border border-border rounded-full shadow-lg text-xs text-muted-foreground">
        {state.template.width} x {state.template.height}px • Hold Shift to multi-select
      </div>
    </div>
  )
})
