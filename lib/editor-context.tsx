"use client"

import type React from "react"
import { createContext, useContext, useReducer, useCallback, type ReactNode } from "react"
import type { CanvasElement, Template, HistoryState, Page, Note } from "./types"

interface EditorState {
  template: Template | null
  elements: CanvasElement[]
  pages: Page[]
  currentPageIndex: number
  selectedId: string | null
  selectedIds: string[]
  editingId: string | null
  zoom: number
  history: HistoryState[]
  historyIndex: number
  showGrid: boolean
  clipboard: CanvasElement[]
  canvasBackground: {
    color: string
    image?: string
    gradient?: string
  }
  snapToGrid: boolean
  gridSize: number
  notes: Note[]
}

type EditorAction =
  | { type: "SET_TEMPLATE"; payload: Template }
  | { type: "SELECT_ELEMENT"; payload: string | null }
  | { type: "SELECT_MULTIPLE"; payload: string[] }
  | { type: "ADD_TO_SELECTION"; payload: string }
  | { type: "START_EDITING"; payload: string }
  | { type: "STOP_EDITING" }
  | { type: "UPDATE_ELEMENT"; payload: { id: string; updates: Partial<CanvasElement> } }
  | { type: "DELETE_ELEMENT"; payload: string }
  | { type: "DELETE_SELECTED" }
  | { type: "DUPLICATE_ELEMENT"; payload: string }
  | { type: "MOVE_ELEMENT"; payload: { id: string; x: number; y: number } }
  | { type: "RESIZE_ELEMENT"; payload: { id: string; width: number; height: number; x?: number; y?: number } }
  | { type: "REORDER_ELEMENTS"; payload: CanvasElement[] }
  | { type: "SET_ZOOM"; payload: number }
  | { type: "TOGGLE_GRID" }
  | { type: "UNDO" }
  | { type: "REDO" }
  | { type: "COPY_ELEMENT"; payload: string }
  | { type: "COPY_SELECTED" }
  | { type: "PASTE_ELEMENT" }
  | { type: "TOGGLE_VISIBILITY"; payload: string }
  | { type: "TOGGLE_LOCK"; payload: string }
  | { type: "ADD_ELEMENT"; payload: CanvasElement }
  | { type: "BRING_FORWARD"; payload: string }
  | { type: "SEND_BACKWARD"; payload: string }
  | { type: "BRING_TO_FRONT"; payload: string }
  | { type: "SEND_TO_BACK"; payload: string }
  | { type: "SET_CANVAS_BACKGROUND"; payload: { color?: string; image?: string; gradient?: string } }
  | { type: "TOGGLE_SNAP_TO_GRID" }
  | { type: "SET_GRID_SIZE"; payload: number }
  | { type: "ALIGN_ELEMENTS"; payload: "left" | "center" | "right" | "top" | "middle" | "bottom" }
  | { type: "DISTRIBUTE_ELEMENTS"; payload: "horizontal" | "vertical" }
  | { type: "GROUP_ELEMENTS" }
  | { type: "UNGROUP_ELEMENTS"; payload: string }
  | { type: "FLIP_ELEMENT"; payload: { id: string; direction: "horizontal" | "vertical" } }
  | { type: "ADD_PAGE" }
  | { type: "DELETE_PAGE"; payload: number }
  | { type: "DUPLICATE_PAGE"; payload: number }
  | { type: "GO_TO_PAGE"; payload: number }
  | { type: "UPDATE_PAGE_NAME"; payload: { index: number; name: string } }
  | { type: "ADD_NOTE"; payload: { content: string } }
  | { type: "UPDATE_NOTE"; payload: { id: string; content: string } }
  | { type: "DELETE_NOTE"; payload: string }

const initialState: EditorState = {
  template: null,
  elements: [],
  pages: [],
  currentPageIndex: 0,
  selectedId: null,
  selectedIds: [],
  editingId: null,
  zoom: 0.5,
  history: [],
  historyIndex: -1,
  showGrid: false,
  clipboard: [],
  canvasBackground: {
    color: "#ffffff",
  },
  snapToGrid: false,
  gridSize: 20,
  notes: [],
}

function editorReducer(state: EditorState, action: EditorAction): EditorState {
  switch (action.type) {
    case "SET_TEMPLATE": {
      const template = action.payload
      const initialPage: Page = {
        id: `page-${Date.now()}`,
        name: "Page 1",
        elements: template.elements || [],
        backgroundColor: template.backgroundColor,
        backgroundImage: template.backgroundImage,
        backgroundGradient: template.backgroundGradient,
      }
      const pages = template.pages || [initialPage]
      return {
        ...state,
        template,
        elements: pages[0]?.elements || [],
        pages,
        currentPageIndex: 0,
        selectedId: null,
        selectedIds: [],
        editingId: null,
        history: [{ elements: pages[0]?.elements || [], selectedId: null, selectedIds: [] }],
        historyIndex: 0,
        canvasBackground: {
          color: pages[0]?.backgroundColor || template.backgroundColor || "#ffffff",
          image: pages[0]?.backgroundImage || template.backgroundImage,
          gradient: pages[0]?.backgroundGradient || template.backgroundGradient,
        },
      }
    }

    case "ADD_PAGE": {
      const newPage: Page = {
        id: `page-${Date.now()}`,
        name: `Page ${state.pages.length + 1}`,
        elements: [],
        backgroundColor: "#ffffff",
      }
      const newPages = [...state.pages, newPage]
      return {
        ...state,
        pages: newPages,
        currentPageIndex: newPages.length - 1,
        elements: [],
        selectedId: null,
        selectedIds: [],
        canvasBackground: { color: "#ffffff" },
      }
    }

    case "DELETE_PAGE": {
      if (state.pages.length <= 1) return state
      const newPages = state.pages.filter((_, i) => i !== action.payload)
      const newIndex = Math.min(state.currentPageIndex, newPages.length - 1)
      return {
        ...state,
        pages: newPages,
        currentPageIndex: newIndex,
        elements: newPages[newIndex]?.elements || [],
        selectedId: null,
        selectedIds: [],
        canvasBackground: {
          color: newPages[newIndex]?.backgroundColor || "#ffffff",
          image: newPages[newIndex]?.backgroundImage,
          gradient: newPages[newIndex]?.backgroundGradient,
        },
      }
    }

    case "DUPLICATE_PAGE": {
      const pageToDuplicate = state.pages[action.payload]
      if (!pageToDuplicate) return state
      const newPage: Page = {
        ...pageToDuplicate,
        id: `page-${Date.now()}`,
        name: `${pageToDuplicate.name} (copy)`,
        elements: pageToDuplicate.elements.map((el) => ({
          ...el,
          id: `${el.id}-copy-${Date.now()}`,
        })),
      }
      const newPages = [...state.pages]
      newPages.splice(action.payload + 1, 0, newPage)
      return {
        ...state,
        pages: newPages,
        currentPageIndex: action.payload + 1,
        elements: newPage.elements,
        selectedId: null,
        selectedIds: [],
      }
    }

    case "GO_TO_PAGE": {
      if (action.payload < 0 || action.payload >= state.pages.length) return state
      // Save current page elements first
      const updatedPages = state.pages.map((page, i) =>
        i === state.currentPageIndex
          ? { ...page, elements: state.elements, backgroundColor: state.canvasBackground.color }
          : page,
      )
      const targetPage = updatedPages[action.payload]
      return {
        ...state,
        pages: updatedPages,
        currentPageIndex: action.payload,
        elements: targetPage?.elements || [],
        selectedId: null,
        selectedIds: [],
        canvasBackground: {
          color: targetPage?.backgroundColor || "#ffffff",
          image: targetPage?.backgroundImage,
          gradient: targetPage?.backgroundGradient,
        },
      }
    }

    case "UPDATE_PAGE_NAME": {
      const newPages = state.pages.map((page, i) =>
        i === action.payload.index ? { ...page, name: action.payload.name } : page,
      )
      return { ...state, pages: newPages }
    }

    case "ADD_NOTE": {
      const newNote: Note = {
        id: `note-${Date.now()}`,
        pageId: state.pages[state.currentPageIndex]?.id || "",
        content: action.payload.content,
        createdAt: new Date(),
      }
      return { ...state, notes: [...state.notes, newNote] }
    }

    case "UPDATE_NOTE": {
      return {
        ...state,
        notes: state.notes.map((note) =>
          note.id === action.payload.id ? { ...note, content: action.payload.content } : note,
        ),
      }
    }

    case "DELETE_NOTE": {
      return {
        ...state,
        notes: state.notes.filter((note) => note.id !== action.payload),
      }
    }

    case "SELECT_ELEMENT":
      return {
        ...state,
        selectedId: action.payload,
        selectedIds: action.payload ? [action.payload] : [],
        editingId: action.payload === state.editingId ? state.editingId : null,
      }

    case "SELECT_MULTIPLE":
      return {
        ...state,
        selectedId: action.payload[0] || null,
        selectedIds: action.payload,
        editingId: null,
      }

    case "ADD_TO_SELECTION": {
      const newSelectedIds = state.selectedIds.includes(action.payload)
        ? state.selectedIds.filter((id) => id !== action.payload)
        : [...state.selectedIds, action.payload]
      return {
        ...state,
        selectedId: newSelectedIds[0] || null,
        selectedIds: newSelectedIds,
      }
    }

    case "START_EDITING":
      return { ...state, editingId: action.payload }

    case "STOP_EDITING":
      return { ...state, editingId: null }

    case "UPDATE_ELEMENT": {
      const newElements = state.elements.map((el) =>
        el.id === action.payload.id ? { ...el, ...action.payload.updates } : el,
      )
      const updatedPages = state.pages.map((page, i) =>
        i === state.currentPageIndex ? { ...page, elements: newElements } : page,
      )
      return {
        ...state,
        elements: newElements,
        pages: updatedPages,
        history: [
          ...state.history.slice(0, state.historyIndex + 1),
          { elements: newElements, selectedId: state.selectedId, selectedIds: state.selectedIds },
        ],
        historyIndex: state.historyIndex + 1,
      }
    }

    case "DELETE_ELEMENT": {
      const newElements = state.elements.filter((el) => el.id !== action.payload)
      const updatedPages = state.pages.map((page, i) =>
        i === state.currentPageIndex ? { ...page, elements: newElements } : page,
      )
      return {
        ...state,
        elements: newElements,
        pages: updatedPages,
        selectedId: state.selectedId === action.payload ? null : state.selectedId,
        selectedIds: state.selectedIds.filter((id) => id !== action.payload),
        history: [
          ...state.history.slice(0, state.historyIndex + 1),
          { elements: newElements, selectedId: null, selectedIds: [] },
        ],
        historyIndex: state.historyIndex + 1,
      }
    }

    case "DELETE_SELECTED": {
      const newElements = state.elements.filter((el) => !state.selectedIds.includes(el.id))
      const updatedPages = state.pages.map((page, i) =>
        i === state.currentPageIndex ? { ...page, elements: newElements } : page,
      )
      return {
        ...state,
        elements: newElements,
        pages: updatedPages,
        selectedId: null,
        selectedIds: [],
        history: [
          ...state.history.slice(0, state.historyIndex + 1),
          { elements: newElements, selectedId: null, selectedIds: [] },
        ],
        historyIndex: state.historyIndex + 1,
      }
    }

    case "DUPLICATE_ELEMENT": {
      const element = state.elements.find((el) => el.id === action.payload)
      if (!element) return state
      const newElement = {
        ...element,
        id: `${element.id}-copy-${Date.now()}`,
        x: element.x + 20,
        y: element.y + 20,
        name: `${element.name} (copy)`,
      }
      const newElements = [...state.elements, newElement]
      const updatedPages = state.pages.map((page, i) =>
        i === state.currentPageIndex ? { ...page, elements: newElements } : page,
      )
      return {
        ...state,
        elements: newElements,
        pages: updatedPages,
        selectedId: newElement.id,
        selectedIds: [newElement.id],
        history: [
          ...state.history.slice(0, state.historyIndex + 1),
          { elements: newElements, selectedId: newElement.id, selectedIds: [newElement.id] },
        ],
        historyIndex: state.historyIndex + 1,
      }
    }

    case "MOVE_ELEMENT": {
      const newElements = state.elements.map((el) =>
        el.id === action.payload.id ? { ...el, x: action.payload.x, y: action.payload.y } : el,
      )
      const updatedPages = state.pages.map((page, i) =>
        i === state.currentPageIndex ? { ...page, elements: newElements } : page,
      )
      return { ...state, elements: newElements, pages: updatedPages }
    }

    case "RESIZE_ELEMENT": {
      const newElements = state.elements.map((el) =>
        el.id === action.payload.id
          ? {
              ...el,
              width: action.payload.width,
              height: action.payload.height,
              ...(action.payload.x !== undefined && { x: action.payload.x }),
              ...(action.payload.y !== undefined && { y: action.payload.y }),
            }
          : el,
      )
      const updatedPages = state.pages.map((page, i) =>
        i === state.currentPageIndex ? { ...page, elements: newElements } : page,
      )
      return { ...state, elements: newElements, pages: updatedPages }
    }

    case "REORDER_ELEMENTS": {
      const updatedPages = state.pages.map((page, i) =>
        i === state.currentPageIndex ? { ...page, elements: action.payload } : page,
      )
      return {
        ...state,
        elements: action.payload,
        pages: updatedPages,
        history: [
          ...state.history.slice(0, state.historyIndex + 1),
          { elements: action.payload, selectedId: state.selectedId, selectedIds: state.selectedIds },
        ],
        historyIndex: state.historyIndex + 1,
      }
    }

    case "SET_ZOOM":
      return { ...state, zoom: action.payload }

    case "TOGGLE_GRID":
      return { ...state, showGrid: !state.showGrid }

    case "UNDO": {
      if (state.historyIndex <= 0) return state
      const prevState = state.history[state.historyIndex - 1]
      const updatedPages = state.pages.map((page, i) =>
        i === state.currentPageIndex ? { ...page, elements: prevState.elements } : page,
      )
      return {
        ...state,
        elements: prevState.elements,
        pages: updatedPages,
        selectedId: prevState.selectedId,
        selectedIds: prevState.selectedIds || [],
        historyIndex: state.historyIndex - 1,
      }
    }

    case "REDO": {
      if (state.historyIndex >= state.history.length - 1) return state
      const nextState = state.history[state.historyIndex + 1]
      const updatedPages = state.pages.map((page, i) =>
        i === state.currentPageIndex ? { ...page, elements: nextState.elements } : page,
      )
      return {
        ...state,
        elements: nextState.elements,
        pages: updatedPages,
        selectedId: nextState.selectedId,
        selectedIds: nextState.selectedIds || [],
        historyIndex: state.historyIndex + 1,
      }
    }

    case "COPY_ELEMENT": {
      const element = state.elements.find((el) => el.id === action.payload)
      return { ...state, clipboard: element ? [element] : [] }
    }

    case "COPY_SELECTED": {
      const elements = state.elements.filter((el) => state.selectedIds.includes(el.id))
      return { ...state, clipboard: elements }
    }

    case "PASTE_ELEMENT": {
      if (state.clipboard.length === 0) return state
      const newElements = state.clipboard.map((el) => ({
        ...el,
        id: `${el.id}-paste-${Date.now()}`,
        x: el.x + 20,
        y: el.y + 20,
        name: `${el.name} (copy)`,
      }))
      const updatedElements = [...state.elements, ...newElements]
      const updatedPages = state.pages.map((page, i) =>
        i === state.currentPageIndex ? { ...page, elements: updatedElements } : page,
      )
      return {
        ...state,
        elements: updatedElements,
        pages: updatedPages,
        selectedIds: newElements.map((el) => el.id),
        selectedId: newElements[0]?.id || null,
        history: [
          ...state.history.slice(0, state.historyIndex + 1),
          {
            elements: updatedElements,
            selectedId: newElements[0]?.id || null,
            selectedIds: newElements.map((el) => el.id),
          },
        ],
        historyIndex: state.historyIndex + 1,
      }
    }

    case "TOGGLE_VISIBILITY": {
      const newElements = state.elements.map((el) => (el.id === action.payload ? { ...el, visible: !el.visible } : el))
      const updatedPages = state.pages.map((page, i) =>
        i === state.currentPageIndex ? { ...page, elements: newElements } : page,
      )
      return { ...state, elements: newElements, pages: updatedPages }
    }

    case "TOGGLE_LOCK": {
      const newElements = state.elements.map((el) => (el.id === action.payload ? { ...el, locked: !el.locked } : el))
      const updatedPages = state.pages.map((page, i) =>
        i === state.currentPageIndex ? { ...page, elements: newElements } : page,
      )
      return { ...state, elements: newElements, pages: updatedPages }
    }

    case "ADD_ELEMENT": {
      const newElements = [...state.elements, action.payload]
      const updatedPages = state.pages.map((page, i) =>
        i === state.currentPageIndex ? { ...page, elements: newElements } : page,
      )
      return {
        ...state,
        elements: newElements,
        pages: updatedPages,
        selectedId: action.payload.id,
        selectedIds: [action.payload.id],
        history: [
          ...state.history.slice(0, state.historyIndex + 1),
          { elements: newElements, selectedId: action.payload.id, selectedIds: [action.payload.id] },
        ],
        historyIndex: state.historyIndex + 1,
      }
    }

    case "BRING_FORWARD": {
      const index = state.elements.findIndex((el) => el.id === action.payload)
      if (index === -1 || index === state.elements.length - 1) return state
      const newElements = [...state.elements]
      ;[newElements[index], newElements[index + 1]] = [newElements[index + 1], newElements[index]]
      const updatedPages = state.pages.map((page, i) =>
        i === state.currentPageIndex ? { ...page, elements: newElements } : page,
      )
      return { ...state, elements: newElements, pages: updatedPages }
    }

    case "SEND_BACKWARD": {
      const index = state.elements.findIndex((el) => el.id === action.payload)
      if (index <= 0) return state
      const newElements = [...state.elements]
      ;[newElements[index], newElements[index - 1]] = [newElements[index - 1], newElements[index]]
      const updatedPages = state.pages.map((page, i) =>
        i === state.currentPageIndex ? { ...page, elements: newElements } : page,
      )
      return { ...state, elements: newElements, pages: updatedPages }
    }

    case "BRING_TO_FRONT": {
      const element = state.elements.find((el) => el.id === action.payload)
      if (!element) return state
      const newElements = [...state.elements.filter((el) => el.id !== action.payload), element]
      const updatedPages = state.pages.map((page, i) =>
        i === state.currentPageIndex ? { ...page, elements: newElements } : page,
      )
      return { ...state, elements: newElements, pages: updatedPages }
    }

    case "SEND_TO_BACK": {
      const element = state.elements.find((el) => el.id === action.payload)
      if (!element) return state
      const newElements = [element, ...state.elements.filter((el) => el.id !== action.payload)]
      const updatedPages = state.pages.map((page, i) =>
        i === state.currentPageIndex ? { ...page, elements: newElements } : page,
      )
      return { ...state, elements: newElements, pages: updatedPages }
    }

    case "SET_CANVAS_BACKGROUND": {
      const newBg = {
        ...state.canvasBackground,
        ...action.payload,
      }
      const updatedPages = state.pages.map((page, i) =>
        i === state.currentPageIndex
          ? {
              ...page,
              backgroundColor: newBg.color,
              backgroundImage: newBg.image,
              backgroundGradient: newBg.gradient,
            }
          : page,
      )
      return { ...state, canvasBackground: newBg, pages: updatedPages }
    }

    case "TOGGLE_SNAP_TO_GRID":
      return { ...state, snapToGrid: !state.snapToGrid }

    case "SET_GRID_SIZE":
      return { ...state, gridSize: action.payload }

    case "ALIGN_ELEMENTS": {
      if (state.selectedIds.length < 2) return state
      const selectedElements = state.elements.filter((el) => state.selectedIds.includes(el.id))
      let newElements = [...state.elements]

      switch (action.payload) {
        case "left": {
          const minX = Math.min(...selectedElements.map((el) => el.x))
          newElements = newElements.map((el) => (state.selectedIds.includes(el.id) ? { ...el, x: minX } : el))
          break
        }
        case "center": {
          const centerX = selectedElements.reduce((sum, el) => sum + el.x + el.width / 2, 0) / selectedElements.length
          newElements = newElements.map((el) =>
            state.selectedIds.includes(el.id) ? { ...el, x: centerX - el.width / 2 } : el,
          )
          break
        }
        case "right": {
          const maxX = Math.max(...selectedElements.map((el) => el.x + el.width))
          newElements = newElements.map((el) =>
            state.selectedIds.includes(el.id) ? { ...el, x: maxX - el.width } : el,
          )
          break
        }
        case "top": {
          const minY = Math.min(...selectedElements.map((el) => el.y))
          newElements = newElements.map((el) => (state.selectedIds.includes(el.id) ? { ...el, y: minY } : el))
          break
        }
        case "middle": {
          const centerY = selectedElements.reduce((sum, el) => sum + el.y + el.height / 2, 0) / selectedElements.length
          newElements = newElements.map((el) =>
            state.selectedIds.includes(el.id) ? { ...el, y: centerY - el.height / 2 } : el,
          )
          break
        }
        case "bottom": {
          const maxY = Math.max(...selectedElements.map((el) => el.y + el.height))
          newElements = newElements.map((el) =>
            state.selectedIds.includes(el.id) ? { ...el, y: maxY - el.height } : el,
          )
          break
        }
      }

      const updatedPages = state.pages.map((page, i) =>
        i === state.currentPageIndex ? { ...page, elements: newElements } : page,
      )
      return { ...state, elements: newElements, pages: updatedPages }
    }

    case "DISTRIBUTE_ELEMENTS": {
      if (state.selectedIds.length < 3) return state
      const selectedElements = state.elements
        .filter((el) => state.selectedIds.includes(el.id))
        .sort((a, b) => (action.payload === "horizontal" ? a.x - b.x : a.y - b.y))

      const totalGap =
        action.payload === "horizontal"
          ? selectedElements[selectedElements.length - 1].x - selectedElements[0].x
          : selectedElements[selectedElements.length - 1].y - selectedElements[0].y

      const gap = totalGap / (selectedElements.length - 1)

      const newElements = state.elements.map((el) => {
        const idx = selectedElements.findIndex((sel) => sel.id === el.id)
        if (idx === -1) return el
        if (action.payload === "horizontal") {
          return { ...el, x: selectedElements[0].x + gap * idx }
        } else {
          return { ...el, y: selectedElements[0].y + gap * idx }
        }
      })

      const updatedPages = state.pages.map((page, i) =>
        i === state.currentPageIndex ? { ...page, elements: newElements } : page,
      )
      return { ...state, elements: newElements, pages: updatedPages }
    }

    case "GROUP_ELEMENTS": {
      if (state.selectedIds.length < 2) return state
      const groupId = `group-${Date.now()}`
      const newElements = state.elements.map((el) => (state.selectedIds.includes(el.id) ? { ...el, groupId } : el))
      const updatedPages = state.pages.map((page, i) =>
        i === state.currentPageIndex ? { ...page, elements: newElements } : page,
      )
      return { ...state, elements: newElements, pages: updatedPages }
    }

    case "UNGROUP_ELEMENTS": {
      const newElements = state.elements.map((el) =>
        el.groupId === action.payload ? { ...el, groupId: undefined } : el,
      )
      const updatedPages = state.pages.map((page, i) =>
        i === state.currentPageIndex ? { ...page, elements: newElements } : page,
      )
      return { ...state, elements: newElements, pages: updatedPages }
    }

    case "FLIP_ELEMENT": {
      const newElements = state.elements.map((el) =>
        el.id === action.payload.id
          ? {
              ...el,
              flipX: action.payload.direction === "horizontal" ? !el.flipX : el.flipX,
              flipY: action.payload.direction === "vertical" ? !el.flipY : el.flipY,
            }
          : el,
      )
      const updatedPages = state.pages.map((page, i) =>
        i === state.currentPageIndex ? { ...page, elements: newElements } : page,
      )
      return { ...state, elements: newElements, pages: updatedPages }
    }

    default:
      return state
  }
}

interface EditorContextType {
  state: EditorState
  dispatch: React.Dispatch<EditorAction>
  setTemplate: (template: Template) => void
  selectElement: (id: string | null) => void
  selectMultiple: (ids: string[]) => void
  addToSelection: (id: string) => void
  startEditing: (id: string) => void
  stopEditing: () => void
  updateElement: (id: string, updates: Partial<CanvasElement>) => void
  deleteElement: (id: string) => void
  deleteSelected: () => void
  duplicateElement: (id: string) => void
  moveElement: (id: string, x: number, y: number) => void
  resizeElement: (id: string, width: number, height: number, x?: number, y?: number) => void
  reorderElements: (elements: CanvasElement[]) => void
  setZoom: (zoom: number) => void
  toggleGrid: () => void
  undo: () => void
  redo: () => void
  copyElement: (id: string) => void
  copySelected: () => void
  pasteElement: () => void
  toggleVisibility: (id: string) => void
  toggleLock: (id: string) => void
  addElement: (element: CanvasElement) => void
  bringForward: (id: string) => void
  sendBackward: (id: string) => void
  bringToFront: (id: string) => void
  sendToBack: (id: string) => void
  setCanvasBackground: (bg: { color?: string; image?: string; gradient?: string }) => void
  toggleSnapToGrid: () => void
  setGridSize: (size: number) => void
  alignElements: (alignment: "left" | "center" | "right" | "top" | "middle" | "bottom") => void
  distributeElements: (direction: "horizontal" | "vertical") => void
  groupElements: () => void
  ungroupElements: (groupId: string) => void
  flipElement: (id: string, direction: "horizontal" | "vertical") => void
  addPage: () => void
  deletePage: (index: number) => void
  duplicatePage: (index: number) => void
  goToPage: (index: number) => void
  updatePageName: (index: number, name: string) => void
  addNote: (content: string) => void
  updateNote: (id: string, content: string) => void
  deleteNote: (id: string) => void
  canUndo: boolean
  canRedo: boolean
}

const EditorContext = createContext<EditorContextType | null>(null)

export function EditorProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(editorReducer, initialState)

  const setTemplate = useCallback((template: Template) => {
    dispatch({ type: "SET_TEMPLATE", payload: template })
  }, [])

  const selectElement = useCallback((id: string | null) => {
    dispatch({ type: "SELECT_ELEMENT", payload: id })
  }, [])

  const selectMultiple = useCallback((ids: string[]) => {
    dispatch({ type: "SELECT_MULTIPLE", payload: ids })
  }, [])

  const addToSelection = useCallback((id: string) => {
    dispatch({ type: "ADD_TO_SELECTION", payload: id })
  }, [])

  const startEditing = useCallback((id: string) => {
    dispatch({ type: "START_EDITING", payload: id })
  }, [])

  const stopEditing = useCallback(() => {
    dispatch({ type: "STOP_EDITING" })
  }, [])

  const updateElement = useCallback((id: string, updates: Partial<CanvasElement>) => {
    dispatch({ type: "UPDATE_ELEMENT", payload: { id, updates } })
  }, [])

  const deleteElement = useCallback((id: string) => {
    dispatch({ type: "DELETE_ELEMENT", payload: id })
  }, [])

  const deleteSelected = useCallback(() => {
    dispatch({ type: "DELETE_SELECTED" })
  }, [])

  const duplicateElement = useCallback((id: string) => {
    dispatch({ type: "DUPLICATE_ELEMENT", payload: id })
  }, [])

  const moveElement = useCallback((id: string, x: number, y: number) => {
    dispatch({ type: "MOVE_ELEMENT", payload: { id, x, y } })
  }, [])

  const resizeElement = useCallback((id: string, width: number, height: number, x?: number, y?: number) => {
    dispatch({ type: "RESIZE_ELEMENT", payload: { id, width, height, x, y } })
  }, [])

  const reorderElements = useCallback((elements: CanvasElement[]) => {
    dispatch({ type: "REORDER_ELEMENTS", payload: elements })
  }, [])

  const setZoom = useCallback((zoom: number) => {
    dispatch({ type: "SET_ZOOM", payload: zoom })
  }, [])

  const toggleGrid = useCallback(() => {
    dispatch({ type: "TOGGLE_GRID" })
  }, [])

  const undo = useCallback(() => {
    dispatch({ type: "UNDO" })
  }, [])

  const redo = useCallback(() => {
    dispatch({ type: "REDO" })
  }, [])

  const copyElement = useCallback((id: string) => {
    dispatch({ type: "COPY_ELEMENT", payload: id })
  }, [])

  const copySelected = useCallback(() => {
    dispatch({ type: "COPY_SELECTED" })
  }, [])

  const pasteElement = useCallback(() => {
    dispatch({ type: "PASTE_ELEMENT" })
  }, [])

  const toggleVisibility = useCallback((id: string) => {
    dispatch({ type: "TOGGLE_VISIBILITY", payload: id })
  }, [])

  const toggleLock = useCallback((id: string) => {
    dispatch({ type: "TOGGLE_LOCK", payload: id })
  }, [])

  const addElement = useCallback((element: CanvasElement) => {
    dispatch({ type: "ADD_ELEMENT", payload: element })
  }, [])

  const bringForward = useCallback((id: string) => {
    dispatch({ type: "BRING_FORWARD", payload: id })
  }, [])

  const sendBackward = useCallback((id: string) => {
    dispatch({ type: "SEND_BACKWARD", payload: id })
  }, [])

  const bringToFront = useCallback((id: string) => {
    dispatch({ type: "BRING_TO_FRONT", payload: id })
  }, [])

  const sendToBack = useCallback((id: string) => {
    dispatch({ type: "SEND_TO_BACK", payload: id })
  }, [])

  const setCanvasBackground = useCallback((bg: { color?: string; image?: string; gradient?: string }) => {
    dispatch({ type: "SET_CANVAS_BACKGROUND", payload: bg })
  }, [])

  const toggleSnapToGrid = useCallback(() => {
    dispatch({ type: "TOGGLE_SNAP_TO_GRID" })
  }, [])

  const setGridSize = useCallback((size: number) => {
    dispatch({ type: "SET_GRID_SIZE", payload: size })
  }, [])

  const alignElements = useCallback((alignment: "left" | "center" | "right" | "top" | "middle" | "bottom") => {
    dispatch({ type: "ALIGN_ELEMENTS", payload: alignment })
  }, [])

  const distributeElements = useCallback((direction: "horizontal" | "vertical") => {
    dispatch({ type: "DISTRIBUTE_ELEMENTS", payload: direction })
  }, [])

  const groupElements = useCallback(() => {
    dispatch({ type: "GROUP_ELEMENTS" })
  }, [])

  const ungroupElements = useCallback((groupId: string) => {
    dispatch({ type: "UNGROUP_ELEMENTS", payload: groupId })
  }, [])

  const flipElement = useCallback((id: string, direction: "horizontal" | "vertical") => {
    dispatch({ type: "FLIP_ELEMENT", payload: { id, direction } })
  }, [])

  const addPage = useCallback(() => {
    dispatch({ type: "ADD_PAGE" })
  }, [])

  const deletePage = useCallback((index: number) => {
    dispatch({ type: "DELETE_PAGE", payload: index })
  }, [])

  const duplicatePage = useCallback((index: number) => {
    dispatch({ type: "DUPLICATE_PAGE", payload: index })
  }, [])

  const goToPage = useCallback((index: number) => {
    dispatch({ type: "GO_TO_PAGE", payload: index })
  }, [])

  const updatePageName = useCallback((index: number, name: string) => {
    dispatch({ type: "UPDATE_PAGE_NAME", payload: { index, name } })
  }, [])

  const addNote = useCallback((content: string) => {
    dispatch({ type: "ADD_NOTE", payload: { content } })
  }, [])

  const updateNote = useCallback((id: string, content: string) => {
    dispatch({ type: "UPDATE_NOTE", payload: { id, content } })
  }, [])

  const deleteNote = useCallback((id: string) => {
    dispatch({ type: "DELETE_NOTE", payload: id })
  }, [])

  const canUndo = state.historyIndex > 0
  const canRedo = state.historyIndex < state.history.length - 1

  return (
    <EditorContext.Provider
      value={{
        state,
        dispatch,
        setTemplate,
        selectElement,
        selectMultiple,
        addToSelection,
        startEditing,
        stopEditing,
        updateElement,
        deleteElement,
        deleteSelected,
        duplicateElement,
        moveElement,
        resizeElement,
        reorderElements,
        setZoom,
        toggleGrid,
        undo,
        redo,
        copyElement,
        copySelected,
        pasteElement,
        toggleVisibility,
        toggleLock,
        addElement,
        bringForward,
        sendBackward,
        bringToFront,
        sendToBack,
        setCanvasBackground,
        toggleSnapToGrid,
        setGridSize,
        alignElements,
        distributeElements,
        groupElements,
        ungroupElements,
        flipElement,
        addPage,
        deletePage,
        duplicatePage,
        goToPage,
        updatePageName,
        addNote,
        updateNote,
        deleteNote,
        canUndo,
        canRedo,
      }}
    >
      {children}
    </EditorContext.Provider>
  )
}

export function useEditor() {
  const context = useContext(EditorContext)
  if (!context) {
    throw new Error("useEditor must be used within an EditorProvider")
  }
  return context
}
