"use client"

import { useEditor } from "@/lib/editor-context"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import {
  Settings2,
  Type,
  ImageIcon,
  Upload,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  Bold,
  Italic,
  Underline,
  RotateCw,
  MousePointer,
  Trash2,
  Copy,
  Lock,
  Unlock,
  ChevronDown,
  FlipHorizontal,
  FlipVertical,
  Sun,
  Contrast,
  Droplets,
  Square,
  ArrowUp,
  ArrowDown,
  ChevronsUp,
  ChevronsDown,
} from "lucide-react"
import { useState } from "react"

const fontFamilies = [
  { value: "Geist", label: "Geist (Default)" },
  { value: "Arial", label: "Arial" },
  { value: "Helvetica", label: "Helvetica" },
  { value: "Times New Roman", label: "Times New Roman" },
  { value: "Georgia", label: "Georgia" },
  { value: "Verdana", label: "Verdana" },
  { value: "Courier New", label: "Courier New" },
  { value: "Impact", label: "Impact" },
]

const fontSizePresets = [12, 14, 16, 18, 24, 32, 48, 64, 72, 96, 128]

const colorPresets = [
  "#000000",
  "#ffffff",
  "#6366f1",
  "#ec4899",
  "#f59e0b",
  "#10b981",
  "#3b82f6",
  "#ef4444",
  "#8b5cf6",
  "#64748b",
  "#f97316",
  "#84cc16",
]

export function AdvancedPropertiesPanel() {
  const {
    state,
    updateElement,
    deleteElement,
    duplicateElement,
    toggleLock,
    bringForward,
    sendBackward,
    bringToFront,
    sendToBack,
    flipElement,
  } = useEditor()

  const selectedElement = state.elements.find((el) => el.id === state.selectedId)
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    style: true,
    position: true,
    filters: false,
    shadow: false,
    arrange: false,
  })

  const toggleSection = (section: string) => {
    setOpenSections((prev) => ({ ...prev, [section]: !prev[section] }))
  }

  if (!selectedElement) {
    return (
      <div className="flex h-full w-80 flex-col border-l border-border bg-card">
        <div className="p-4 border-b border-border">
          <h2 className="font-semibold flex items-center gap-2">
            <Settings2 className="h-4 w-4 text-muted-foreground" />
            Properties
          </h2>
        </div>
        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
          <div className="h-16 w-16 rounded-full bg-secondary flex items-center justify-center mb-4">
            <MousePointer className="h-8 w-8 text-muted-foreground" />
          </div>
          <h3 className="font-medium mb-2">No Element Selected</h3>
          <p className="text-sm text-muted-foreground max-w-[200px]">
            Click on any element in the canvas to edit its properties here.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-full w-80 flex-col border-l border-border bg-card">
      {/* Header */}
      <div className="p-4 border-b border-border">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            {selectedElement.type === "text" && <Type className="h-4 w-4 text-primary" />}
            {selectedElement.type === "image" && <ImageIcon className="h-4 w-4 text-primary" />}
            {selectedElement.type === "shape" && <Square className="h-4 w-4 text-primary" />}
            <span className="font-medium text-sm">{selectedElement.name}</span>
          </div>
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => toggleLock(selectedElement.id)}>
              {selectedElement.locked ? <Lock className="h-3.5 w-3.5" /> : <Unlock className="h-3.5 w-3.5" />}
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              onClick={() => duplicateElement(selectedElement.id)}
            >
              <Copy className="h-3.5 w-3.5" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 text-destructive hover:text-destructive"
              onClick={() => deleteElement(selectedElement.id)}
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
        <p className="text-xs text-muted-foreground capitalize">
          {selectedElement.type} • {Math.round(selectedElement.width)} x {Math.round(selectedElement.height)}px
        </p>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-4 space-y-4">
          {/* Style Section */}
          <Collapsible open={openSections.style} onOpenChange={() => toggleSection("style")}>
            <CollapsibleTrigger className="flex items-center justify-between w-full py-2">
              <span className="text-xs font-semibold uppercase tracking-wide">Style</span>
              <ChevronDown className={`h-4 w-4 transition-transform ${openSections.style ? "rotate-180" : ""}`} />
            </CollapsibleTrigger>
            <CollapsibleContent className="space-y-4 pt-2">
              {/* Text-specific styles */}
              {selectedElement.type === "text" && (
                <>
                  {/* Font Family */}
                  <div className="space-y-2">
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
                          <SelectItem key={font.value} value={font.value}>
                            <span style={{ fontFamily: font.value }}>{font.label}</span>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Font Size */}
                  <div className="space-y-2">
                    <Label className="text-xs">Font Size</Label>
                    <div className="flex items-center gap-2">
                      <Input
                        type="number"
                        value={selectedElement.fontSize || 16}
                        onChange={(e) => updateElement(selectedElement.id, { fontSize: Number(e.target.value) })}
                        className="h-9 w-20"
                      />
                      <span className="text-xs text-muted-foreground">px</span>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {fontSizePresets.slice(0, 8).map((size) => (
                        <Button
                          key={size}
                          variant={selectedElement.fontSize === size ? "default" : "outline"}
                          size="sm"
                          className="h-6 px-2 text-xs"
                          onClick={() => updateElement(selectedElement.id, { fontSize: size })}
                        >
                          {size}
                        </Button>
                      ))}
                    </div>
                  </div>

                  {/* Text Style Buttons */}
                  <div className="space-y-2">
                    <Label className="text-xs">Text Style</Label>
                    <div className="flex items-center gap-1">
                      <Button
                        variant={selectedElement.fontWeight === "bold" ? "default" : "outline"}
                        size="sm"
                        className="h-8 w-8 p-0"
                        onClick={() =>
                          updateElement(selectedElement.id, {
                            fontWeight: selectedElement.fontWeight === "bold" ? "normal" : "bold",
                          })
                        }
                      >
                        <Bold className="h-4 w-4" />
                      </Button>
                      <Button
                        variant={selectedElement.fontStyle === "italic" ? "default" : "outline"}
                        size="sm"
                        className="h-8 w-8 p-0"
                        onClick={() =>
                          updateElement(selectedElement.id, {
                            fontStyle: selectedElement.fontStyle === "italic" ? "normal" : "italic",
                          })
                        }
                      >
                        <Italic className="h-4 w-4" />
                      </Button>
                      <Button
                        variant={selectedElement.textDecoration === "underline" ? "default" : "outline"}
                        size="sm"
                        className="h-8 w-8 p-0"
                        onClick={() =>
                          updateElement(selectedElement.id, {
                            textDecoration: selectedElement.textDecoration === "underline" ? "none" : "underline",
                          })
                        }
                      >
                        <Underline className="h-4 w-4" />
                      </Button>
                      <Separator orientation="vertical" className="h-6 mx-1" />
                      <Button
                        variant={selectedElement.textAlign === "left" ? "default" : "outline"}
                        size="sm"
                        className="h-8 w-8 p-0"
                        onClick={() => updateElement(selectedElement.id, { textAlign: "left" })}
                      >
                        <AlignLeft className="h-4 w-4" />
                      </Button>
                      <Button
                        variant={selectedElement.textAlign === "center" ? "default" : "outline"}
                        size="sm"
                        className="h-8 w-8 p-0"
                        onClick={() => updateElement(selectedElement.id, { textAlign: "center" })}
                      >
                        <AlignCenter className="h-4 w-4" />
                      </Button>
                      <Button
                        variant={selectedElement.textAlign === "right" ? "default" : "outline"}
                        size="sm"
                        className="h-8 w-8 p-0"
                        onClick={() => updateElement(selectedElement.id, { textAlign: "right" })}
                      >
                        <AlignRight className="h-4 w-4" />
                      </Button>
                      <Button
                        variant={selectedElement.textAlign === "justify" ? "default" : "outline"}
                        size="sm"
                        className="h-8 w-8 p-0"
                        onClick={() => updateElement(selectedElement.id, { textAlign: "justify" })}
                      >
                        <AlignJustify className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>

                  {/* Line Height */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label className="text-xs">Line Height</Label>
                      <span className="text-xs text-muted-foreground">{selectedElement.lineHeight || 1.5}</span>
                    </div>
                    <Slider
                      value={[(selectedElement.lineHeight || 1.5) * 100]}
                      min={80}
                      max={300}
                      step={10}
                      onValueChange={([value]) => updateElement(selectedElement.id, { lineHeight: value / 100 })}
                    />
                  </div>

                  {/* Letter Spacing */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label className="text-xs">Letter Spacing</Label>
                      <span className="text-xs text-muted-foreground">{selectedElement.letterSpacing || 0}px</span>
                    </div>
                    <Slider
                      value={[selectedElement.letterSpacing || 0]}
                      min={-5}
                      max={20}
                      step={0.5}
                      onValueChange={([value]) => updateElement(selectedElement.id, { letterSpacing: value })}
                    />
                  </div>

                  {/* Text Color */}
                  <div className="space-y-2">
                    <Label className="text-xs">Text Color</Label>
                    <div className="flex items-center gap-2">
                      <button
                        className="h-9 w-9 rounded-md border-2 border-border cursor-pointer hover:border-primary transition-colors"
                        style={{ backgroundColor: selectedElement.color || "#000000" }}
                        onClick={() => {
                          const input = document.createElement("input")
                          input.type = "color"
                          input.value = selectedElement.color || "#000000"
                          input.onchange = (e) => {
                            updateElement(selectedElement.id, { color: (e.target as HTMLInputElement).value })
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
                    <div className="flex flex-wrap gap-1">
                      {colorPresets.map((color) => (
                        <button
                          key={color}
                          className={`h-6 w-6 rounded border-2 transition-all ${
                            selectedElement.color === color ? "border-primary scale-110" : "border-transparent"
                          }`}
                          style={{ backgroundColor: color }}
                          onClick={() => updateElement(selectedElement.id, { color })}
                        />
                      ))}
                    </div>
                  </div>
                </>
              )}

              {/* Shape-specific styles */}
              {selectedElement.type === "shape" && (
                <>
                  <div className="space-y-2">
                    <Label className="text-xs">Fill Color</Label>
                    <div className="flex items-center gap-2">
                      <button
                        className="h-9 w-9 rounded-md border-2 border-border cursor-pointer hover:border-primary transition-colors"
                        style={{ backgroundColor: selectedElement.backgroundColor || "#6366f1" }}
                        onClick={() => {
                          const input = document.createElement("input")
                          input.type = "color"
                          input.value = selectedElement.backgroundColor || "#6366f1"
                          input.onchange = (e) => {
                            updateElement(selectedElement.id, { backgroundColor: (e.target as HTMLInputElement).value })
                          }
                          input.click()
                        }}
                      />
                      <Input
                        value={selectedElement.backgroundColor || "#6366f1"}
                        onChange={(e) => updateElement(selectedElement.id, { backgroundColor: e.target.value })}
                        className="h-9 flex-1 font-mono text-xs"
                      />
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {colorPresets.map((color) => (
                        <button
                          key={color}
                          className={`h-6 w-6 rounded border-2 transition-all ${
                            selectedElement.backgroundColor === color
                              ? "border-primary scale-110"
                              : "border-transparent"
                          }`}
                          style={{ backgroundColor: color }}
                          onClick={() => updateElement(selectedElement.id, { backgroundColor: color })}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Border */}
                  <div className="space-y-2">
                    <Label className="text-xs">Border</Label>
                    <div className="flex items-center gap-2">
                      <button
                        className="h-9 w-9 rounded-md border-2 border-border cursor-pointer hover:border-primary transition-colors"
                        style={{ backgroundColor: selectedElement.borderColor || "#000000" }}
                        onClick={() => {
                          const input = document.createElement("input")
                          input.type = "color"
                          input.value = selectedElement.borderColor || "#000000"
                          input.onchange = (e) => {
                            updateElement(selectedElement.id, { borderColor: (e.target as HTMLInputElement).value })
                          }
                          input.click()
                        }}
                      />
                      <Input
                        type="number"
                        value={selectedElement.borderWidth || 0}
                        onChange={(e) => updateElement(selectedElement.id, { borderWidth: Number(e.target.value) })}
                        className="h-9 w-16"
                        min={0}
                        max={20}
                      />
                      <span className="text-xs text-muted-foreground">px</span>
                    </div>
                  </div>

                  {/* Corner Radius */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label className="text-xs">Corner Radius</Label>
                      <span className="text-xs text-muted-foreground">{selectedElement.borderRadius || 0}px</span>
                    </div>
                    <Slider
                      value={[selectedElement.borderRadius || 0]}
                      min={0}
                      max={100}
                      step={1}
                      onValueChange={([value]) => updateElement(selectedElement.id, { borderRadius: value })}
                    />
                  </div>
                </>
              )}

              {/* Image-specific: Replace Image */}
              {selectedElement.type === "image" && (
                <div className="space-y-2">
                  <Label className="text-xs">Image</Label>
                  <div className="aspect-video rounded-lg border border-border overflow-hidden bg-secondary mb-2">
                    {selectedElement.src ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={selectedElement.src || "/placeholder.svg"}
                        alt={selectedElement.name}
                        className="h-full w-full object-cover"
                        style={{
                          transform: `${selectedElement.flipX ? "scaleX(-1)" : ""} ${selectedElement.flipY ? "scaleY(-1)" : ""}`,
                        }}
                      />
                    ) : (
                      <div className="h-full w-full flex items-center justify-center">
                        <ImageIcon className="h-8 w-8 text-muted-foreground" />
                      </div>
                    )}
                  </div>
                  <Button
                    variant="outline"
                    className="w-full gap-2 bg-transparent"
                    onClick={() => {
                      const input = document.createElement("input")
                      input.type = "file"
                      input.accept = "image/*"
                      input.onchange = (e) => {
                        const file = (e.target as HTMLInputElement).files?.[0]
                        if (file) {
                          const reader = new FileReader()
                          reader.onload = (ev) => {
                            updateElement(selectedElement.id, { src: ev.target?.result as string })
                          }
                          reader.readAsDataURL(file)
                        }
                      }
                      input.click()
                    }}
                  >
                    <Upload className="h-4 w-4" />
                    Replace Image
                  </Button>

                  {/* Flip controls */}
                  <div className="flex gap-2 pt-2">
                    <Button
                      variant={selectedElement.flipX ? "default" : "outline"}
                      size="sm"
                      className="flex-1 gap-2"
                      onClick={() => flipElement(selectedElement.id, "horizontal")}
                    >
                      <FlipHorizontal className="h-4 w-4" />
                      Flip H
                    </Button>
                    <Button
                      variant={selectedElement.flipY ? "default" : "outline"}
                      size="sm"
                      className="flex-1 gap-2"
                      onClick={() => flipElement(selectedElement.id, "vertical")}
                    >
                      <FlipVertical className="h-4 w-4" />
                      Flip V
                    </Button>
                  </div>
                </div>
              )}

              {/* Opacity - Common */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label className="text-xs">Opacity</Label>
                  <span className="text-xs text-muted-foreground">{Math.round(selectedElement.opacity * 100)}%</span>
                </div>
                <Slider
                  value={[selectedElement.opacity * 100]}
                  min={0}
                  max={100}
                  step={1}
                  onValueChange={([value]) => updateElement(selectedElement.id, { opacity: value / 100 })}
                />
              </div>
            </CollapsibleContent>
          </Collapsible>

          <Separator />

          {/* Image Filters */}
          {selectedElement.type === "image" && (
            <>
              <Collapsible open={openSections.filters} onOpenChange={() => toggleSection("filters")}>
                <CollapsibleTrigger className="flex items-center justify-between w-full py-2">
                  <span className="text-xs font-semibold uppercase tracking-wide">Filters</span>
                  <ChevronDown className={`h-4 w-4 transition-transform ${openSections.filters ? "rotate-180" : ""}`} />
                </CollapsibleTrigger>
                <CollapsibleContent className="space-y-4 pt-2">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Sun className="h-3.5 w-3.5 text-muted-foreground" />
                        <Label className="text-xs">Brightness</Label>
                      </div>
                      <span className="text-xs text-muted-foreground">
                        {selectedElement.filters?.brightness || 100}%
                      </span>
                    </div>
                    <Slider
                      value={[selectedElement.filters?.brightness || 100]}
                      min={0}
                      max={200}
                      step={1}
                      onValueChange={([value]) =>
                        updateElement(selectedElement.id, {
                          filters: { ...selectedElement.filters, brightness: value },
                        })
                      }
                    />
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Contrast className="h-3.5 w-3.5 text-muted-foreground" />
                        <Label className="text-xs">Contrast</Label>
                      </div>
                      <span className="text-xs text-muted-foreground">{selectedElement.filters?.contrast || 100}%</span>
                    </div>
                    <Slider
                      value={[selectedElement.filters?.contrast || 100]}
                      min={0}
                      max={200}
                      step={1}
                      onValueChange={([value]) =>
                        updateElement(selectedElement.id, {
                          filters: { ...selectedElement.filters, contrast: value },
                        })
                      }
                    />
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Droplets className="h-3.5 w-3.5 text-muted-foreground" />
                        <Label className="text-xs">Saturation</Label>
                      </div>
                      <span className="text-xs text-muted-foreground">
                        {selectedElement.filters?.saturation || 100}%
                      </span>
                    </div>
                    <Slider
                      value={[selectedElement.filters?.saturation || 100]}
                      min={0}
                      max={200}
                      step={1}
                      onValueChange={([value]) =>
                        updateElement(selectedElement.id, {
                          filters: { ...selectedElement.filters, saturation: value },
                        })
                      }
                    />
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label className="text-xs">Blur</Label>
                      <span className="text-xs text-muted-foreground">{selectedElement.filters?.blur || 0}px</span>
                    </div>
                    <Slider
                      value={[selectedElement.filters?.blur || 0]}
                      min={0}
                      max={20}
                      step={0.5}
                      onValueChange={([value]) =>
                        updateElement(selectedElement.id, {
                          filters: { ...selectedElement.filters, blur: value },
                        })
                      }
                    />
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label className="text-xs">Grayscale</Label>
                      <span className="text-xs text-muted-foreground">{selectedElement.filters?.grayscale || 0}%</span>
                    </div>
                    <Slider
                      value={[selectedElement.filters?.grayscale || 0]}
                      min={0}
                      max={100}
                      step={1}
                      onValueChange={([value]) =>
                        updateElement(selectedElement.id, {
                          filters: { ...selectedElement.filters, grayscale: value },
                        })
                      }
                    />
                  </div>

                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full bg-transparent"
                    onClick={() =>
                      updateElement(selectedElement.id, {
                        filters: { brightness: 100, contrast: 100, saturation: 100, blur: 0, grayscale: 0 },
                      })
                    }
                  >
                    Reset Filters
                  </Button>
                </CollapsibleContent>
              </Collapsible>
              <Separator />
            </>
          )}

          {/* Shadow */}
          <Collapsible open={openSections.shadow} onOpenChange={() => toggleSection("shadow")}>
            <CollapsibleTrigger className="flex items-center justify-between w-full py-2">
              <span className="text-xs font-semibold uppercase tracking-wide">Shadow</span>
              <ChevronDown className={`h-4 w-4 transition-transform ${openSections.shadow ? "rotate-180" : ""}`} />
            </CollapsibleTrigger>
            <CollapsibleContent className="space-y-4 pt-2">
              <div className="flex items-center justify-between">
                <Label className="text-xs">Enable Shadow</Label>
                <Switch
                  checked={selectedElement.shadow?.enabled || false}
                  onCheckedChange={(checked) =>
                    updateElement(selectedElement.id, {
                      shadow: {
                        enabled: checked,
                        color: selectedElement.shadow?.color || "#000000",
                        blur: selectedElement.shadow?.blur || 10,
                        offsetX: selectedElement.shadow?.offsetX || 5,
                        offsetY: selectedElement.shadow?.offsetY || 5,
                      },
                    })
                  }
                />
              </div>

              {selectedElement.shadow?.enabled && (
                <>
                  <div className="space-y-2">
                    <Label className="text-xs">Shadow Color</Label>
                    <div className="flex items-center gap-2">
                      <button
                        className="h-8 w-8 rounded-md border-2 border-border cursor-pointer"
                        style={{ backgroundColor: selectedElement.shadow?.color || "#000000" }}
                        onClick={() => {
                          const input = document.createElement("input")
                          input.type = "color"
                          input.value = selectedElement.shadow?.color || "#000000"
                          input.onchange = (e) => {
                            updateElement(selectedElement.id, {
                              shadow: { ...selectedElement.shadow!, color: (e.target as HTMLInputElement).value },
                            })
                          }
                          input.click()
                        }}
                      />
                      <Input
                        value={selectedElement.shadow?.color || "#000000"}
                        onChange={(e) =>
                          updateElement(selectedElement.id, {
                            shadow: { ...selectedElement.shadow!, color: e.target.value },
                          })
                        }
                        className="h-8 flex-1 font-mono text-xs"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label className="text-xs">Blur</Label>
                      <span className="text-xs text-muted-foreground">{selectedElement.shadow?.blur || 0}px</span>
                    </div>
                    <Slider
                      value={[selectedElement.shadow?.blur || 0]}
                      min={0}
                      max={50}
                      step={1}
                      onValueChange={([value]) =>
                        updateElement(selectedElement.id, {
                          shadow: { ...selectedElement.shadow!, blur: value },
                        })
                      }
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <Label className="text-xs">Offset X</Label>
                      <Input
                        type="number"
                        value={selectedElement.shadow?.offsetX || 0}
                        onChange={(e) =>
                          updateElement(selectedElement.id, {
                            shadow: { ...selectedElement.shadow!, offsetX: Number(e.target.value) },
                          })
                        }
                        className="h-8"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Offset Y</Label>
                      <Input
                        type="number"
                        value={selectedElement.shadow?.offsetY || 0}
                        onChange={(e) =>
                          updateElement(selectedElement.id, {
                            shadow: { ...selectedElement.shadow!, offsetY: Number(e.target.value) },
                          })
                        }
                        className="h-8"
                      />
                    </div>
                  </div>
                </>
              )}
            </CollapsibleContent>
          </Collapsible>

          <Separator />

          {/* Position Section */}
          <Collapsible open={openSections.position} onOpenChange={() => toggleSection("position")}>
            <CollapsibleTrigger className="flex items-center justify-between w-full py-2">
              <span className="text-xs font-semibold uppercase tracking-wide">Position & Size</span>
              <ChevronDown className={`h-4 w-4 transition-transform ${openSections.position ? "rotate-180" : ""}`} />
            </CollapsibleTrigger>
            <CollapsibleContent className="space-y-4 pt-2">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label className="text-xs text-muted-foreground">X</Label>
                  <Input
                    type="number"
                    value={Math.round(selectedElement.x)}
                    onChange={(e) => updateElement(selectedElement.id, { x: Number(e.target.value) })}
                    className="h-9"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs text-muted-foreground">Y</Label>
                  <Input
                    type="number"
                    value={Math.round(selectedElement.y)}
                    onChange={(e) => updateElement(selectedElement.id, { y: Number(e.target.value) })}
                    className="h-9"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label className="text-xs text-muted-foreground">Width</Label>
                  <Input
                    type="number"
                    value={Math.round(selectedElement.width)}
                    onChange={(e) => updateElement(selectedElement.id, { width: Number(e.target.value) })}
                    className="h-9"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs text-muted-foreground">Height</Label>
                  <Input
                    type="number"
                    value={Math.round(selectedElement.height)}
                    onChange={(e) => updateElement(selectedElement.id, { height: Number(e.target.value) })}
                    className="h-9"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <RotateCw className="h-3.5 w-3.5 text-muted-foreground" />
                    <Label className="text-xs">Rotation</Label>
                  </div>
                  <span className="text-xs text-muted-foreground">{selectedElement.rotation}°</span>
                </div>
                <Slider
                  value={[selectedElement.rotation]}
                  min={0}
                  max={360}
                  step={1}
                  onValueChange={([value]) => updateElement(selectedElement.id, { rotation: value })}
                />
              </div>
            </CollapsibleContent>
          </Collapsible>

          <Separator />

          {/* Arrange Section */}
          <Collapsible open={openSections.arrange} onOpenChange={() => toggleSection("arrange")}>
            <CollapsibleTrigger className="flex items-center justify-between w-full py-2">
              <span className="text-xs font-semibold uppercase tracking-wide">Arrange</span>
              <ChevronDown className={`h-4 w-4 transition-transform ${openSections.arrange ? "rotate-180" : ""}`} />
            </CollapsibleTrigger>
            <CollapsibleContent className="space-y-3 pt-2">
              <div className="grid grid-cols-2 gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-1.5 bg-transparent"
                  onClick={() => bringToFront(selectedElement.id)}
                >
                  <ChevronsUp className="h-3.5 w-3.5" />
                  To Front
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-1.5 bg-transparent"
                  onClick={() => sendToBack(selectedElement.id)}
                >
                  <ChevronsDown className="h-3.5 w-3.5" />
                  To Back
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-1.5 bg-transparent"
                  onClick={() => bringForward(selectedElement.id)}
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                  Forward
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-1.5 bg-transparent"
                  onClick={() => sendBackward(selectedElement.id)}
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                  Backward
                </Button>
              </div>
            </CollapsibleContent>
          </Collapsible>
        </div>
      </ScrollArea>
    </div>
  )
}
