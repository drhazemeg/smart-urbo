import  {
  type BlockRegistry,
  type ComponentLayer,
  type ComponentRegistry,
  type FunctionDefinition,
  type FunctionRegistry,
  type RegistryEntry,
} from "@smarts/ui/components/ui/ui-builder/types";
import  { type ComponentType as ReactComponentType } from "react";
import { create, type StateCreator } from "zustand";

/**
 * Clipboard state for copy/cut/paste operations
 */
export type ClipboardState = {
  isCut: boolean;
  layer: ComponentLayer | null;
  sourceLayerId: string | null;
};

/**
 * Context menu state for right-click menus
 */
export type ContextMenuState = {
  layerId: string | null;
  open: boolean;
  x: number;
  y: number;
};

export type EditorStore = {
  allowPagesCreation: boolean;
  allowPagesDeletion: boolean;
  allowVariableEditing: boolean;
  blocks: BlockRegistry | undefined;
  clearClipboard: () => void;

  // Clipboard state for copy/cut/paste
  clipboard: ClipboardState;
  closeContextMenu: () => void;

  // Context menu state for right-click menus
  contextMenu: ContextMenuState;
  functionRegistry: FunctionRegistry | undefined;
  getComponentDefinition: (
    type: string,
  ) => RegistryEntry<ReactComponentType<Record<string, unknown>>> | undefined;
  getFunctionDefinition: (id: string) => FunctionDefinition | undefined;
  incrementRevision: () => void;

  initialize: (
    registry: ComponentRegistry,
    persistLayerStoreConfig: boolean,
    allowPagesCreation: boolean,
    allowPagesDeletion: boolean,
    allowVariableEditing: boolean,
    blocks?: BlockRegistry,
    functionRegistry?: FunctionRegistry,
  ) => void;
  openContextMenu: (x: number, y: number, layerId: string) => void;

  persistLayerStoreConfig: boolean;
  previewMode: "mobile" | "tablet" | "desktop" | "responsive";

  registry: ComponentRegistry;

  // Revision counter to track state changes for form revalidation
  revisionCounter: number;
  setAllowPagesCreation: (allow: boolean) => void;
  setAllowPagesDeletion: (allow: boolean) => void;
  setAllowVariableEditing: (allow: boolean) => void;
  setClipboard: (clipboard: ClipboardState) => void;
  setPersistLayerStoreConfig: (shouldPersist: boolean) => void;
  setPreviewMode: (mode: "mobile" | "tablet" | "desktop" | "responsive") => void;
  setShowLeftPanel: (show: boolean) => void;
  setShowRightPanel: (show: boolean) => void;

  // Panel visibility state
  showLeftPanel: boolean;
  showRightPanel: boolean;
};

const store: StateCreator<EditorStore, [], []> = (set, get) => {
  return {
    previewMode: "responsive",
    setPreviewMode: (mode) => set({ previewMode: mode }),

    registry: {},
    blocks: undefined,
    functionRegistry: undefined,

    initialize: (
      registry,
      persistLayerStoreConfig,
      allowPagesCreation,
      allowPagesDeletion,
      allowVariableEditing,
      blocks,
      functionRegistry,
    ) => {
      set((state) => {return {
        ...state,
        registry,
        persistLayerStoreConfig,
        allowPagesCreation,
        allowPagesDeletion,
        allowVariableEditing,
        blocks,
        functionRegistry,
      }});
    },
    getComponentDefinition: (type: string) => {
      const { registry } = get();
      if (!registry) {
        console.warn("Registry accessed via editor store before initialization.");
        return undefined;
      }
      return registry[type];
    },
    getFunctionDefinition: (id: string) => {
      const { functionRegistry } = get();
      if (!functionRegistry) {
        return undefined;
      }
      return functionRegistry[id];
    },

    persistLayerStoreConfig: true,
    setPersistLayerStoreConfig: (shouldPersist) => set({ persistLayerStoreConfig: shouldPersist }),

    revisionCounter: 0,
    incrementRevision: () => set((state) => {return { revisionCounter: state.revisionCounter + 1 }}),

    allowPagesCreation: true,
    setAllowPagesCreation: (allow) => set({ allowPagesCreation: allow }),
    allowPagesDeletion: true,
    setAllowPagesDeletion: (allow) => set({ allowPagesDeletion: allow }),
    allowVariableEditing: true,
    setAllowVariableEditing: (allow) => set({ allowVariableEditing: allow }),

    // Panel visibility state
    showLeftPanel: true,
    setShowLeftPanel: (show) => set({ showLeftPanel: show }),
    showRightPanel: true,
    setShowRightPanel: (show) => set({ showRightPanel: show }),

    // Clipboard state for copy/cut/paste
    clipboard: {
      layer: null,
      isCut: false,
      sourceLayerId: null,
    },
    setClipboard: (clipboard) => set({ clipboard }),
    clearClipboard: () =>
      set({
        clipboard: {
          layer: null,
          isCut: false,
          sourceLayerId: null,
        },
      }),

    // Context menu state for right-click menus
    contextMenu: {
      open: false,
      x: 0,
      y: 0,
      layerId: null,
    },
    openContextMenu: (x, y, layerId) =>
      set({
        contextMenu: {
          open: true,
          x,
          y,
          layerId,
        },
      }),
    closeContextMenu: () =>
      set({
        contextMenu: {
          open: false,
          x: 0,
          y: 0,
          layerId: null,
        },
      }),
  };
};

export const useEditorStore = create<EditorStore>()(store);
