"use client"

import { useEffect } from "react"
import { useEditor } from "@/lib/editor-context"

export function KeyboardShortcuts() {
  const {
    state,
    undo,
    redo,
    copySelected,
    pasteElement,
    deleteSelected,
    selectElement,
    duplicateElement,
    groupElements,
  } = useEditor()

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger shortcuts when typing in an input
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        (e.target as HTMLElement)?.contentEditable === "true"
      ) {
        // Only allow Escape to deselect
        if (e.key === "Escape") {
          selectElement(null)
        }
        return
      }

      const isMac = navigator.platform.toUpperCase().indexOf("MAC") >= 0
      const modifier = isMac ? e.metaKey : e.ctrlKey

      // Undo: Ctrl/Cmd + Z
      if (modifier && e.key === "z" && !e.shiftKey) {
        e.preventDefault()
        undo()
      }

      // Redo: Ctrl/Cmd + Shift + Z or Ctrl/Cmd + Y
      if ((modifier && e.key === "z" && e.shiftKey) || (modifier && e.key === "y")) {
        e.preventDefault()
        redo()
      }

      // Copy: Ctrl/Cmd + C
      if (modifier && e.key === "c") {
        e.preventDefault()
        copySelected()
      }

      // Paste: Ctrl/Cmd + V
      if (modifier && e.key === "v") {
        e.preventDefault()
        pasteElement()
      }

      // Delete: Delete or Backspace
      if ((e.key === "Delete" || e.key === "Backspace") && state.selectedId && !state.editingId) {
        e.preventDefault()
        deleteSelected()
      }

      // Duplicate: Ctrl/Cmd + D
      if (modifier && e.key === "d" && state.selectedId) {
        e.preventDefault()
        duplicateElement(state.selectedId)
      }

      // Group: Ctrl/Cmd + G
      if (modifier && e.key === "g" && state.selectedIds.length > 1) {
        e.preventDefault()
        groupElements()
      }

      // Escape: Deselect
      if (e.key === "Escape") {
        selectElement(null)
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [
    state.selectedId,
    state.selectedIds,
    state.editingId,
    undo,
    redo,
    copySelected,
    pasteElement,
    deleteSelected,
    selectElement,
    duplicateElement,
    groupElements,
  ])

  return null
}
