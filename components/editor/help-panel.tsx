"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { HelpCircle, X, MousePointer, Move, Type, ImageIcon, Keyboard, RotateCcw } from "lucide-react"

const shortcuts = [
  { keys: ["Click"], action: "Select element" },
  { keys: ["Double-click"], action: "Edit text inline" },
  { keys: ["Drag"], action: "Move element" },
  { keys: ["Esc"], action: "Deselect / Cancel" },
  { keys: ["Ctrl", "Z"], action: "Undo" },
  { keys: ["Ctrl", "Y"], action: "Redo" },
  { keys: ["Ctrl", "C"], action: "Copy element" },
  { keys: ["Ctrl", "V"], action: "Paste element" },
]

const tips = [
  {
    icon: <MousePointer className="h-4 w-4" />,
    title: "Select Elements",
    description: "Click any element on the canvas or in the Quick Edit panel to select it.",
  },
  {
    icon: <Type className="h-4 w-4" />,
    title: "Edit Text",
    description: "Double-click text to edit it directly on the canvas. Or use the Quick Edit panel.",
  },
  {
    icon: <ImageIcon className="h-4 w-4" />,
    title: "Replace Images",
    description: "Select an image and click 'Replace' or use the Properties panel to upload a new image.",
  },
  {
    icon: <Move className="h-4 w-4" />,
    title: "Move & Resize",
    description: "Drag selected elements to move them. Use corner handles to resize.",
  },
  {
    icon: <RotateCcw className="h-4 w-4" />,
    title: "Undo Mistakes",
    description: "Made a mistake? Click Undo in the header or press Ctrl+Z.",
  },
]

export function HelpPanel() {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <>
      {/* Help Button */}
      <Button
        variant="outline"
        size="icon"
        className="fixed bottom-4 right-4 z-50 h-12 w-12 rounded-full shadow-lg bg-background"
        onClick={() => setIsOpen(true)}
      >
        <HelpCircle className="h-5 w-5" />
      </Button>

      {/* Help Modal */}
      {isOpen && (
        <>
          <div className="fixed inset-0 z-[60] bg-black/50 backdrop-blur-sm" onClick={() => setIsOpen(false)} />
          <div className="fixed right-4 bottom-20 z-[61] w-96 max-h-[80vh] overflow-hidden rounded-2xl bg-card border border-border shadow-2xl">
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-border">
              <div className="flex items-center gap-2">
                <HelpCircle className="h-5 w-5 text-primary" />
                <h2 className="font-semibold">Help & Shortcuts</h2>
              </div>
              <Button variant="ghost" size="icon" onClick={() => setIsOpen(false)} className="h-8 w-8">
                <X className="h-4 w-4" />
              </Button>
            </div>

            {/* Content */}
            <div className="overflow-y-auto max-h-[calc(80vh-60px)]">
              {/* Tips Section */}
              <div className="p-4 border-b border-border">
                <h3 className="text-sm font-medium text-muted-foreground mb-3">Quick Tips</h3>
                <div className="space-y-3">
                  {tips.map((tip, index) => (
                    <div key={index} className="flex gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-secondary text-muted-foreground flex-shrink-0">
                        {tip.icon}
                      </div>
                      <div>
                        <p className="text-sm font-medium">{tip.title}</p>
                        <p className="text-xs text-muted-foreground">{tip.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Keyboard Shortcuts */}
              <div className="p-4">
                <div className="flex items-center gap-2 mb-3">
                  <Keyboard className="h-4 w-4 text-muted-foreground" />
                  <h3 className="text-sm font-medium text-muted-foreground">Keyboard Shortcuts</h3>
                </div>
                <div className="space-y-2">
                  {shortcuts.map((shortcut, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <span className="text-sm">{shortcut.action}</span>
                      <div className="flex items-center gap-1">
                        {shortcut.keys.map((key, keyIndex) => (
                          <span key={keyIndex}>
                            <kbd className="px-2 py-1 text-xs font-medium bg-secondary rounded">{key}</kbd>
                            {keyIndex < shortcut.keys.length - 1 && (
                              <span className="mx-1 text-muted-foreground">+</span>
                            )}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </>
  )
}
