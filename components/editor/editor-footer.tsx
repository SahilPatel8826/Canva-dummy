"use client"

import { useEditor } from "@/lib/editor-context"
import { Button } from "@/components/ui/button"
import { Slider } from "@/components/ui/slider"
import { StickyNote, ChevronLeft, ChevronRight, Grid3X3, Settings, ZoomIn, ZoomOut } from "lucide-react"
import { useState } from "react"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Textarea } from "@/components/ui/textarea"

export function EditorFooter() {
  const { state, setZoom, goToPage, addNote, notes } = useEditor()
  const [showNotes, setShowNotes] = useState(false)
  const [noteContent, setNoteContent] = useState("")

  const currentPageNotes = state.notes.filter((note) => note.pageId === state.pages[state.currentPageIndex]?.id)

  const handleAddNote = () => {
    if (noteContent.trim()) {
      addNote(noteContent.trim())
      setNoteContent("")
    }
  }

  const zoomPercentage = Math.round(state.zoom * 100)

  return (
    <div className="h-12 border-t border-border bg-card flex items-center justify-between px-4">
      {/* Left section - Notes */}
      <div className="flex items-center gap-2">
        <Popover open={showNotes} onOpenChange={setShowNotes}>
          <PopoverTrigger asChild>
            <Button variant="ghost" size="sm" className="gap-2 h-8">
              <StickyNote className="h-4 w-4" />
              <span className="text-sm">Notes</span>
              {currentPageNotes.length > 0 && (
                <span className="ml-1 h-5 w-5 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center">
                  {currentPageNotes.length}
                </span>
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent align="start" className="w-80">
            <div className="space-y-3">
              <h4 className="font-medium text-sm">Page Notes</h4>
              <div className="space-y-2 max-h-40 overflow-y-auto">
                {currentPageNotes.length === 0 ? (
                  <p className="text-xs text-muted-foreground">No notes for this page</p>
                ) : (
                  currentPageNotes.map((note) => (
                    <div key={note.id} className="p-2 bg-secondary rounded-md text-xs">
                      {note.content}
                    </div>
                  ))
                )}
              </div>
              <div className="flex gap-2">
                <Textarea
                  placeholder="Add a note..."
                  value={noteContent}
                  onChange={(e) => setNoteContent(e.target.value)}
                  className="min-h-[60px] text-xs"
                />
              </div>
              <Button size="sm" onClick={handleAddNote} disabled={!noteContent.trim()} className="w-full">
                Add Note
              </Button>
            </div>
          </PopoverContent>
        </Popover>
      </div>

      {/* Center section - Page navigation */}
      <div className="flex items-center gap-3">
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7"
          disabled={state.currentPageIndex === 0}
          onClick={() => goToPage(state.currentPageIndex - 1)}
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>

        <span className="text-sm font-medium min-w-[80px] text-center">
          Page {state.currentPageIndex + 1} / {state.pages.length}
        </span>

        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7"
          disabled={state.currentPageIndex === state.pages.length - 1}
          onClick={() => goToPage(state.currentPageIndex + 1)}
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>

      {/* Right section - Zoom controls */}
      <div className="flex items-center gap-3">
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7"
          onClick={() => setZoom(Math.max(0.1, state.zoom - 0.1))}
        >
          <ZoomOut className="h-4 w-4" />
        </Button>

        <div className="flex items-center gap-2 w-32">
          <Slider
            value={[state.zoom]}
            min={0.1}
            max={2}
            step={0.05}
            onValueChange={([value]) => setZoom(value)}
            className="w-full"
          />
        </div>

        <span className="text-sm font-medium w-12 text-right">{zoomPercentage}%</span>

        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setZoom(Math.min(2, state.zoom + 0.1))}>
          <ZoomIn className="h-4 w-4" />
        </Button>

        <div className="h-6 w-px bg-border mx-1" />

        <Button variant="ghost" size="icon" className="h-7 w-7">
          <Grid3X3 className="h-4 w-4" />
        </Button>

        <Button variant="ghost" size="icon" className="h-7 w-7">
          <Settings className="h-4 w-4" />
        </Button>
      </div>
    </div>
  )
}
