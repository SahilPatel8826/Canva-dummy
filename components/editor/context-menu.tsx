"use client"

import { useEditor } from "@/lib/editor-context"
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
} from "@/components/ui/context-menu"
import {
  Copy,
  Clipboard,
  Trash2,
  Lock,
  Unlock,
  Eye,
  EyeOff,
  ArrowUp,
  ArrowDown,
  ChevronsUp,
  ChevronsDown,
  FlipHorizontal,
  FlipVertical,
  Group,
  Ungroup,
} from "lucide-react"
import type { ReactNode } from "react"

interface ContextMenuWrapperProps {
  children: ReactNode
  elementId: string
}

export function ContextMenuWrapper({ children, elementId }: ContextMenuWrapperProps) {
  const {
    state,
    copyElement,
    pasteElement,
    deleteElement,
    duplicateElement,
    toggleLock,
    toggleVisibility,
    bringForward,
    sendBackward,
    bringToFront,
    sendToBack,
    flipElement,
    groupElements,
    ungroupElements,
  } = useEditor()

  const element = state.elements.find((el) => el.id === elementId)
  if (!element) return <>{children}</>

  return (
    <ContextMenu>
      {children}
      <ContextMenuContent className="w-56">
        <ContextMenuItem onClick={() => copyElement(elementId)}>
          <Copy className="mr-2 h-4 w-4" />
          Copy
          <ContextMenuShortcut>Ctrl+C</ContextMenuShortcut>
        </ContextMenuItem>
        <ContextMenuItem onClick={() => pasteElement()}>
          <Clipboard className="mr-2 h-4 w-4" />
          Paste
          <ContextMenuShortcut>Ctrl+V</ContextMenuShortcut>
        </ContextMenuItem>
        <ContextMenuItem onClick={() => duplicateElement(elementId)}>
          <Copy className="mr-2 h-4 w-4" />
          Duplicate
          <ContextMenuShortcut>Ctrl+D</ContextMenuShortcut>
        </ContextMenuItem>

        <ContextMenuSeparator />

        <ContextMenuSub>
          <ContextMenuSubTrigger>
            <ArrowUp className="mr-2 h-4 w-4" />
            Arrange
          </ContextMenuSubTrigger>
          <ContextMenuSubContent>
            <ContextMenuItem onClick={() => bringToFront(elementId)}>
              <ChevronsUp className="mr-2 h-4 w-4" />
              Bring to Front
            </ContextMenuItem>
            <ContextMenuItem onClick={() => bringForward(elementId)}>
              <ArrowUp className="mr-2 h-4 w-4" />
              Bring Forward
            </ContextMenuItem>
            <ContextMenuItem onClick={() => sendBackward(elementId)}>
              <ArrowDown className="mr-2 h-4 w-4" />
              Send Backward
            </ContextMenuItem>
            <ContextMenuItem onClick={() => sendToBack(elementId)}>
              <ChevronsDown className="mr-2 h-4 w-4" />
              Send to Back
            </ContextMenuItem>
          </ContextMenuSubContent>
        </ContextMenuSub>

        {element.type === "image" && (
          <ContextMenuSub>
            <ContextMenuSubTrigger>
              <FlipHorizontal className="mr-2 h-4 w-4" />
              Flip
            </ContextMenuSubTrigger>
            <ContextMenuSubContent>
              <ContextMenuItem onClick={() => flipElement(elementId, "horizontal")}>
                <FlipHorizontal className="mr-2 h-4 w-4" />
                Flip Horizontal
              </ContextMenuItem>
              <ContextMenuItem onClick={() => flipElement(elementId, "vertical")}>
                <FlipVertical className="mr-2 h-4 w-4" />
                Flip Vertical
              </ContextMenuItem>
            </ContextMenuSubContent>
          </ContextMenuSub>
        )}

        <ContextMenuSeparator />

        {state.selectedIds.length > 1 && (
          <>
            <ContextMenuItem onClick={() => groupElements()}>
              <Group className="mr-2 h-4 w-4" />
              Group
              <ContextMenuShortcut>Ctrl+G</ContextMenuShortcut>
            </ContextMenuItem>
          </>
        )}

        {element.groupId && (
          <ContextMenuItem onClick={() => ungroupElements(element.groupId!)}>
            <Ungroup className="mr-2 h-4 w-4" />
            Ungroup
          </ContextMenuItem>
        )}

        <ContextMenuItem onClick={() => toggleLock(elementId)}>
          {element.locked ? (
            <>
              <Unlock className="mr-2 h-4 w-4" />
              Unlock
            </>
          ) : (
            <>
              <Lock className="mr-2 h-4 w-4" />
              Lock
            </>
          )}
        </ContextMenuItem>

        <ContextMenuItem onClick={() => toggleVisibility(elementId)}>
          {element.visible ? (
            <>
              <EyeOff className="mr-2 h-4 w-4" />
              Hide
            </>
          ) : (
            <>
              <Eye className="mr-2 h-4 w-4" />
              Show
            </>
          )}
        </ContextMenuItem>

        <ContextMenuSeparator />

        <ContextMenuItem onClick={() => deleteElement(elementId)} className="text-destructive focus:text-destructive">
          <Trash2 className="mr-2 h-4 w-4" />
          Delete
          <ContextMenuShortcut>Del</ContextMenuShortcut>
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  )
}
