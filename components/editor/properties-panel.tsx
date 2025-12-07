"use client"

import { useEditor } from "@/lib/editor-context"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Settings2, ChevronLeft, ChevronRight, Type, Palette, Move, Maximize2, RotateCw } from "lucide-react"
import { useState } from "react"

const fontFamilies = ["Geist", "Arial", "Helvetica", "Times New Roman", "Georgia", "Courier New"]

const fontWeights = [
  { value: "normal", label: "Regular" },
  { value: "500", label: "Medium" },
  { value: "600", label: "Semibold" },
  { value: "bold", label: "Bold" },
]

export function PropertiesPanel() {
  const { state, updateElement } = useEditor()
  const [isCollapsed, setIsCollapsed] = useState(false)

  const selectedElement = state.elements.find((el) => el.id === state.selectedId)

  if (isCollapsed) {
    return (
      <div className="flex h-full w-12 flex-col border-l border-border bg-card">
        <Button variant="ghost" size="icon" onClick={() => setIsCollapsed(false)} className="m-2">
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <div className="flex flex-1 flex-col items-center gap-2 pt-4">
          <Settings2 className="h-5 w-5 text-muted-foreground" />
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-full w-72 flex-col border-l border-border bg-card">
      {/* Header */}
      <div className="flex h-12 items-center justify-between border-b border-border px-4">
        <div className="flex items-center gap-2">
          <Settings2 className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm font-medium">Properties</span>
        </div>
        <Button variant="ghost" size="icon" onClick={() => setIsCollapsed(true)} className="h-8 w-8">
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>

      <ScrollArea className="flex-1">
        {!selectedElement ? (
          <div className="flex flex-col items-center justify-center p-8 text-center">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-secondary">
              <Settings2 className="h-6 w-6 text-muted-foreground" />
            </div>
            <p className="text-sm font-medium">No element selected</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Click on an element in the canvas to edit its properties
            </p>
          </div>
        ) : (
          <div className="p-4 space-y-6">
            {/* Element Info */}
            <div className="space-y-2">
              <h3 className="text-xs font-semibold uppercase text-muted-foreground">Element</h3>
              <div className="rounded-lg bg-secondary p-3">
                <p className="text-sm font-medium">{selectedElement.name}</p>
                <p className="text-xs text-muted-foreground capitalize">{selectedElement.type}</p>
              </div>
            </div>

            <Separator />

            {/* Position */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Move className="h-4 w-4 text-muted-foreground" />
                <h3 className="text-xs font-semibold uppercase text-muted-foreground">Position</h3>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-xs">X</Label>
                  <Input
                    type="number"
                    value={Math.round(selectedElement.x)}
                    onChange={(e) => updateElement(selectedElement.id, { x: Number(e.target.value) })}
                    className="h-9"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Y</Label>
                  <Input
                    type="number"
                    value={Math.round(selectedElement.y)}
                    onChange={(e) => updateElement(selectedElement.id, { y: Number(e.target.value) })}
                    className="h-9"
                  />
                </div>
              </div>
            </div>

            {/* Size */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Maximize2 className="h-4 w-4 text-muted-foreground" />
                <h3 className="text-xs font-semibold uppercase text-muted-foreground">Size</h3>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-xs">Width</Label>
                  <Input
                    type="number"
                    value={Math.round(selectedElement.width)}
                    onChange={(e) => updateElement(selectedElement.id, { width: Number(e.target.value) })}
                    className="h-9"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Height</Label>
                  <Input
                    type="number"
                    value={Math.round(selectedElement.height)}
                    onChange={(e) => updateElement(selectedElement.id, { height: Number(e.target.value) })}
                    className="h-9"
                  />
                </div>
              </div>
            </div>

            {/* Rotation */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <RotateCw className="h-4 w-4 text-muted-foreground" />
                <h3 className="text-xs font-semibold uppercase text-muted-foreground">Rotation</h3>
              </div>
              <div className="flex items-center gap-3">
                <Slider
                  value={[selectedElement.rotation]}
                  min={0}
                  max={360}
                  step={1}
                  onValueChange={([value]) => updateElement(selectedElement.id, { rotation: value })}
                  className="flex-1"
                />
                <span className="w-12 text-right text-sm">{selectedElement.rotation}°</span>
              </div>
            </div>

            {/* Opacity */}
            <div className="space-y-3">
              <h3 className="text-xs font-semibold uppercase text-muted-foreground">Opacity</h3>
              <div className="flex items-center gap-3">
                <Slider
                  value={[selectedElement.opacity * 100]}
                  min={0}
                  max={100}
                  step={1}
                  onValueChange={([value]) => updateElement(selectedElement.id, { opacity: value / 100 })}
                  className="flex-1"
                />
                <span className="w-12 text-right text-sm">{Math.round(selectedElement.opacity * 100)}%</span>
              </div>
            </div>

            <Separator />

            {/* Text Properties */}
            {selectedElement.type === "text" && (
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <Type className="h-4 w-4 text-muted-foreground" />
                  <h3 className="text-xs font-semibold uppercase text-muted-foreground">Typography</h3>
                </div>

                {/* Font Family */}
                <div className="space-y-1.5">
                  <Label className="text-xs">Font Family</Label>
                  <Select
                    value={selectedElement.fontFamily || "Geist"}
                    onValueChange={(value) => updateElement(selectedElement.id, { fontFamily: value })}
                  >
                    <SelectTrigger className="h-9">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {fontFamilies.map((font) => (
                        <SelectItem key={font} value={font}>
                          {font}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Font Size & Weight */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label className="text-xs">Size</Label>
                    <Input
                      type="number"
                      value={selectedElement.fontSize || 16}
                      onChange={(e) =>
                        updateElement(selectedElement.id, {
                          fontSize: Number(e.target.value),
                        })
                      }
                      className="h-9"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs">Weight</Label>
                    <Select
                      value={selectedElement.fontWeight || "normal"}
                      onValueChange={(value) => updateElement(selectedElement.id, { fontWeight: value })}
                    >
                      <SelectTrigger className="h-9">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {fontWeights.map((weight) => (
                          <SelectItem key={weight.value} value={weight.value}>
                            {weight.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Text Color */}
                <div className="space-y-1.5">
                  <Label className="text-xs">Text Color</Label>
                  <div className="flex items-center gap-2">
                    <div
                      className="h-9 w-9 rounded border border-border cursor-pointer"
                      style={{ backgroundColor: selectedElement.color || "#000000" }}
                      onClick={() => {
                        const input = document.createElement("input")
                        input.type = "color"
                        input.value = selectedElement.color || "#000000"
                        input.onchange = (e) => {
                          updateElement(selectedElement.id, {
                            color: (e.target as HTMLInputElement).value,
                          })
                        }
                        input.click()
                      }}
                    />
                    <Input
                      value={selectedElement.color || "#000000"}
                      onChange={(e) => updateElement(selectedElement.id, { color: e.target.value })}
                      className="h-9 flex-1 font-mono text-xs"
                    />
                  </div>
                </div>

                {/* Text Alignment Preview */}
                <div className="space-y-1.5">
                  <Label className="text-xs">Quick Tips</Label>
                  <p className="text-xs text-muted-foreground">Double-click the text on canvas to edit directly</p>
                </div>
              </div>
            )}

            {/* Shape Properties */}
            {selectedElement.type === "shape" && (
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <Palette className="h-4 w-4 text-muted-foreground" />
                  <h3 className="text-xs font-semibold uppercase text-muted-foreground">Fill</h3>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs">Background Color</Label>
                  <div className="flex items-center gap-2">
                    <div
                      className="h-9 w-9 rounded border border-border cursor-pointer"
                      style={{
                        backgroundColor: selectedElement.backgroundColor || "#ffffff",
                      }}
                      onClick={() => {
                        const input = document.createElement("input")
                        input.type = "color"
                        input.value = selectedElement.backgroundColor || "#ffffff"
                        input.onchange = (e) => {
                          updateElement(selectedElement.id, {
                            backgroundColor: (e.target as HTMLInputElement).value,
                          })
                        }
                        input.click()
                      }}
                    />
                    <Input
                      value={selectedElement.backgroundColor || "#ffffff"}
                      onChange={(e) =>
                        updateElement(selectedElement.id, {
                          backgroundColor: e.target.value,
                        })
                      }
                      className="h-9 flex-1 font-mono text-xs"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Image Properties */}
            {selectedElement.type === "image" && (
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <Palette className="h-4 w-4 text-muted-foreground" />
                  <h3 className="text-xs font-semibold uppercase text-muted-foreground">Image</h3>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs">Image URL</Label>
                  <Input
                    value={selectedElement.src || ""}
                    onChange={(e) => updateElement(selectedElement.id, { src: e.target.value })}
                    placeholder="Enter image URL..."
                    className="h-9 text-xs"
                  />
                </div>

                <Button
                  variant="secondary"
                  size="sm"
                  className="w-full"
                  onClick={() => {
                    const input = document.createElement("input")
                    input.type = "file"
                    input.accept = "image/*"
                    input.onchange = (e) => {
                      const file = (e.target as HTMLInputElement).files?.[0]
                      if (file) {
                        const reader = new FileReader()
                        reader.onload = (ev) => {
                          updateElement(selectedElement.id, {
                            src: ev.target?.result as string,
                          })
                        }
                        reader.readAsDataURL(file)
                      }
                    }
                    input.click()
                  }}
                >
                  Upload New Image
                </Button>
              </div>
            )}
          </div>
        )}
      </ScrollArea>

      {/* Help Footer */}
      {selectedElement && (
        <div className="border-t border-border p-3">
          <p className="text-xs text-muted-foreground">
            Press <kbd className="rounded bg-secondary px-1">Esc</kbd> to deselect
          </p>
        </div>
      )}
    </div>
  )
}
