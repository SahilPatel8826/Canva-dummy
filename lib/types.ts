export interface CanvasElement {
  id: string
  type: "text" | "image" | "shape" | "frame"
  x: number
  y: number
  width: number
  height: number
  rotation: number
  content?: string
  src?: string
  fontSize?: number
  fontFamily?: string
  fontWeight?: string
  fontStyle?: string
  textDecoration?: string
  textAlign?: "left" | "center" | "right" | "justify"
  lineHeight?: number
  letterSpacing?: number
  color?: string
  backgroundColor?: string
  borderColor?: string
  borderWidth?: number
  borderRadius?: number
  opacity: number
  locked: boolean
  visible: boolean
  name: string
  shapeType?:
    | "rectangle"
    | "circle"
    | "triangle"
    | "line"
    | "star"
    | "hexagon"
    | "pentagon"
    | "octagon"
    | "heart"
    | "arrow"
    | "arrowUp"
    | "speech"
  frameType?: "circle" | "rectangle" | "rounded" | "arch" | "star" | "heart" | "hexagon" | "polaroid"
  clipPath?: string
  filters?: {
    brightness?: number
    contrast?: number
    saturation?: number
    blur?: number
    grayscale?: number
  }
  flipX?: boolean
  flipY?: boolean
  shadow?: {
    enabled: boolean
    color: string
    blur: number
    offsetX: number
    offsetY: number
  }
  groupId?: string
}

export interface Page {
  id: string
  name: string
  elements: CanvasElement[]
  backgroundColor?: string
  backgroundImage?: string
  backgroundGradient?: string
}

export interface Template {
  id: string
  name: string
  category: string
  thumbnail: string
  width: number
  height: number
  elements: CanvasElement[]
  pages?: Page[]
  backgroundColor?: string
  backgroundImage?: string
  backgroundGradient?: string
}

export interface HistoryState {
  elements: CanvasElement[]
  selectedId: string | null
  selectedIds?: string[]
}

export interface Note {
  id: string
  pageId: string
  content: string
  createdAt: Date
}
