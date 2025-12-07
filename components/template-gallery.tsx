"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { templates, categories } from "@/lib/templates-data"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Search, LayoutGrid, Sparkles, Pencil, Plus } from "lucide-react"

export function TemplateGallery() {
  const [selectedCategory, setSelectedCategory] = useState("All")
  const [searchQuery, setSearchQuery] = useState("")
  const router = useRouter()

  const filteredTemplates = templates.filter((template) => {
    const matchesCategory = selectedCategory === "All" || template.category === selectedCategory
    const matchesSearch = template.name.toLowerCase().includes(searchQuery.toLowerCase())
    return matchesCategory && matchesSearch
  })

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500">
              <Sparkles className="h-5 w-5 text-white" />
            </div>
            <span className="text-xl font-semibold bg-gradient-to-r from-violet-600 to-fuchsia-600 bg-clip-text text-transparent">
              DesignStudio
            </span>
          </div>
          <div className="relative w-80">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search templates..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-secondary border-0 h-10"
            />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-12">
        {/* Hero Section */}
        <div className="mb-12 text-center">
          <h1 className="text-4xl font-bold tracking-tight text-balance">Design Made Simple</h1>
          <p className="mt-4 text-lg text-muted-foreground text-pretty max-w-2xl mx-auto">
            Choose a template or start from scratch. Click to edit text and images - no design skills needed.
          </p>
          <div className="mt-8 flex items-center justify-center gap-8 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-medium">
                1
              </div>
              <span>Pick a template</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-medium">
                2
              </div>
              <span>Edit text & images</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-medium">
                3
              </div>
              <span>Export & share</span>
            </div>
          </div>
        </div>

        {/* Category Filter */}
        <div className="mb-8 flex items-center gap-2">
          <LayoutGrid className="h-5 w-5 text-muted-foreground" />
          <span className="text-sm font-medium text-muted-foreground mr-2">Filter:</span>
          {categories.map((category) => (
            <Button
              key={category}
              variant={selectedCategory === category ? "default" : "secondary"}
              size="sm"
              onClick={() => setSelectedCategory(category)}
              className="rounded-full"
            >
              {category}
            </Button>
          ))}
        </div>

        {/* Template Grid */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredTemplates.map((template) => (
            <button
              key={template.id}
              onClick={() => router.push(`/editor/${template.id}`)}
              className="group relative overflow-hidden rounded-2xl border border-border bg-card transition-all hover:border-primary/50 hover:shadow-xl hover:shadow-primary/10 text-left"
            >
              {/* Thumbnail */}
              <div className="relative aspect-[4/3] overflow-hidden bg-secondary">
                {template.id === "blank" ? (
                  <div className="flex h-full w-full items-center justify-center bg-white border-2 border-dashed border-border">
                    <div className="text-center">
                      <Plus className="h-10 w-10 mx-auto text-muted-foreground mb-2" />
                      <span className="text-sm text-muted-foreground">Blank Canvas</span>
                    </div>
                  </div>
                ) : (
                  <div
                    className="h-full w-full flex items-center justify-center"
                    style={{ backgroundColor: template.elements[0]?.backgroundColor || "#f1f5f9" }}
                  >
                    <span
                      className="text-sm font-medium text-center px-4"
                      style={{ color: template.elements[1]?.color || "#1e293b" }}
                    >
                      {template.name}
                    </span>
                  </div>
                )}
                {/* Hover Overlay */}
                <div className="absolute inset-0 flex items-center justify-center bg-black/60 opacity-0 transition-opacity group-hover:opacity-100">
                  <span className="flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground shadow-lg">
                    <Pencil className="h-4 w-4" />
                    {template.id === "blank" ? "Create New" : "Edit Template"}
                  </span>
                </div>
              </div>

              {/* Info */}
              <div className="p-4">
                <h3 className="font-semibold text-card-foreground">{template.name}</h3>
                <div className="mt-2 flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">{template.category}</span>
                  <span className="text-xs text-muted-foreground bg-secondary px-2 py-1 rounded">
                    {template.width} x {template.height}
                  </span>
                </div>
              </div>
            </button>
          ))}
        </div>

        {filteredTemplates.length === 0 && (
          <div className="py-20 text-center">
            <p className="text-muted-foreground">No templates found matching your criteria.</p>
          </div>
        )}
      </main>
    </div>
  )
}
