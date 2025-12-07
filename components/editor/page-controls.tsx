"use client"

import { useEditor } from "@/lib/editor-context"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Plus, Lock, Copy, Trash2, ChevronUp, ChevronDown } from "lucide-react"
import { useState } from "react"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"

export function PageControls() {
  const { state, addPage, deletePage, duplicatePage, updatePageName } = useEditor()
  const [editingName, setEditingName] = useState(false)
  const [pageName, setPageName] = useState("")

  const currentPage = state.pages[state.currentPageIndex]

  const handleStartEdit = () => {
    setPageName(currentPage?.name || "")
    setEditingName(true)
  }

  const handleSaveName = () => {
    if (pageName.trim()) {
      updatePageName(state.currentPageIndex, pageName.trim())
    }
    setEditingName(false)
  }

  return (
    <TooltipProvider delayDuration={200}>
      <div className="flex items-center gap-2 px-4 py-2 bg-card border-b border-border">
        <span className="text-sm text-muted-foreground">Page {state.currentPageIndex + 1}</span>
        <span className="text-muted-foreground">-</span>

        {editingName ? (
          <Input
            value={pageName}
            onChange={(e) => setPageName(e.target.value)}
            onBlur={handleSaveName}
            onKeyDown={(e) => e.key === "Enter" && handleSaveName()}
            className="h-7 w-40 text-sm"
            autoFocus
          />
        ) : (
          <button
            onClick={handleStartEdit}
            className="text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            {currentPage?.name || "Add page title"}
          </button>
        )}

        <div className="flex-1" />

        <div className="flex items-center gap-1">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" className="h-7 w-7">
                <ChevronUp className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Move page up</TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" className="h-7 w-7">
                <ChevronDown className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Move page down</TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" className="h-7 w-7">
                <Lock className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Lock page</TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                onClick={() => duplicatePage(state.currentPageIndex)}
              >
                <Copy className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Duplicate page</TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                onClick={() => deletePage(state.currentPageIndex)}
                disabled={state.pages.length <= 1}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Delete page</TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" className="h-7 w-7" onClick={addPage}>
                <Plus className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Add new page</TooltipContent>
          </Tooltip>
        </div>
      </div>
    </TooltipProvider>
  )
}
