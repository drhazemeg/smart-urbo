import { buttonVariants } from "@smarts/ui/components/button";
import { AddComponentsPopover } from "@smarts/ui/components/ui/ui-builder/internal/components/add-component-popover";
import { DevProfiler } from "@smarts/ui/components/ui/ui-builder/internal/components/dev-profiler";
import { DividerControl } from "@smarts/ui/components/ui/ui-builder/internal/components/divider-control";
import {
  TreeRowNode,
  TreeRowPlaceholder,
} from "@smarts/ui/components/ui/ui-builder/internal/components/tree-row-node";
import  { type ComponentLayer } from "@smarts/ui/components/ui/ui-builder/types";
import { useLayerStore } from "@smarts/ui/lib/ui-builder/store/layer-store";
import {
  findAllParentLayersRecursive,
  hasLayerChildren,
} from "@smarts/ui/lib/ui-builder/store/layer-utils";
import { isVariableReference } from "@smarts/ui/lib/ui-builder/utils/variable-resolver";
import { cn } from "@smarts/ui/lib/utils";
import isDeepEqual from "fast-deep-equal";
import { type Id, useHeTree } from "he-tree-react";
import { Plus } from "lucide-react";
import React, { useCallback, useLayoutEffect, useMemo, useRef, useState } from "react";

type LayersPanelProps = {
  className?: string;
};

const LayersPanel: React.FC<LayersPanelProps> = ({ className }) => {
  const { selectedPageId, selectedLayerId, findLayerById, updateLayer, selectLayer } =
    useLayerStore();

  const pageLayer = findLayerById(selectedPageId);

  const layers = useMemo(() => [pageLayer as ComponentLayer], [pageLayer]);

  if (!pageLayer) {
    return null;
  }

  return (
    <LayersTree
      className={className}
      layers={layers}
      selectedLayerId={selectedLayerId}
      selectedPageId={selectedPageId}
      selectLayer={selectLayer}
      updateLayer={updateLayer}
    />
  );
};

type LayersTreeProps = {
  className?: string;
  layers: ComponentLayer[];
  selectedLayerId: string | null;
  selectedPageId: string;
  selectLayer: (layerId: string) => void;
  updateLayer: (
    layerId: string,
    newProps: Record<string, unknown>,
    layerRest?: Partial<Omit<ComponentLayer, "props">>,
  ) => void;
};

export const LayersTree: React.FC<LayersTreeProps> = React.memo(
  ({ className, layers, selectedPageId, selectedLayerId, updateLayer, selectLayer }) => {
    const [openIdsArray, setOpenIdsArray] = useState<Id[]>([]);

    const prevSelectedLayerId = useRef(selectedLayerId);

    const handleNodeToggle = useCallback((id: Id, open: boolean) => {
      setOpenIdsArray((prev) => {
        if (open) {
          return prev.includes(id) ? prev : [...prev, id];
        }
        return prev.filter((existingId) => existingId !== id);
      });
    }, []);

    const handleChange = useCallback(
      (newLayers: unknown) => {
        if (Array.isArray(newLayers) && newLayers.length > 0) {
          const updatedPageLayer = newLayers[0] as ComponentLayer;

          // Validate the layer structure before updating
          if (!updatedPageLayer?.id || updatedPageLayer.id !== selectedPageId) {
            console.error("LayersTree onChange: Invalid layer structure - ID mismatch", {
              updatedPageLayer,
              selectedPageId,
            });
            return;
          }

          const updatedChildren = hasLayerChildren(updatedPageLayer)
            ? updatedPageLayer.children || []
            : [];

          // Only update if children actually changed
          const currentLayer = layers[0];
          const currentChildren =
            currentLayer && hasLayerChildren(currentLayer) ? currentLayer.children || [] : [];

          if (!isDeepEqual(currentChildren, updatedChildren)) {
            updateLayer(selectedPageId, {}, { children: updatedChildren });
          }
        } else {
          console.error("LayersTree onChange: Invalid newLayers structure received", newLayers);
        }
      },
      [updateLayer, selectedPageId, layers],
    );

    const handleDragOpen = useCallback(
      (stat: { node: ComponentLayer; id: Id }) => {
        if (hasLayerChildren(stat.node)) {
          handleNodeToggle(stat.id, true);
        }
      },
      [handleNodeToggle],
    );

    const canNodeDrop = useCallback((layer: { node: ComponentLayer }) => {
      const isDroppable = hasLayerChildren(layer.node);
      return isDroppable;
    }, []);

    const renderNode = useCallback(
      ({ stat, attrs, isPlaceholder }: unknown) => {
        // Use node.id as key to ensure stable identity across tree operations
        const stableKey = isPlaceholder ? `placeholder-${attrs.key}` : stat.node.id;

        if (isPlaceholder) {
          return <TreeRowPlaceholder key={stableKey} nodeAttributes={attrs} />;
        }

        // Find the original layer data (not processed) to preserve text children info
        const findOriginalLayer = (layers: ComponentLayer[], id: string): ComponentLayer | null => {
          for (const layer of layers) {
            if (layer.id === id) return layer;
            if (hasLayerChildren(layer)) {
              const found = findOriginalLayer(layer.children, id);
              if (found) return found;
            }
          }
          return null;
        };

        const originalNode = findOriginalLayer(layers, stat.node.id) ?? stat.node;

        return (
          <TreeRowNode
            draggable={stat.draggable}
            id={stat.id}
            key={stableKey}
            level={stat.level}
            node={originalNode}
            nodeAttributes={attrs}
            onToggle={handleNodeToggle}
            open={stat.open}
            selectedLayerId={selectedLayerId}
            selectLayer={selectLayer}
          />
        );
      },
      [handleNodeToggle, selectedLayerId, selectLayer, layers],
    );

    // Preprocess layers to ensure all nodes appear in tree, even those with string children
    const processedLayers = useMemo(() => {
      const processLayer = (layer: ComponentLayer): ComponentLayer => {
        const processed = { ...layer };

        if (hasLayerChildren(layer)) {
          // Recursively process array children
          processed.children = layer.children.map(processLayer);
        } else if (typeof layer.children === "string") {
          // Convert string children to empty array for tree traversal
          // The actual text content is preserved in the original layer
          processed.children = [];
        } else if (isVariableReference(layer.children)) {
          // Convert variable reference children to empty array for tree traversal
          // The variable binding is preserved in the original layer
          processed.children = [];
        } else if (!layer.children) {
          // Ensure undefined/null children become empty arrays
          processed.children = [];
        }

        return processed;
      };

      return layers.map(processLayer);
    }, [layers]);

    const data = useMemo(
      () => {return {
        data: processedLayers,
        dataType: "tree" as const,
        childrenKey: "children",
        openIds: openIdsArray,
        dragOpen: true,
        onChange: handleChange,
        renderNodeBox: renderNode,
        onDragOpen: handleDragOpen,
        canDrop: canNodeDrop,
      }},
      [processedLayers, openIdsArray, handleChange, renderNode, handleDragOpen, canNodeDrop],
    );

    const { renderTree, scrollToNode } = useHeTree<ComponentLayer>(data);

    useLayoutEffect(() => {
      if (selectedLayerId) {
        const parentLayers = findAllParentLayersRecursive(layers, selectedLayerId);
        const parentIds = parentLayers.map((layer) => layer.id);
        setOpenIdsArray((prevOpenIds) => {
          const newIds = [...prevOpenIds];
          let hasChanges = false;

          for (const id of parentIds) {
            if (!newIds.includes(id)) {
              newIds.push(id);
              hasChanges = true;
            }
          }

          return hasChanges ? newIds : prevOpenIds;
        });
      }
    }, [selectedLayerId, layers]);

    useLayoutEffect(() => {
      if (prevSelectedLayerId.current !== selectedLayerId) {
        prevSelectedLayerId.current = selectedLayerId;
        if (selectedLayerId) {
          scrollToNode(selectedLayerId);
        }
      }
    }, [scrollToNode, selectedLayerId]);

    const buttonClass = useMemo(
      () => cn(buttonVariants({ variant: "default", size: "sm" }), "w-full cursor-pointer"),
      [],
    );

    return (
      <DevProfiler id="LayersPanel" threshold={40}>
        <div
          className={cn(className, "flex size-full flex-col overflow-x-auto ps-4")}
          data-testid="layers-tree"
        >
          {layers.length > 0 ? (
            <>
              <DividerControl
                addPosition={0}
                className="border-s border-dashed border-primary"
                parentLayerId={selectedPageId}
              />
              {renderTree()}
              <div className="relative">
                <div className="absolute inset-s-0 bottom-0 h-4 w-px border-s border-dashed border-primary bg-background" />
              </div>
              <DividerControl
                className="border-s border-dashed border-primary"
                parentLayerId={selectedPageId}
              />
            </>
          ) : (
            <AddComponentsPopover className="mt-4 w-full" parentLayerId={selectedPageId}>
              <div className={buttonClass}>
                <span className="sr-only">Add Component</span>
                <Plus className="h-5 w-5" />
                <span>Add Component</span>
              </div>
            </AddComponentsPopover>
          )}
        </div>
      </DevProfiler>
    );
  },
  (prevProps, nextProps) =>
    isDeepEqual(prevProps.layers, nextProps.layers) &&
    prevProps.selectedPageId === nextProps.selectedPageId &&
    prevProps.selectedLayerId === nextProps.selectedLayerId &&
    prevProps.className === nextProps.className,
);

LayersTree.displayName = "LayersTree";

export default LayersPanel;
