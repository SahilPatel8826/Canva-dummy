"use client"

import { useRouter } from "next/navigation"
import { useEditor } from "@/lib/editor-context"
import { Button } from "@/components/ui/button"
import { ArrowLeft, Download, Share2, Sparkles, Check, Loader2 } from "lucide-react"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { useState } from "react"

interface ImprovedHeaderProps {
  onExport: () => Promise<void>
}

export function ImprovedHeader({ onExport }: ImprovedHeaderProps) {
  const router = useRouter()
  const { state } = useEditor()
  const [showSaved, setShowSaved] = useState(false)
  const [isExporting, setIsExporting] = useState(false)

  const handleSave = () => {
    // Simulate save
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

  return (
    <TooltipProvider delayDuration={300}>
      <header className="flex h-16 items-center justify-between border-b border-border bg-card px-4">
        {/* Left Section */}
        <div className="flex items-center gap-4">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="sm" onClick={() => router.push("/")} className="gap-2">
                <ArrowLeft className="h-4 w-4" />
                <span className="hidden sm:inline">Back</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom">
              <p>Back to Templates</p>
            </TooltipContent>
          </Tooltip>

          <div className="h-8 w-px bg-border" />

          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary">
              <Sparkles className="h-5 w-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-base font-semibold leading-none">{state.template?.name}</h1>
              <p className="text-xs text-muted-foreground mt-1">
                {state.template?.width} x {state.template?.height}px • {state.template?.category}
              </p>
            </div>
          </div>
        </div>

        {/* Right Section */}
        <div className="flex items-center gap-2">
          {/* Auto-save indicator */}
          {showSaved && (
            <div className="flex items-center gap-1.5 text-sm text-green-600 mr-2">
              <Check className="h-4 w-4" />
              <span>Saved</span>
            </div>
          )}

          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="outline" size="sm" onClick={handleSave} className="gap-2 bg-transparent">
                <Check className="h-4 w-4" />
                <span className="hidden sm:inline">Save</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom">
              <p>Save your changes</p>
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="outline" size="sm" className="gap-2 bg-transparent">
                <Share2 className="h-4 w-4" />
                <span className="hidden sm:inline">Share</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom">
              <p>Share with others</p>
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="default" size="sm" className="gap-2" onClick={handleExport} disabled={isExporting}>
                {isExporting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
                <span>{isExporting ? "Exporting..." : "Export"}</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom">
              <p>Download as PNG</p>
            </TooltipContent>
          </Tooltip>
        </div>
      </header>
    </TooltipProvider>
  )
}
