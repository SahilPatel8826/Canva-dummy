"use client"

import { useRouter } from "next/navigation"
import { useEditor } from "@/lib/editor-context"
import { Button } from "@/components/ui/button"
import { Download, Upload, Check, Loader2, Sparkles, ChevronRight } from "lucide-react"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { useState } from "react"

interface CanvaHeaderProps {
  onExport: () => Promise<void>
}

export function CanvaHeader({ onExport }: CanvaHeaderProps) {
  const router = useRouter()
  const { state } = useEditor()
  const [showSaved, setShowSaved] = useState(false)
  const [isExporting, setIsExporting] = useState(false)

  const handleSave = () => {
    setShowSaved(true)
    setTimeout(() => setShowSaved(false), 2000)
  }

  const handleExport = async () => {
    setIsExporting(true)
    try {
      await onExport()
    } finally {
      setIsExporting(false)
    }
  }

  const handleImport = () => {
    const input = document.createElement("input")
    input.type = "file"
    input.accept = ".json"
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0]
      if (file) {
        // Handle JSON import
        alert("Import functionality - JSON file selected: " + file.name)
      }
    }
    input.click()
  }

  return (
    <TooltipProvider delayDuration={300}>
      <header className="flex h-14 items-center justify-between border-b border-border bg-card px-4">
        {/* Left Section - Logo */}
        <div className="flex items-center gap-4">
          <button
            onClick={() => router.push("/")}
            className="flex items-center gap-2 hover:opacity-80 transition-opacity"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500">
              <Sparkles className="h-5 w-5 text-white" />
            </div>
            <span className="text-lg font-semibold bg-gradient-to-r from-violet-600 to-fuchsia-600 bg-clip-text text-transparent">
              DesignStudio
            </span>
          </button>

          <div className="h-8 w-px bg-border" />

          {/* Export/Import buttons */}
          <div className="flex items-center gap-1">
            <Button
              variant="outline"
              size="sm"
              className="gap-2 h-9 bg-transparent"
              onClick={handleExport}
              disabled={isExporting}
            >
              {isExporting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
              Export
            </Button>

            <Button variant="outline" size="sm" className="gap-2 h-9 bg-transparent" onClick={handleImport}>
              <Upload className="h-4 w-4" />
              Import
            </Button>
          </div>
        </div>

        {/* Center Section - Auto-save indicator */}
        <div className="flex items-center">
          {showSaved ? (
            <div className="flex items-center gap-1.5 text-sm text-green-600">
              <Check className="h-4 w-4" />
              <span>All changes saved</span>
            </div>
          ) : (
            <button
              onClick={handleSave}
              className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              <Check className="h-4 w-4" />
              <span>All changes saved</span>
            </button>
          )}
        </div>

        {/* Right Section - Edit Template button */}
        <div className="flex items-center gap-2">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                className="gap-2 bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-700 hover:to-fuchsia-700"
                size="sm"
              >
                Edit Template
                <ChevronRight className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom">
              <p>Advanced editing options</p>
            </TooltipContent>
          </Tooltip>
        </div>
      </header>
    </TooltipProvider>
  )
}
