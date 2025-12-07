"use client"

import { useState } from "react"
import { useEditor } from "@/lib/editor-context"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import {
  LayoutTemplate,
  Type,
  ImageIcon,
  Shapes,
  Frame,
  Upload,
  Search,
  Plus,
  X,
  ChevronRight,
  Sparkles,
  Square,
  Circle,
  Triangle,
  Star,
  Heart,
  Hexagon,
  Minus,
  ArrowRight,
  MessageSquare,
  Heading1,
  Heading2,
  AlignLeft,
  Quote,
} from "lucide-react"
import type { CanvasElement } from "@/lib/types"
import { templates, templateTags } from "@/lib/templates-data"
import { useRouter } from "next/navigation"

type SidebarTab = "template" | "text" | "image" | "shape" | "frame" | "upload" | null

const sidebarItems = [
  { id: "template" as const, icon: LayoutTemplate, label: "Template" },
  { id: "text" as const, icon: Type, label: "Text" },
  { id: "image" as const, icon: ImageIcon, label: "Image" },
  { id: "shape" as const, icon: Shapes, label: "Shape" },
  { id: "frame" as const, icon: Frame, label: "Frame" },
  { id: "upload" as const, icon: Upload, label: "Upload" },
]

const shapes = [
  { type: "rectangle", icon: Square, name: "Rectangle", color: "#6366f1" },
  { type: "circle", icon: Circle, name: "Circle", color: "#ec4899" },
  { type: "triangle", icon: Triangle, name: "Triangle", color: "#f59e0b" },
  { type: "line", icon: Minus, name: "Line", color: "#10b981" },
  { type: "star", icon: Star, name: "Star", color: "#8b5cf6" },
  { type: "hexagon", icon: Hexagon, name: "Hexagon", color: "#3b82f6" },
  { type: "heart", icon: Heart, name: "Heart", color: "#ef4444" },
  { type: "arrow", icon: ArrowRight, name: "Arrow", color: "#64748b" },
  { type: "speech", icon: MessageSquare, name: "Speech", color: "#22c55e" },
]

const frames = [
  { type: "circle", name: "Circle", clipPath: "circle(50% at 50% 50%)" },
  { type: "rectangle", name: "Rectangle", clipPath: "inset(0)" },
  { type: "rounded", name: "Rounded", clipPath: "inset(0 round 20px)" },
  { type: "arch", name: "Arch", clipPath: "ellipse(50% 60% at 50% 40%)" },
  {
    type: "star",
    name: "Star",
    clipPath: "polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%)",
  },
  { type: "hexagon", name: "Hexagon", clipPath: "polygon(25% 0%, 75% 0%, 100% 50%, 75% 100%, 25% 100%, 0% 50%)" },
  {
    type: "heart",
    name: "Heart",
    clipPath:
      "path('M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z')",
  },
  { type: "polaroid", name: "Polaroid", clipPath: "inset(5% 5% 15% 5% round 4px)" },
]

const textStyles = [
  { name: "Heading", fontSize: 48, fontWeight: "bold", content: "Add a heading", icon: Heading1 },
  { name: "Subheading", fontSize: 32, fontWeight: "600", content: "Add a subheading", icon: Heading2 },
  { name: "Body Text", fontSize: 18, fontWeight: "normal", content: "Add body text", icon: AlignLeft },
  { name: "Quote", fontSize: 24, fontWeight: "normal", content: '"Add a quote"', icon: Quote, fontStyle: "italic" },
]

const stockImages = [
  { src: "/modern-office.png", label: "Office" },
  { src: "/business-meeting-team.jpg", label: "Meeting" },
  { src: "/mountain-sunset-vista.png", label: "Mountain" },
  { src: "/ocean-beach-waves.jpg", label: "Beach" },
  { src: "/technology-laptop-coding.jpg", label: "Tech" },
  { src: "/happy-team-celebration.jpg", label: "Team" },
  { src: "/restaurant-food-photography.png", label: "Food" },
  { src: "/fashion-model-portrait.png", label: "Fashion" },
]

export function CanvaSidebar() {
  const router = useRouter()
  const { addElement, state } = useEditor()
  const [activeTab, setActiveTab] = useState<SidebarTab>(null)
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedTags, setSelectedTags] = useState<string[]>([])

  const canvasWidth = state.template?.width || 800
  const canvasHeight = state.template?.height || 600

  const handleAddText = (style: (typeof textStyles)[0]) => {
    const newElement: CanvasElement = {
      id: `text-${Date.now()}`,
      type: "text",
      x: canvasWidth / 2 - 125,
      y: canvasHeight / 2 - 30,
      width: 250,
      height: Math.max(60, style.fontSize * 2),
      rotation: 0,
      content: style.content,
      fontSize: style.fontSize,
      fontFamily: "Inter",
      fontWeight: style.fontWeight,
      fontStyle: style.fontStyle,
      color: "#1e293b",
      opacity: 1,
      locked: false,
      visible: true,
      name: style.name,
      textAlign: "center",
    }
    addElement(newElement)
  }

  const handleAddShape = (shapeType: string, color: string) => {
    const size = shapeType === "line" ? { width: 200, height: 4 } : { width: 150, height: 150 }
    const newElement: CanvasElement = {
      id: `shape-${Date.now()}`,
      type: "shape",
      shapeType: shapeType as any,
      x: canvasWidth / 2 - size.width / 2,
      y: canvasHeight / 2 - size.height / 2,
      width: size.width,
      height: size.height,
      rotation: 0,
      backgroundColor: color,
      borderRadius: shapeType === "rectangle" ? 8 : 0,
      opacity: 1,
      locked: false,
      visible: true,
      name: shapeType.charAt(0).toUpperCase() + shapeType.slice(1),
    }
    addElement(newElement)
  }

  const handleAddFrame = (frame: (typeof frames)[0]) => {
    const newElement: CanvasElement = {
      id: `frame-${Date.now()}`,
      type: "frame",
      frameType: frame.type as any,
      x: canvasWidth / 2 - 100,
      y: canvasHeight / 2 - 100,
      width: 200,
      height: 200,
      rotation: 0,
      clipPath: frame.clipPath,
      src: "/placeholder-image-for-frame.jpg",
      opacity: 1,
      locked: false,
      visible: true,
      name: `${frame.name} Frame`,
      borderColor: "#e2e8f0",
      borderWidth: 2,
    }
    addElement(newElement)
  }

  const handleAddImage = (src: string, label: string) => {
    const newElement: CanvasElement = {
      id: `image-${Date.now()}`,
      type: "image",
      x: canvasWidth / 2 - 150,
      y: canvasHeight / 2 - 100,
      width: 300,
      height: 200,
      rotation: 0,
      src,
      opacity: 1,
      locked: false,
      visible: true,
      name: label,
    }
    addElement(newElement)
  }

  const handleUpload = () => {
    const input = document.createElement("input")
    input.type = "file"
    input.accept = "image/*"
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0]
      if (file) {
        const reader = new FileReader()
        reader.onload = (ev) => {
          handleAddImage(ev.target?.result as string, file.name)
        }
        reader.readAsDataURL(file)
      }
    }
    input.click()
  }

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) => (prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]))
  }

  const filteredTemplates = templates.filter((t) => {
    const matchesSearch = t.name.toLowerCase().includes(searchQuery.toLowerCase())
    return matchesSearch
  })

  const renderPanel = () => {
    if (!activeTab) return null

    return (
      <div className="w-72 border-r border-border bg-card flex flex-col animate-in slide-in-from-left-2 duration-200">
        <div className="flex items-center justify-between p-3 border-b border-border">
          <span className="font-medium text-sm capitalize">{activeTab}</span>
          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setActiveTab(null)}>
            <X className="h-4 w-4" />
          </Button>
        </div>

        <ScrollArea className="flex-1">
          {activeTab === "template" && (
            <div className="p-3 space-y-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search templates"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9 h-9"
                />
              </div>

              <div className="flex flex-wrap gap-1.5">
                {templateTags.slice(0, 5).map((tag) => (
                  <button
                    key={tag}
                    onClick={() => toggleTag(tag)}
                    className={cn(
                      "px-2.5 py-1 text-xs rounded-full border transition-colors",
                      selectedTags.includes(tag)
                        ? "bg-primary text-primary-foreground border-primary"
                        : "bg-secondary text-secondary-foreground border-border hover:border-primary/50",
                    )}
                  >
                    {tag}
                  </button>
                ))}
                <button className="px-2 py-1 text-xs text-muted-foreground hover:text-foreground">
                  <ChevronRight className="h-3 w-3" />
                </button>
              </div>

              <div className="space-y-2">
                {filteredTemplates.map((template) => (
                  <button
                    key={template.id}
                    onClick={() => router.push(`/editor/${template.id}`)}
                    className="w-full group relative rounded-lg border border-border overflow-hidden hover:border-primary/50 transition-all"
                  >
                    {template.id === "blank" ? (
                      <div className="aspect-square bg-white flex items-center justify-center border-2 border-dashed border-border">
                        <div className="text-center">
                          <Plus className="h-8 w-8 mx-auto text-muted-foreground" />
                          <span className="text-sm text-muted-foreground mt-2 block">Blank Canvas</span>
                        </div>
                      </div>
                    ) : (
                      <div
                        className="aspect-square"
                        style={{ backgroundColor: template.elements[0]?.backgroundColor || "#f1f5f9" }}
                      >
                        <div className="absolute inset-0 flex items-center justify-center p-4">
                          <span
                            className="text-xs font-medium text-center"
                            style={{ color: template.elements[1]?.color || "#1e293b" }}
                          >
                            {template.name}
                          </span>
                        </div>
                      </div>
                    )}
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <span className="text-white text-xs font-medium">Use Template</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {activeTab === "text" && (
            <div className="p-3 space-y-3">
              <p className="text-xs text-muted-foreground">Click to add text</p>
              {textStyles.map((style, i) => (
                <button
                  key={i}
                  onClick={() => handleAddText(style)}
                  className="w-full p-3 rounded-lg border-2 border-dashed border-border hover:border-primary hover:bg-primary/5 transition-all text-left"
                >
                  <div className="flex items-center gap-3">
                    <div className="h-9 w-9 rounded-lg bg-secondary flex items-center justify-center">
                      <style.icon className="h-4 w-4 text-muted-foreground" />
                    </div>
                    <div>
                      <p className="font-medium text-sm">{style.name}</p>
                      <p className="text-xs text-muted-foreground">{style.content}</p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}

          {activeTab === "image" && (
            <div className="p-3 space-y-4">
              <Button onClick={handleUpload} className="w-full gap-2">
                <Upload className="h-4 w-4" />
                Upload Image
              </Button>

              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input placeholder="Search photos" className="pl-9 h-9" />
              </div>

              <div className="grid grid-cols-2 gap-2">
                {stockImages.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => handleAddImage(img.src, img.label)}
                    className="group relative aspect-video rounded-lg overflow-hidden border border-border hover:border-primary transition-all"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={img.src || "/placeholder.svg"} alt={img.label} className="h-full w-full object-cover" />
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <Plus className="h-5 w-5 text-white" />
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {activeTab === "shape" && (
            <div className="p-3 space-y-4">
              <p className="text-xs text-muted-foreground">Click to add shapes</p>
              <div className="grid grid-cols-3 gap-2">
                {shapes.map((shape) => (
                  <button
                    key={shape.type}
                    onClick={() => handleAddShape(shape.type, shape.color)}
                    className="aspect-square rounded-lg border-2 border-dashed border-border hover:border-primary hover:bg-primary/5 transition-all flex flex-col items-center justify-center gap-1"
                  >
                    <shape.icon className="h-6 w-6" style={{ color: shape.color }} />
                    <span className="text-[10px] text-muted-foreground">{shape.name}</span>
                  </button>
                ))}
              </div>

              <div className="pt-4 border-t border-border">
                <p className="text-xs font-medium text-muted-foreground mb-3">Quick Colors</p>
                <div className="grid grid-cols-4 gap-2">
                  {["#6366f1", "#ec4899", "#f59e0b", "#10b981", "#3b82f6", "#ef4444", "#8b5cf6", "#000000"].map(
                    (color) => (
                      <button
                        key={color}
                        onClick={() => handleAddShape("rectangle", color)}
                        className="aspect-square rounded-lg border-2 border-transparent hover:border-foreground/30 transition-all"
                        style={{ backgroundColor: color }}
                      />
                    ),
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === "frame" && (
            <div className="p-3 space-y-4">
              <p className="text-xs text-muted-foreground">Add frames for images</p>
              <div className="grid grid-cols-2 gap-3">
                {frames.map((frame) => (
                  <button
                    key={frame.type}
                    onClick={() => handleAddFrame(frame)}
                    className="aspect-square rounded-lg border-2 border-dashed border-border hover:border-primary hover:bg-primary/5 transition-all flex flex-col items-center justify-center gap-2 p-3"
                  >
                    <div
                      className="w-12 h-12 bg-gradient-to-br from-primary/20 to-primary/40"
                      style={{ clipPath: frame.clipPath }}
                    />
                    <span className="text-xs text-muted-foreground">{frame.name}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {activeTab === "upload" && (
            <div className="p-3 space-y-4">
              <div
                onClick={handleUpload}
                className="border-2 border-dashed border-border rounded-lg p-8 text-center hover:border-primary hover:bg-primary/5 transition-all cursor-pointer"
              >
                <Upload className="h-10 w-10 mx-auto text-muted-foreground mb-3" />
                <p className="font-medium text-sm">Upload an image</p>
                <p className="text-xs text-muted-foreground mt-1">or drag and drop</p>
              </div>

              <div className="text-xs text-muted-foreground">
                <p className="font-medium mb-1">Supported formats:</p>
                <p>JPG, PNG, SVG, GIF, WEBP</p>
              </div>
            </div>
          )}
        </ScrollArea>
      </div>
    )
  }

  return (
    <TooltipProvider delayDuration={100}>
      <div className="flex h-full">
        {/* Icon sidebar */}
        <div className="w-16 border-r border-border bg-card flex flex-col items-center py-2 gap-1">
          {sidebarItems.map((item) => (
            <Tooltip key={item.id}>
              <TooltipTrigger asChild>
                <button
                  onClick={() => setActiveTab(activeTab === item.id ? null : item.id)}
                  className={cn(
                    "w-12 h-12 rounded-lg flex flex-col items-center justify-center gap-0.5 transition-colors",
                    activeTab === item.id
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:bg-secondary hover:text-foreground",
                  )}
                >
                  <item.icon className="h-5 w-5" />
                  <span className="text-[10px]">{item.label}</span>
                </button>
              </TooltipTrigger>
              <TooltipContent side="right">
                <p>{item.label}</p>
              </TooltipContent>
            </Tooltip>
          ))}

          <div className="flex-1" />

          <Tooltip>
            <TooltipTrigger asChild>
              <button className="w-12 h-12 rounded-lg flex flex-col items-center justify-center gap-0.5 text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors">
                <Sparkles className="h-5 w-5" />
                <span className="text-[10px]">AI</span>
              </button>
            </TooltipTrigger>
            <TooltipContent side="right">
              <p>AI Tools (Coming Soon)</p>
            </TooltipContent>
          </Tooltip>
        </div>

        {/* Expandable panel */}
        {renderPanel()}
      </div>
    </TooltipProvider>
  )
}
