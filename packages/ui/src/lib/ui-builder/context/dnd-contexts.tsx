import { createContext, useContext } from "react";

// Main DND context state interface
export type DndContextState = {
  activeLayerId: string | null;
  canDropOnLayer: (layerId: string) => boolean;
  isDragging: boolean;
  /** Component type being dragged from the popover (for new component drags) */
  newComponentType: string | null;
};

// Component drag context for tracking individual component drag states
export type ComponentDragContextState = {
  isDragging: boolean;
  setDragging: (isDragging: boolean) => void;
};

// Context definitions
export const DndContextStateContext = createContext<DndContextState>({
  isDragging: false,
  activeLayerId: null,
  newComponentType: null,
  canDropOnLayer: () => false,
});

export const ComponentDragContext = createContext<ComponentDragContextState>({
  isDragging: false,
  setDragging: () => {},
});

// Custom hooks for using contexts
export const useDndContext = () => useContext(DndContextStateContext);
export const useComponentDragContext = () => useContext(ComponentDragContext);
