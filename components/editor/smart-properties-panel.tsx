"use client"

import { useEditor } from "@/lib/editor-context"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Settings2,
  Type,
  Palette,
  Move,
  ImageIcon,
  Upload,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Bold,
  Italic,
  RotateCw,
  Maximize2,
  MousePointer,
  Trash2,
  Copy,
  Lock,
  Unlock,
} from "lucide-react"

const fontFamilies = [
  { value: "Geist", label: "Geist (Default)" },
  { value: "Arial", label: "Arial" },
  { value: "Helvetica", label: "Helvetica" },
  { value: "Times New Roman", label: "Times New Roman" },
  { value: "Georgia", label: "Georgia" },
]

const fontSizePresets = [12, 14, 16, 18, 24, 32, 48, 64, 72, 96]

export function SmartPropertiesPanel() {
  const { state, updateElement, deleteElement, duplicateElement, toggleLock } = useEditor()
  const selectedElement = state.elements.find((el) => el.id === state.selectedId)

  // Color presets for quick selection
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
  ]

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
            Click on any element in the canvas or the Quick Edit panel to see its properties here.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-full w-80 flex-col border-l border-border bg-card">
      {/* Header with Element Info */}
      <div className="p-4 border-b border-border">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            {selectedElement.type === "text" && <Type className="h-4 w-4 text-primary" />}
            {selectedElement.type === "image" && <ImageIcon className="h-4 w-4 text-primary" />}
            {selectedElement.type === "shape" && <Palette className="h-4 w-4 text-primary" />}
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
        <Tabs defaultValue="style" className="w-full">
          <TabsList className="w-full justify-start rounded-none border-b border-border bg-transparent p-0 h-auto">
            <TabsTrigger
              value="style"
              className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-4 py-2.5"
            >
              Style
            </TabsTrigger>
            <TabsTrigger
              value="position"
              className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-4 py-2.5"
            >
              Position
            </TabsTrigger>
          </TabsList>

          {/* Style Tab */}
          <TabsContent value="style" className="mt-0 p-4 space-y-6">
            {/* Text Styles */}
            {selectedElement.type === "text" && (
              <>
                {/* Font Selection with Preview */}
                <div className="space-y-3">
                  <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Font</Label>
                  <Select
                    value={selectedElement.fontFamily || "Geist"}
                    onValueChange={(value) => updateElement(selectedElement.id, { fontFamily: value })}
                  >
                    <SelectTrigger className="h-10">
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

                {/* Font Size with Presets */}
                <div className="space-y-3">
                  <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Size</Label>
                  <div className="flex items-center gap-2">
                    <Input
                      type="number"
                      value={selectedElement.fontSize || 16}
                      onChange={(e) => updateElement(selectedElement.id, { fontSize: Number(e.target.value) })}
                      className="h-10 w-20"
                    />
                    <span className="text-sm text-muted-foreground">px</span>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {fontSizePresets.map((size) => (
                      <Button
                        key={size}
                        variant={selectedElement.fontSize === size ? "default" : "outline"}
                        size="sm"
                        className="h-7 px-2 text-xs"
                        onClick={() => updateElement(selectedElement.id, { fontSize: size })}
                      >
                        {size}
                      </Button>
                    ))}
                  </div>
                </div>

                {/* Font Weight with Visual Buttons */}
                <div className="space-y-3">
                  <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Style</Label>
                  <div className="flex items-center gap-2">
                    <Button
                      variant={selectedElement.fontWeight === "bold" ? "default" : "outline"}
                      size="sm"
                      className="h-9 w-9 p-0"
                      onClick={() =>
                        updateElement(selectedElement.id, {
                          fontWeight: selectedElement.fontWeight === "bold" ? "normal" : "bold",
                        })
                      }
                    >
                      <Bold className="h-4 w-4" />
                    </Button>
                    <Button variant="outline" size="sm" className="h-9 w-9 p-0 bg-transparent" disabled>
                      <Italic className="h-4 w-4" />
                    </Button>
                    <Separator orientation="vertical" className="h-6 mx-1" />
                    <Button variant="outline" size="sm" className="h-9 w-9 p-0 bg-transparent" disabled>
                      <AlignLeft className="h-4 w-4" />
                    </Button>
                    <Button variant="outline" size="sm" className="h-9 w-9 p-0 bg-transparent" disabled>
                      <AlignCenter className="h-4 w-4" />
                    </Button>
                    <Button variant="outline" size="sm" className="h-9 w-9 p-0 bg-transparent" disabled>
                      <AlignRight className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                {/* Text Color with Presets */}
                <div className="space-y-3">
                  <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Color</Label>
                  <div className="flex items-center gap-2 mb-2">
                    <button
                      className="h-10 w-10 rounded-lg border-2 border-border cursor-pointer hover:border-primary transition-colors"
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
                      className="h-10 flex-1 font-mono text-sm"
                      placeholder="#000000"
                    />
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {colorPresets.map((color) => (
                      <button
                        key={color}
                        className={`h-7 w-7 rounded-md border-2 transition-all ${
                          selectedElement.color === color
                            ? "border-primary scale-110"
                            : "border-transparent hover:border-muted-foreground/50"
                        }`}
                        style={{ backgroundColor: color }}
                        onClick={() => updateElement(selectedElement.id, { color })}
                      />
                    ))}
                  </div>
                </div>
              </>
            )}

            {/* Shape Styles */}
            {selectedElement.type === "shape" && (
              <div className="space-y-3">
                <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  Background Color
                </Label>
                <div className="flex items-center gap-2 mb-2">
                  <button
                    className="h-10 w-10 rounded-lg border-2 border-border cursor-pointer hover:border-primary transition-colors"
                    style={{ backgroundColor: selectedElement.backgroundColor || "#ffffff" }}
                    onClick={() => {
                      const input = document.createElement("input")
                      input.type = "color"
                      input.value = selectedElement.backgroundColor || "#ffffff"
                      input.onchange = (e) => {
                        updateElement(selectedElement.id, { backgroundColor: (e.target as HTMLInputElement).value })
                      }
                      input.click()
                    }}
                  />
                  <Input
                    value={selectedElement.backgroundColor || "#ffffff"}
                    onChange={(e) => updateElement(selectedElement.id, { backgroundColor: e.target.value })}
                    className="h-10 flex-1 font-mono text-sm"
                    placeholder="#ffffff"
                  />
                </div>
                <div className="flex flex-wrap gap-1">
                  {colorPresets.map((color) => (
                    <button
                      key={color}
                      className={`h-7 w-7 rounded-md border-2 transition-all ${
                        selectedElement.backgroundColor === color
                          ? "border-primary scale-110"
                          : "border-transparent hover:border-muted-foreground/50"
                      }`}
                      style={{ backgroundColor: color }}
                      onClick={() => updateElement(selectedElement.id, { backgroundColor: color })}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Image Styles */}
            {selectedElement.type === "image" && (
              <div className="space-y-4">
                <div className="space-y-3">
                  <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                    Current Image
                  </Label>
                  <div className="aspect-video rounded-lg border border-border overflow-hidden bg-secondary">
                    {selectedElement.src ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={selectedElement.src || "/placeholder.svg"}
                        alt={selectedElement.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="h-full w-full flex items-center justify-center">
                        <ImageIcon className="h-8 w-8 text-muted-foreground" />
                      </div>
                    )}
                  </div>
                </div>

                <Button
                  className="w-full gap-2"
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

                <div className="space-y-3">
                  <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                    Or Enter URL
                  </Label>
                  <Input
                    value={selectedElement.src || ""}
                    onChange={(e) => updateElement(selectedElement.id, { src: e.target.value })}
                    placeholder="https://example.com/image.jpg"
                    className="h-10 text-sm"
                  />
                </div>
              </div>
            )}

            {/* Opacity - Common to all */}
            <div className="space-y-3">
              <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Opacity</Label>
              <div className="flex items-center gap-3">
                <Slider
                  value={[selectedElement.opacity * 100]}
                  min={0}
                  max={100}
                  step={1}
                  onValueChange={([value]) => updateElement(selectedElement.id, { opacity: value / 100 })}
                  className="flex-1"
                />
                <span className="w-12 text-right text-sm font-medium">
                  {Math.round(selectedElement.opacity * 100)}%
                </span>
              </div>
            </div>
          </TabsContent>

          {/* Position Tab */}
          <TabsContent value="position" className="mt-0 p-4 space-y-6">
            {/* Position */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Move className="h-4 w-4 text-muted-foreground" />
                <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Position</Label>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-xs text-muted-foreground">X</Label>
                  <Input
                    type="number"
                    value={Math.round(selectedElement.x)}
                    onChange={(e) => updateElement(selectedElement.id, { x: Number(e.target.value) })}
                    className="h-10"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs text-muted-foreground">Y</Label>
                  <Input
                    type="number"
                    value={Math.round(selectedElement.y)}
                    onChange={(e) => updateElement(selectedElement.id, { y: Number(e.target.value) })}
                    className="h-10"
                  />
                </div>
              </div>
            </div>

            {/* Size */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Maximize2 className="h-4 w-4 text-muted-foreground" />
                <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Size</Label>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-xs text-muted-foreground">Width</Label>
                  <Input
                    type="number"
                    value={Math.round(selectedElement.width)}
                    onChange={(e) => updateElement(selectedElement.id, { width: Number(e.target.value) })}
                    className="h-10"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs text-muted-foreground">Height</Label>
                  <Input
                    type="number"
                    value={Math.round(selectedElement.height)}
                    onChange={(e) => updateElement(selectedElement.id, { height: Number(e.target.value) })}
                    className="h-10"
                  />
                </div>
              </div>
            </div>

            {/* Rotation */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <RotateCw className="h-4 w-4 text-muted-foreground" />
                <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Rotation</Label>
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
                <span className="w-12 text-right text-sm font-medium">{selectedElement.rotation}°</span>
              </div>
              {/* Quick rotation buttons */}
              <div className="flex gap-2">
                {[0, 90, 180, 270].map((angle) => (
                  <Button
                    key={angle}
                    variant={selectedElement.rotation === angle ? "default" : "outline"}
                    size="sm"
                    className="flex-1 h-8 text-xs"
                    onClick={() => updateElement(selectedElement.id, { rotation: angle })}
                  >
                    {angle}°
                  </Button>
                ))}
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </ScrollArea>

      {/* Help Footer */}
      <div className="p-3 border-t border-border bg-secondary/30">
        <p className="text-xs text-muted-foreground text-center">Drag elements on canvas to reposition</p>
      </div>
    </div>
  )
}
