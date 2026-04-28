"use client";

import { Button } from "@smarts/ui/components/button";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@smarts/ui/components/resizable";
import { Toaster } from "@smarts/ui/components/sonner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@smarts/ui/components/tabs";
import { TooltipProvider } from "@smarts/ui/components/tooltip";
import { NavBar } from "@smarts/ui/components/ui/ui-builder/internal/components/nav";
import { ConfigPanel } from "@smarts/ui/components/ui/ui-builder/internal/config-panel";
import EditorPanel from "@smarts/ui/components/ui/ui-builder/internal/editor-panel";
import LayersPanel from "@smarts/ui/components/ui/ui-builder/internal/layers-panel";
import PropsPanel from "@smarts/ui/components/ui/ui-builder/internal/props-panel";
import { TailwindThemePanel } from "@smarts/ui/components/ui/ui-builder/internal/tailwind-theme-panel";
import { VariablesPanel } from "@smarts/ui/components/ui/ui-builder/internal/variables-panel";
import  {
  type BlockRegistry,
  type ComponentLayer,
  type ComponentRegistry,
  type FunctionRegistry,
  type LayerChangeHandler,
  type Variable,
  type VariableChangeHandler,
} from "@smarts/ui/components/ui/ui-builder/types";
import { useStore } from "@smarts/ui/hooks/use-store";
import { useEditorStore } from "@smarts/ui/lib/ui-builder/store/editor-store";
import { useLayerStore } from "@smarts/ui/lib/ui-builder/store/layer-store";
import { ThemeProvider } from "next-themes";
import React, { useCallback, useEffect, useMemo, useState } from "react";

/**
 * TabsContentConfig defines the structure for the content of the page config panel tabs.
 */
export type TabsContentConfig = {
  appearance?: { title: string; content: React.ReactNode };
  data?: { title: string; content: React.ReactNode };
  layers: { title: string; content: React.ReactNode };
};

/**
 * PanelConfig defines the configuration for the main panels in the UI Builder.
 * When navBar is provided, navbar customization props on UIBuilder are ignored.
 */
type PanelConfigWithNavBar = {
  editorPanel?: React.ReactNode;
  navBar: React.ReactNode;
  pageConfigPanel?: React.ReactNode;
  pageConfigPanelTabsContent?: TabsContentConfig;
  propsPanel?: React.ReactNode;
};

type PanelConfigWithoutNavBar = {
  editorPanel?: React.ReactNode;
  navBar?: undefined;
  pageConfigPanel?: React.ReactNode;
  pageConfigPanelTabsContent?: TabsContentConfig;
  propsPanel?: React.ReactNode;
};

type PanelConfig = PanelConfigWithNavBar | PanelConfigWithoutNavBar;

/**
 * Base props shared by all UIBuilder configurations.
 */
type UIBuilderBaseProps<TRegistry extends ComponentRegistry = ComponentRegistry> = {
  allowPagesCreation?: boolean;
  allowPagesDeletion?: boolean;
  allowVariableEditing?: boolean;
  /** Optional block registry for the Blocks tab in the add component popover */
  blocks?: BlockRegistry;
  componentRegistry: TRegistry;
  /** Optional function registry for bindable event handlers (onClick, onSubmit, etc.) */
  functionRegistry?: FunctionRegistry;
  initialLayers?: ComponentLayer[];
  initialVariables?: Variable[];
  onChange?: LayerChangeHandler<TRegistry>;
  onVariablesChange?: VariableChangeHandler;
  persistLayerStore?: boolean;
};

/**
 * Props available when using the default NavBar (no custom navBar in panelConfig).
 */
type UIBuilderDefaultNavBarProps<TRegistry extends ComponentRegistry = ComponentRegistry> = {
  /** Content to render on the left side of the NavBar */
  navLeftChildren?: React.ReactNode;
  /** Content to render on the right side of the NavBar */
  navRightChildren?: React.ReactNode;
  panelConfig?: PanelConfigWithoutNavBar;
  /** Whether to show the Export button in the NavBar. Defaults to true. */
  showExport?: boolean;
} & UIBuilderBaseProps<TRegistry>;

/**
 * Props when using a custom NavBar (navBar provided in panelConfig).
 * NavBar customization props are not available.
 */
type UIBuilderCustomNavBarProps<TRegistry extends ComponentRegistry = ComponentRegistry> = {
  navLeftChildren?: never;
  navRightChildren?: never;
  panelConfig: PanelConfigWithNavBar;
  showExport?: never;
} & UIBuilderBaseProps<TRegistry>;

/**
 * UIBuilderProps - Union type that provides proper type safety based on panelConfig.
 */
type UIBuilderProps<TRegistry extends ComponentRegistry = ComponentRegistry> =
  | UIBuilderDefaultNavBarProps<TRegistry>
  | UIBuilderCustomNavBarProps<TRegistry>;

/**
 * UIBuilder component manages the initialization of editor and layer stores, and renders the serializable layout.
 *
 * @param {UIBuilderProps} props - The props for the UIBuilder component.
 * @returns {JSX.Element} The UIBuilder component wrapped in a ThemeProvider.
 */
const UIBuilder = <TRegistry extends ComponentRegistry = ComponentRegistry>({
  initialLayers,
  onChange,
  initialVariables,
  onVariablesChange,
  componentRegistry,
  panelConfig: userPanelConfig,
  persistLayerStore = true,
  allowVariableEditing = true,
  allowPagesCreation = true,
  allowPagesDeletion = true,
  navLeftChildren,
  navRightChildren,
  showExport = true,
  blocks,
  functionRegistry,
}: UIBuilderProps<TRegistry>) => {
  const layerStore = useStore(useLayerStore, (state) => state);
  const editorStore = useStore(useEditorStore, (state) => state);

  const [editorStoreInitialized, setEditorStoreInitialized] = useState(false);
  const [layerStoreInitialized, setLayerStoreInitialized] = useState(false);

  const memoizedDefaultTabsContent = useMemo(() => defaultConfigTabsContent(), []);

  const currentPanelConfig = useMemo(() => {
    const effectiveTabsContent =
      userPanelConfig?.pageConfigPanelTabsContent ?? memoizedDefaultTabsContent;
    const defaultPanels = getDefaultPanelConfigValues(
      effectiveTabsContent,
      navLeftChildren,
      navRightChildren,
      showExport,
    );

    return {
      navBar: userPanelConfig?.navBar ?? defaultPanels.navBar,
      pageConfigPanel: userPanelConfig?.pageConfigPanel ?? defaultPanels.pageConfigPanel,
      editorPanel: userPanelConfig?.editorPanel ?? defaultPanels.editorPanel,
      propsPanel: userPanelConfig?.propsPanel ?? defaultPanels.propsPanel,
    };
  }, [userPanelConfig, memoizedDefaultTabsContent, navLeftChildren, navRightChildren, showExport]);

  // Effect 1: Initialize Editor Store with registry and page form props
  useEffect(() => {
    if (editorStore && componentRegistry && !editorStoreInitialized) {
      editorStore.initialize(
        componentRegistry,
        persistLayerStore,
        allowPagesCreation,
        allowPagesDeletion,
        allowVariableEditing,
        blocks,
        functionRegistry,
      );
      setEditorStoreInitialized(true);
    }
  }, [
    editorStore,
    componentRegistry,
    editorStoreInitialized,
    persistLayerStore,
    allowPagesCreation,
    allowPagesDeletion,
    allowVariableEditing,
    blocks,
    functionRegistry,
  ]);

  // Effect 2: Conditionally initialize Layer Store *after* Editor Store is initialized
  useEffect(() => {
    if (layerStore && editorStore) {
      if (initialLayers && !layerStoreInitialized) {
        layerStore.initialize(initialLayers, undefined, undefined, initialVariables);
        setLayerStoreInitialized(true);
        const { clear } = useLayerStore.temporal.getState();
        clear();
      } else {
        setLayerStoreInitialized(true);
      }
    }
  }, [layerStore, editorStore, initialLayers, initialVariables, layerStoreInitialized]);

  // Effect 3: Handle onChange callback when pages change
  useEffect(() => {
    if (onChange && layerStore?.pages && layerStoreInitialized) {
      onChange(layerStore.pages);
    }
  }, [layerStore?.pages, onChange, layerStoreInitialized]);

  // Effect 4: Handle onVariablesChange callback when variables change
  useEffect(() => {
    if (onVariablesChange && layerStore?.variables && layerStoreInitialized) {
      onVariablesChange(layerStore.variables);
    }
  }, [layerStore?.variables, onVariablesChange, layerStoreInitialized]);

  const isLoading = !(layerStoreInitialized && editorStoreInitialized);
  const layout = isLoading ? <LoadingSkeleton /> : <MainLayout panelConfig={currentPanelConfig} />;

  return (
    <ThemeProvider
      attribute="class"
      data-testid="theme-provider"
      defaultTheme="system"
      disableTransitionOnChange
      enableSystem
    >
      <TooltipProvider>
        {layout}
        <Toaster position="bottom-right" />
      </TooltipProvider>
    </ThemeProvider>
  );
};

function MainLayout({ panelConfig }: { panelConfig: PanelConfig }) {
  const showLeftPanel = useEditorStore((state) => state.showLeftPanel);
  const showRightPanel = useEditorStore((state) => state.showRightPanel);

  const mainPanels = useMemo(() => {
    const panels = [];

    if (showLeftPanel) {
      panels.push({
        title: "Page Config",
        content: panelConfig.pageConfigPanel,
        defaultSize: showRightPanel ? 25 : 33,
      });
    }

    panels.push({
      title: "UI Editor",
      content: panelConfig.editorPanel,
      defaultSize:
        showLeftPanel && showRightPanel ? 50 : showLeftPanel || showRightPanel ? 67 : 100,
    });

    if (showRightPanel) {
      panels.push({
        title: "Props",
        content: panelConfig.propsPanel,
        defaultSize: showLeftPanel ? 25 : 33,
      });
    }

    return panels;
  }, [panelConfig, showLeftPanel, showRightPanel]);

  const [selectedPanel, setSelectedPanel] = useState(() => {
    const editorPanel = mainPanels.find((panel) => panel.title === "UI Editor");
    return editorPanel ?? mainPanels[0];
  });

  // Update selected panel when panels change
  useEffect(() => {
    const editorPanel = mainPanels.find((panel) => panel.title === "UI Editor");
    const currentPanel = mainPanels.find((panel) => panel.title === selectedPanel?.title);

    if (!currentPanel) {
      setSelectedPanel(editorPanel ?? mainPanels[0]);
    }
  }, [mainPanels, selectedPanel?.title]);

  const handlePanelClickById = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      const panelIndex = Number.parseInt(e.currentTarget.dataset.panelIndex ?? "0", 10);
      setSelectedPanel(mainPanels[panelIndex]);
    },
    [mainPanels],
  );

  return (
    <div className="flex h-dvh w-full grow flex-col" data-testid="component-editor">
      {panelConfig.navBar}
      {/* Desktop Layout */}
      <div className="hidden flex-1 overflow-hidden md:flex">
        <ResizablePanelGroup className="flex flex-1 overflow-hidden" orientation="horizontal">
          {mainPanels.map((panel, index) => (
            <React.Fragment key={panel.title}>
              {index > 0 && <ResizableHandle withHandle />}
              <ResizablePanel
                className="min-h-full flex-1"
                defaultSize={panel.defaultSize}
                minSize={15}
              >
                {panel.content}
              </ResizablePanel>
            </React.Fragment>
          ))}
        </ResizablePanelGroup>
      </div>
      {/* Mobile Layout */}
      <div className="flex size-full flex-col overflow-hidden md:hidden">
        {selectedPanel?.content}
        <div className="absolute start-4 end-4 bottom-4 z-50">
          <div className="flex justify-center rounded-full bg-primary p-2 shadow-lg">
            {mainPanels.map((panel, index) => (
              <Button
                className="flex-1"
                data-panel-index={index}
                key={panel.title}
                onClick={handlePanelClickById}
                size="sm"
                variant={selectedPanel?.title === panel.title ? "secondary" : "default"}
              >
                {panel.title}
              </Button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * PageConfigPanel renders a tabbed panel for page configuration, including layers, appearance, and variables tabs.
 *
 * @param {object} props
 * @param {string} props.className - The class name for the panel container.
 * @param {TabsContentConfig} props.tabsContent - The content for the tabs.
 * @returns {JSX.Element} The page config panel with tabs.
 */
export function PageConfigPanel({
  className,
  tabsContent,
}: {
  className: string;
  tabsContent: TabsContentConfig;
}) {
  const { layers, appearance, data } = tabsContent;
  const tabCount = 1 + (appearance ? 1 : 0) + (data ? 1 : 0);

  return (
    <Tabs className={className} data-testid="page-config-panel" defaultValue="layers">
      <TabsList className={`grid grid-cols-${tabCount} mx-4`}>
        <TabsTrigger value="layers">{layers.title}</TabsTrigger>
        {appearance && <TabsTrigger value="appearance">{appearance.title}</TabsTrigger>}
        {data && <TabsTrigger value="variables">{data.title}</TabsTrigger>}
      </TabsList>
      <TabsContent value="layers">{layers.content}</TabsContent>
      {appearance && <TabsContent value="appearance">{appearance.content}</TabsContent>}
      {data && <TabsContent value="variables">{data.content}</TabsContent>}
    </Tabs>
  );
}

/**
 * Returns the default tab content configuration for the page config panel.
 *
 * @param {boolean} editVariables - Whether to allow editing variables.
 * @returns {TabsContentConfig} The default tabs content configuration.
 */
export function defaultConfigTabsContent() {
  return {
    layers: { title: "Layers", content: <LayersPanel /> },
    appearance: {
      title: "Appearance",
      content: (
        <div className="flex flex-col gap-2 overflow-x-auto overflow-y-auto px-4 py-2">
          <ConfigPanel />
          <TailwindThemePanel />
        </div>
      ),
    },
    data: { title: "Data", content: <VariablesPanel /> },
  };
}

/**
 * LoadingSkeleton renders a skeleton UI while the builder is initializing.
 *
 * @returns {JSX.Element} The loading skeleton.
 */
export function LoadingSkeleton() {
  return (
    <div className="flex flex-1 flex-col gap-1 bg-secondary/90" data-testid="loading-skeleton">
      <div className="h-16 w-full animate-pulse rounded-md bg-background" />
      <div className="flex flex-1 gap-1">
        <div className="w-1/4 animate-pulse rounded-md bg-background" />
        <div className="bg-muted-background/90 w-1/2 animate-pulse rounded-md" />
        <div className="w-1/4 animate-pulse rounded-md bg-background" />
      </div>
    </div>
  );
}

/**
 * Returns the default panel configuration values for the UI Builder.
 *
 * @param {TabsContentConfig} tabsContent - The content for the page config panel tabs.
 * @param {React.ReactNode} navLeftChildren - Content to render on the left side of the NavBar.
 * @param {React.ReactNode} navRightChildren - Content to render on the right side of the NavBar.
 * @returns {PanelConfig} The default panel configuration.
 */
export const getDefaultPanelConfigValues = (
  tabsContent: TabsContentConfig,
  navLeftChildren?: React.ReactNode,
  navRightChildren?: React.ReactNode,
  showExport?: boolean,
) => {return {
  navBar: (
    <NavBar
      leftChildren={navLeftChildren}
      rightChildren={navRightChildren}
      showExport={showExport}
    />
  ),
  pageConfigPanel: (
    <PageConfigPanel
      className="relative size-full overflow-y-auto pt-4 pb-20 md:pb-4"
      tabsContent={tabsContent}
    />
  ),
  editorPanel: <EditorPanel className="overflow-y-auto pb-20 md:pb-0" />,
  propsPanel: <PropsPanel className="relative size-full overflow-y-auto px-4 pt-4 pb-20 md:pb-4" />,
}};

export default UIBuilder;
