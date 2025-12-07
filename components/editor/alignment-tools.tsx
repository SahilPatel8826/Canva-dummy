"use client"

import { useEditor } from "@/lib/editor-context"
import { Button } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Separator } from "@/components/ui/separator"
import {
  AlignHorizontalJustifyCenter,
  AlignHorizontalJustifyStart,
  AlignHorizontalJustifyEnd,
  AlignVerticalJustifyCenter,
  AlignVerticalJustifyStart,
  AlignVerticalJustifyEnd,
  AlignHorizontalSpaceBetween,
  AlignVerticalSpaceBetween,
  AlignCenter,
} from "lucide-react"

export function AlignmentTools() {
  const { state, alignElements, distributeElements } = useEditor()

  const hasMultipleSelected = state.selectedIds.length >= 2
  const hasThreeOrMore = state.selectedIds.length >= 3

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm" disabled={!hasMultipleSelected} className="gap-2 bg-transparent">
          <AlignCenter className="h-4 w-4" />
          Align
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-3" align="start">
        <div className="space-y-3">
          <div className="text-xs font-medium text-muted-foreground">Align</div>
          <div className="flex gap-1">
            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8 bg-transparent"
              onClick={() => alignElements("left")}
            >
              <AlignHorizontalJustifyStart className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8 bg-transparent"
              onClick={() => alignElements("center")}
            >
              <AlignHorizontalJustifyCenter className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8 bg-transparent"
              onClick={() => alignElements("right")}
            >
              <AlignHorizontalJustifyEnd className="h-4 w-4" />
            </Button>
            <Separator orientation="vertical" className="h-8 mx-1" />
            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8 bg-transparent"
              onClick={() => alignElements("top")}
            >
              <AlignVerticalJustifyStart className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8 bg-transparent"
              onClick={() => alignElements("middle")}
            >
              <AlignVerticalJustifyCenter className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8 bg-transparent"
              onClick={() => alignElements("bottom")}
            >
              <AlignVerticalJustifyEnd className="h-4 w-4" />
            </Button>
          </div>

          {hasThreeOrMore && (
            <>
              <div className="text-xs font-medium text-muted-foreground">Distribute</div>
              <div className="flex gap-1">
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-1.5 bg-transparent"
                  onClick={() => distributeElements("horizontal")}
                >
                  <AlignHorizontalSpaceBetween className="h-4 w-4" />
                  Horizontal
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-1.5 bg-transparent"
                  onClick={() => distributeElements("vertical")}
                >
                  <AlignVerticalSpaceBetween className="h-4 w-4" />
                  Vertical
                </Button>
              </div>
            </>
          )}
        </div>
      </PopoverContent>
    </Popover>
  )
}
