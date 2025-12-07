"use client"

import { useEffect, useState, useRef } from "react"
import { useRouter, useParams } from "next/navigation"
import { templates } from "@/lib/templates-data"
import { EditorProvider, useEditor } from "@/lib/editor-context"
import { CanvaHeader } from "@/components/editor/canva-header"
import { CanvaSidebar } from "@/components/editor/canva-sidebar"
import { EnhancedCanvas, type CanvasHandle } from "@/components/editor/enhanced-canvas"
import { AdvancedPropertiesPanel } from "@/components/editor/advanced-properties-panel"
import { PageControls } from "@/components/editor/page-controls"
import { EditorFooter } from "@/components/editor/editor-footer"
import { KeyboardShortcuts } from "@/components/editor/keyboard-shortcuts"
import { OnboardingTour } from "@/components/editor/onboarding-tour"
import { Button } from "@/components/ui/button"

function EditorContent({ templateId }: { templateId: string }) {
  const router = useRouter()
  const { setTemplate, state } = useEditor()
  const [showTour, setShowTour] = useState(false)
  const canvasRef = useRef<CanvasHandle>(null)

  useEffect(() => {
    const template = templates.find((t) => t.id === templateId)
    if (template) {
      setTemplate(template)
    } else {
      router.push("/")
    }
  }, [templateId, setTemplate, router])

  const handleExport = async () => {
    if (canvasRef.current) {
      await canvasRef.current.exportCanvas()
    }
  }

  if (!state.template) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <div className="text-center">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto" />
          <p className="mt-4 text-muted-foreground">Loading template...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-screen flex-col bg-background overflow-hidden">
      {/* Keyboard Shortcuts Handler */}
      <KeyboardShortcuts />

      {/* Onboarding Tour for First-time Users */}
      {showTour && <OnboardingTour onComplete={() => setShowTour(false)} />}

      {/* Header - Canva Style */}
      <CanvaHeader onExport={handleExport} />

      {/* Main Editor Area */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left Sidebar - Canva Style with icons and expandable panels */}
        <CanvaSidebar />

        {/* Main Canvas Area */}
        <div className="flex flex-1 flex-col overflow-hidden">
          {/* Page Controls - Page title, duplicate, delete, etc */}
          <PageControls />

          {/* Position Button */}
          <div className="px-4 py-2 bg-background border-b border-border">
            <Button variant="outline" size="sm" className="h-8 bg-transparent">
              Position
            </Button>
          </div>

          {/* Canvas */}
          <EnhancedCanvas ref={canvasRef} />
        </div>

        {/* Right Panel - Properties (only show when element is selected) */}
        {state.selectedId && <AdvancedPropertiesPanel />}
      </div>

      {/* Footer - Notes, Page Navigation, Zoom */}
      <EditorFooter />
    </div>
  )
}

export default function EditorPage() {
  const params = useParams<{ id: string }>()

  return (
    <EditorProvider>
      <EditorContent templateId={params.id} />
    </EditorProvider>
  )
}
