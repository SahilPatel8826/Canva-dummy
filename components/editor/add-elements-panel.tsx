"use client"

import { useEditor } from "@/lib/editor-context"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Type,
  ImageIcon,
  Square,
  Circle,
  Triangle,
  Minus,
  Star,
  Upload,
  Search,
  Heading1,
  Heading2,
  AlignLeft,
  Hexagon,
  Pentagon,
  Octagon,
  Heart,
  ArrowRight,
  ArrowUp,
  MessageSquare,
  Badge,
  Link,
  Sparkles,
  LayoutTemplate,
  Quote,
  List,
  CheckCircle,
} from "lucide-react"
import { useState } from "react"
import type { CanvasElement } from "@/lib/types"
import { cn } from "@/lib/utils"

const shapeTemplates = [
  { type: "rectangle", icon: Square, name: "Rectangle", color: "#6366f1" },
  { type: "circle", icon: Circle, name: "Circle", color: "#ec4899" },
  { type: "triangle", icon: Triangle, name: "Triangle", color: "#f59e0b" },
  { type: "line", icon: Minus, name: "Line", color: "#10b981" },
  { type: "star", icon: Star, name: "Star", color: "#8b5cf6" },
  { type: "hexagon", icon: Hexagon, name: "Hexagon", color: "#3b82f6" },
  { type: "pentagon", icon: Pentagon, name: "Pentagon", color: "#14b8a6" },
  { type: "octagon", icon: Octagon, name: "Octagon", color: "#f97316" },
  { type: "heart", icon: Heart, name: "Heart", color: "#ef4444" },
  { type: "arrow", icon: ArrowRight, name: "Arrow", color: "#64748b" },
  { type: "arrowUp", icon: ArrowUp, name: "Arrow Up", color: "#64748b" },
  { type: "speech", icon: MessageSquare, name: "Speech", color: "#22c55e" },
] as const

const textTemplates = [
  { name: "Heading", fontSize: 48, fontWeight: "bold", content: "Add a heading", icon: Heading1 },
  { name: "Subheading", fontSize: 32, fontWeight: "600", content: "Add a subheading", icon: Heading2 },
  { name: "Body Text", fontSize: 18, fontWeight: "normal", content: "Add body text", icon: AlignLeft },
  { name: "Caption", fontSize: 14, fontWeight: "normal", content: "Add a caption", icon: AlignLeft },
  { name: "Quote", fontSize: 24, fontWeight: "italic", content: '"Add an inspiring quote"', icon: Quote },
  { name: "List Item", fontSize: 16, fontWeight: "normal", content: "• List item here", icon: List },
]

const stockImageCategories = [
  {
    name: "Business",
    images: [
      { src: "/modern-office.png", label: "Office" },
      { src: "/business-meeting-team.jpg", label: "Meeting" },
      { src: "/professional-handshake-deal.jpg", label: "Deal" },
      { src: "/startup-laptop-coffee.jpg", label: "Startup" },
    ],
  },
  {
    name: "Nature",
    images: [
      { src: "/mountain-sunset-vista.png", label: "Mountain" },
      { src: "/ocean-beach-waves.jpg", label: "Beach" },
      { src: "/lush-green-forest.png", label: "Forest" },
      { src: "/flower-garden-colorful.jpg", label: "Garden" },
    ],
  },
  {
    name: "Technology",
    images: [
      { src: "/smartphone-mobile-app.jpg", label: "Mobile" },
      { src: "/computer-code-programming.jpg", label: "Code" },
      { src: "/ai-robot.png", label: "AI" },
      { src: "/data-analytics-dashboard.png", label: "Analytics" },
    ],
  },
  {
    name: "People",
    images: [
      { src: "/happy-diverse-team.jpg", label: "Team" },
      { src: "/professional-woman-portrait.png", label: "Portrait" },
      { src: "/people-celebrating-success.jpg", label: "Celebration" },
      { src: "/family-happy-together.jpg", label: "Family" },
    ],
  },
]

const elementTemplates = [
  {
    name: "Call to Action",
    description: "Button with text",
    icon: Badge,
    elements: [
      {
        type: "shape" as const,
        shapeType: "rectangle" as const,
        width: 200,
        height: 50,
        backgroundColor: "#6366f1",
        borderRadius: 25,
      },
      {
        type: "text" as const,
        content: "Get Started",
        fontSize: 18,
        fontWeight: "bold",
        color: "#ffffff",
        width: 200,
        height: 50,
        textAlign: "center" as const,
      },
    ],
  },
  {
    name: "Feature Card",
    description: "Icon + Title + Text",
    icon: LayoutTemplate,
    elements: [
      {
        type: "shape" as const,
        shapeType: "rectangle" as const,
        width: 280,
        height: 180,
        backgroundColor: "#f8fafc",
        borderRadius: 12,
        borderColor: "#e2e8f0",
        borderWidth: 1,
      },
      {
        type: "shape" as const,
        shapeType: "circle" as const,
        width: 48,
        height: 48,
        backgroundColor: "#6366f1",
        offsetY: -50,
      },
      {
        type: "text" as const,
        content: "Feature Title",
        fontSize: 20,
        fontWeight: "bold",
        color: "#1e293b",
        width: 240,
        height: 30,
        textAlign: "center" as const,
        offsetY: 10,
      },
      {
        type: "text" as const,
        content: "Description text goes here explaining the feature.",
        fontSize: 14,
        color: "#64748b",
        width: 240,
        height: 50,
        textAlign: "center" as const,
        offsetY: 45,
      },
    ],
  },
  {
    name: "Testimonial",
    description: "Quote with avatar",
    icon: Quote,
    elements: [
      {
        type: "shape" as const,
        shapeType: "rectangle" as const,
        width: 320,
        height: 160,
        backgroundColor: "#fefce8",
        borderRadius: 12,
      },
      {
        type: "text" as const,
        content: '"This is an amazing product that changed my life!"',
        fontSize: 16,
        fontWeight: "normal",
        fontStyle: "italic",
        color: "#854d0e",
        width: 280,
        height: 80,
        textAlign: "center" as const,
        offsetY: -25,
      },
      {
        type: "text" as const,
        content: "— John Doe, CEO",
        fontSize: 14,
        fontWeight: "600",
        color: "#a16207",
        width: 280,
        height: 24,
        textAlign: "center" as const,
        offsetY: 45,
      },
    ],
  },
  {
    name: "Badge",
    description: "Label tag",
    icon: CheckCircle,
    elements: [
      {
        type: "shape" as const,
        shapeType: "rectangle" as const,
        width: 100,
        height: 32,
        backgroundColor: "#dcfce7",
        borderRadius: 16,
      },
      {
        type: "text" as const,
        content: "NEW",
        fontSize: 12,
        fontWeight: "bold",
        color: "#166534",
        width: 100,
        height: 32,
        textAlign: "center" as const,
      },
    ],
  },
]

export function AddElementsPanel() {
  const { addElement, state } = useEditor()
  const [searchQuery, setSearchQuery] = useState("")
  const [imageUrl, setImageUrl] = useState("")
  const [activeImageCategory, setActiveImageCategory] = useState("Business")
  const [showSuccess, setShowSuccess] = useState<string | null>(null)

  const canvasWidth = state.template?.width || 800
  const canvasHeight = state.template?.height || 600

  const showAddedFeedback = (type: string) => {
    setShowSuccess(type)
    setTimeout(() => setShowSuccess(null), 1000)
  }

  const handleAddText = (template: (typeof textTemplates)[0]) => {
    const newElement: CanvasElement = {
      id: `text-${Date.now()}`,
      type: "text",
      x: canvasWidth / 2 - 100,
      y: canvasHeight / 2 - 20,
      width: 250,
      height: Math.max(60, template.fontSize * 2),
      rotation: 0,
      content: template.content,
      fontSize: template.fontSize,
      fontFamily: "Inter",
      fontWeight: template.fontWeight,
      color: "#1e293b",
      opacity: 1,
      locked: false,
      visible: true,
      name: template.name,
      textAlign: "center",
    }
    addElement(newElement)
    showAddedFeedback("text")
  }

  const handleAddShape = (shapeType: string, color: string) => {
    const size =
      shapeType === "line"
        ? { width: 200, height: 4 }
        : shapeType === "arrow" || shapeType === "arrowUp"
          ? { width: 150, height: 40 }
          : { width: 150, height: 150 }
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
      borderColor: color,
      borderWidth: 0,
      borderRadius: shapeType === "rectangle" ? 8 : 0,
      opacity: 1,
      locked: false,
      visible: true,
      name: shapeType.charAt(0).toUpperCase() + shapeType.slice(1),
    }
    addElement(newElement)
    showAddedFeedback("shape")
  }

  const handleAddImage = (src: string, label?: string) => {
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
      name: label || "Image",
      filters: {
        brightness: 100,
        contrast: 100,
        saturation: 100,
        blur: 0,
        grayscale: 0,
      },
    }
    addElement(newElement)
    showAddedFeedback("image")
  }

  const handleUploadImage = () => {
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

  const handleAddImageFromUrl = () => {
    if (imageUrl.trim()) {
      handleAddImage(imageUrl.trim(), "URL Image")
      setImageUrl("")
    }
  }

  const handleAddTemplate = (template: (typeof elementTemplates)[0]) => {
    const centerX = canvasWidth / 2
    const centerY = canvasHeight / 2

    template.elements.forEach((el, index) => {
      const offsetX = el.type === "text" && "offsetX" in el ? (el as any).offsetX || 0 : 0
      const offsetY = "offsetY" in el ? (el as any).offsetY || 0 : 0

      const newElement: CanvasElement = {
        id: `template-${Date.now()}-${index}`,
        type: el.type,
        x: centerX - el.width / 2 + offsetX,
        y: centerY - (template.elements[0]?.height || 100) / 2 + offsetY,
        width: el.width,
        height: el.height,
        rotation: 0,
        opacity: 1,
        locked: false,
        visible: true,
        name: `${template.name} - ${el.type}`,
        ...(el.type === "shape" && {
          shapeType: (el as any).shapeType,
          backgroundColor: (el as any).backgroundColor,
          borderRadius: (el as any).borderRadius || 0,
          borderColor: (el as any).borderColor,
          borderWidth: (el as any).borderWidth || 0,
        }),
        ...(el.type === "text" && {
          content: (el as any).content,
          fontSize: (el as any).fontSize,
          fontWeight: (el as any).fontWeight || "normal",
          fontFamily: "Inter",
          color: (el as any).color,
          textAlign: (el as any).textAlign || "left",
        }),
      }
      addElement(newElement)
    })
    showAddedFeedback("template")
  }

  return (
    <ScrollArea className="flex-1">
      {showSuccess && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-green-500 text-white px-4 py-2 rounded-full text-sm font-medium shadow-lg animate-in fade-in slide-in-from-top-2 duration-200">
          <CheckCircle className="inline-block w-4 h-4 mr-2" />
          Added to canvas!
        </div>
      )}

      <Tabs defaultValue="text" className="w-full">
        <TabsList className="w-full justify-start rounded-none border-b border-border bg-transparent p-0 h-auto px-2 flex-wrap">
          <TabsTrigger
            value="text"
            className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-3 py-2.5 text-xs"
          >
            <Type className="h-3.5 w-3.5 mr-1.5" />
            Text
          </TabsTrigger>
          <TabsTrigger
            value="shapes"
            className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-3 py-2.5 text-xs"
          >
            <Square className="h-3.5 w-3.5 mr-1.5" />
            Shapes
          </TabsTrigger>
          <TabsTrigger
            value="images"
            className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-3 py-2.5 text-xs"
          >
            <ImageIcon className="h-3.5 w-3.5 mr-1.5" />
            Images
          </TabsTrigger>
          <TabsTrigger
            value="templates"
            className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-3 py-2.5 text-xs"
          >
            <Sparkles className="h-3.5 w-3.5 mr-1.5" />
            Quick Add
          </TabsTrigger>
        </TabsList>

        {/* Text Tab */}
        <TabsContent value="text" className="mt-0 p-4 space-y-3">
          <p className="text-xs text-muted-foreground mb-3">Click to add text to your design</p>
          {textTemplates.map((template, index) => (
            <button
              key={index}
              onClick={() => handleAddText(template)}
              className="w-full p-4 rounded-xl border-2 border-dashed border-border hover:border-primary hover:bg-primary/5 transition-all text-left group active:scale-[0.98]"
            >
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-secondary flex items-center justify-center group-hover:bg-primary/10 transition-colors">
                  <template.icon className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm">{template.name}</p>
                  <p
                    className="text-muted-foreground truncate mt-0.5"
                    style={{ fontSize: Math.min(template.fontSize, 14), fontWeight: template.fontWeight }}
                  >
                    {template.content}
                  </p>
                </div>
              </div>
            </button>
          ))}
        </TabsContent>

        {/* Shapes Tab */}
        <TabsContent value="shapes" className="mt-0 p-4">
          <p className="text-xs text-muted-foreground mb-3">Click to add shapes</p>
          <div className="grid grid-cols-4 gap-2">
            {shapeTemplates.map((shape) => (
              <button
                key={shape.type}
                onClick={() => handleAddShape(shape.type, shape.color)}
                className="aspect-square rounded-xl border-2 border-dashed border-border hover:border-primary hover:bg-primary/5 transition-all flex flex-col items-center justify-center gap-1.5 group active:scale-95"
                title={shape.name}
              >
                <shape.icon className="h-6 w-6 transition-colors" style={{ color: shape.color }} />
                <span className="text-[9px] text-muted-foreground group-hover:text-foreground truncate w-full text-center px-1">
                  {shape.name}
                </span>
              </button>
            ))}
          </div>

          <div className="mt-6 space-y-3">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Quick Colored Shapes</p>
            <div className="grid grid-cols-4 gap-2">
              {[
                { color: "#6366f1", name: "Indigo" },
                { color: "#ec4899", name: "Pink" },
                { color: "#f59e0b", name: "Amber" },
                { color: "#10b981", name: "Emerald" },
                { color: "#3b82f6", name: "Blue" },
                { color: "#ef4444", name: "Red" },
                { color: "#8b5cf6", name: "Violet" },
                { color: "#000000", name: "Black" },
              ].map((item) => (
                <button
                  key={item.color}
                  onClick={() => handleAddShape("rectangle", item.color)}
                  className="aspect-square rounded-xl border-2 border-transparent hover:border-foreground/30 transition-all hover:scale-105 active:scale-95 flex items-center justify-center"
                  style={{ backgroundColor: item.color }}
                  title={`Add ${item.name} rectangle`}
                >
                  <Square className="h-5 w-5 text-white/50" />
                </button>
              ))}
            </div>
          </div>
        </TabsContent>

        {/* Images Tab */}
        <TabsContent value="images" className="mt-0 p-4 space-y-4">
          {/* Upload Section */}
          <div className="space-y-2">
            <Button onClick={handleUploadImage} className="w-full gap-2" variant="default">
              <Upload className="h-4 w-4" />
              Upload from Computer
            </Button>

            <div className="flex gap-2">
              <Input
                placeholder="Paste image URL..."
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                className="flex-1 text-sm"
                onKeyDown={(e) => e.key === "Enter" && handleAddImageFromUrl()}
              />
              <Button variant="secondary" size="icon" onClick={handleAddImageFromUrl} disabled={!imageUrl.trim()}>
                <Link className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search stock photos..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>

          {/* Category Tabs */}
          <div className="flex gap-2 overflow-x-auto pb-2">
            {stockImageCategories.map((category) => (
              <button
                key={category.name}
                onClick={() => setActiveImageCategory(category.name)}
                className={cn(
                  "px-3 py-1.5 text-xs font-medium rounded-full whitespace-nowrap transition-colors",
                  activeImageCategory === category.name
                    ? "bg-primary text-primary-foreground"
                    : "bg-secondary text-secondary-foreground hover:bg-secondary/80",
                )}
              >
                {category.name}
              </button>
            ))}
          </div>

          {/* Images Grid */}
          <div className="grid grid-cols-2 gap-2">
            {stockImageCategories
              .find((c) => c.name === activeImageCategory)
              ?.images.filter((img) => !searchQuery || img.label.toLowerCase().includes(searchQuery.toLowerCase()))
              .map((img, index) => (
                <button
                  key={index}
                  onClick={() => handleAddImage(img.src, img.label)}
                  className="group relative aspect-video rounded-lg overflow-hidden border-2 border-transparent hover:border-primary transition-all active:scale-95"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={img.src || "/placeholder.svg"}
                    alt={img.label}
                    className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-2">
                    <span className="text-white text-xs font-medium">{img.label}</span>
                  </div>
                </button>
              ))}
          </div>
        </TabsContent>

        {/* Quick Add Templates Tab */}
        <TabsContent value="templates" className="mt-0 p-4 space-y-3">
          <p className="text-xs text-muted-foreground mb-3">Pre-made element combinations</p>
          {elementTemplates.map((template, index) => (
            <button
              key={index}
              onClick={() => handleAddTemplate(template)}
              className="w-full p-4 rounded-xl border-2 border-dashed border-border hover:border-primary hover:bg-primary/5 transition-all text-left group active:scale-[0.98]"
            >
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-lg bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center group-hover:from-primary/30 group-hover:to-primary/10 transition-colors">
                  <template.icon className="h-6 w-6 text-primary" />
                </div>
                <div className="flex-1">
                  <p className="font-medium text-sm">{template.name}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{template.description}</p>
                </div>
                <div className="h-8 w-8 rounded-full bg-secondary flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <Sparkles className="h-4 w-4 text-primary" />
                </div>
              </div>
            </button>
          ))}
        </TabsContent>
      </Tabs>
    </ScrollArea>
  )
}
