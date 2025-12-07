"use client"

import { useEditor } from "@/lib/editor-context"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Palette, ImageIcon, Upload } from "lucide-react"

const colorPresets = [
  "#ffffff",
  "#f8fafc",
  "#f1f5f9",
  "#e2e8f0",
  "#000000",
  "#1e293b",
  "#334155",
  "#6366f1",
  "#8b5cf6",
  "#ec4899",
  "#ef4444",
  "#f97316",
  "#f59e0b",
  "#84cc16",
  "#10b981",
  "#06b6d4",
  "#3b82f6",
  "#1e3a5f",
]

const gradientPresets = [
  "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
  "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)",
  "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)",
  "linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)",
  "linear-gradient(135deg, #fa709a 0%, #fee140 100%)",
  "linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)",
  "linear-gradient(180deg, #2c3e50 0%, #3498db 100%)",
  "linear-gradient(135deg, #ff9a9e 0%, #fecfef 100%)",
]

export function CanvasBackgroundPanel() {
  const { state, setCanvasBackground } = useEditor()

  const handleImageUpload = () => {
    const input = document.createElement("input")
    input.type = "file"
    input.accept = "image/*"
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0]
      if (file) {
        const reader = new FileReader()
        reader.onload = (ev) => {
          setCanvasBackground({ image: ev.target?.result as string, gradient: undefined })
        }
        reader.readAsDataURL(file)
      }
    }
    input.click()
  }

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2 bg-transparent">
          <div
            className="h-4 w-4 rounded border border-border"
            style={{
              backgroundColor: state.canvasBackground.color,
              backgroundImage:
                state.canvasBackground.gradient ||
                (state.canvasBackground.image ? `url(${state.canvasBackground.image})` : undefined),
              backgroundSize: "cover",
            }}
          />
          Background
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-72" align="start">
        <div className="space-y-4">
          <div className="font-medium text-sm">Canvas Background</div>

          <Tabs defaultValue="color">
            <TabsList className="w-full">
              <TabsTrigger value="color" className="flex-1 gap-1.5 text-xs">
                <Palette className="h-3.5 w-3.5" />
                Color
              </TabsTrigger>
              <TabsTrigger value="gradient" className="flex-1 gap-1.5 text-xs">
                <Palette className="h-3.5 w-3.5" />
                Gradient
              </TabsTrigger>
              <TabsTrigger value="image" className="flex-1 gap-1.5 text-xs">
                <ImageIcon className="h-3.5 w-3.5" />
                Image
              </TabsTrigger>
            </TabsList>

            <TabsContent value="color" className="space-y-3 pt-3">
              <div className="flex items-center gap-2">
                <button
                  className="h-9 w-9 rounded-md border-2 border-border cursor-pointer hover:border-primary transition-colors"
                  style={{ backgroundColor: state.canvasBackground.color }}
                  onClick={() => {
                    const input = document.createElement("input")
                    input.type = "color"
                    input.value = state.canvasBackground.color
                    input.onchange = (e) => {
                      setCanvasBackground({
                        color: (e.target as HTMLInputElement).value,
                        gradient: undefined,
                        image: undefined,
                      })
                    }
                    input.click()
                  }}
                />
                <Input
                  value={state.canvasBackground.color}
                  onChange={(e) =>
                    setCanvasBackground({ color: e.target.value, gradient: undefined, image: undefined })
                  }
                  className="h-9 flex-1 font-mono text-xs"
                />
              </div>
              <div className="grid grid-cols-6 gap-1.5">
                {colorPresets.map((color) => (
                  <button
                    key={color}
                    className={`h-7 w-7 rounded-md border-2 transition-all hover:scale-110 ${
                      state.canvasBackground.color === color && !state.canvasBackground.gradient
                        ? "border-primary"
                        : "border-transparent"
                    }`}
                    style={{ backgroundColor: color }}
                    onClick={() => setCanvasBackground({ color, gradient: undefined, image: undefined })}
                  />
                ))}
              </div>
            </TabsContent>

            <TabsContent value="gradient" className="space-y-3 pt-3">
              <div className="grid grid-cols-4 gap-2">
                {gradientPresets.map((gradient, index) => (
                  <button
                    key={index}
                    className={`h-12 rounded-md border-2 transition-all hover:scale-105 ${
                      state.canvasBackground.gradient === gradient ? "border-primary" : "border-transparent"
                    }`}
                    style={{ backgroundImage: gradient }}
                    onClick={() => setCanvasBackground({ gradient, image: undefined })}
                  />
                ))}
              </div>
            </TabsContent>

            <TabsContent value="image" className="space-y-3 pt-3">
              {state.canvasBackground.image && (
                <div className="aspect-video rounded-md overflow-hidden border border-border">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={state.canvasBackground.image || "/placeholder.svg"}
                    alt="Background"
                    className="h-full w-full object-cover"
                  />
                </div>
              )}
              <Button onClick={handleImageUpload} variant="outline" className="w-full gap-2 bg-transparent">
                <Upload className="h-4 w-4" />
                {state.canvasBackground.image ? "Change Image" : "Upload Image"}
              </Button>
              {state.canvasBackground.image && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="w-full text-destructive"
                  onClick={() => setCanvasBackground({ image: undefined })}
                >
                  Remove Image
                </Button>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </PopoverContent>
    </Popover>
  )
}
