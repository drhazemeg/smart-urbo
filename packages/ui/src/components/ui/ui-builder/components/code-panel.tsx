import { Label } from "@smarts/ui/components/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@smarts/ui/components/tabs";
import { CodeBlock } from "@smarts/ui/components/ui/ui-builder/components/codeblock";
import { pageLayerToCode } from "@smarts/ui/components/ui/ui-builder/internal/utils/templates";
import { useEditorStore } from "@smarts/ui/lib/ui-builder/store/editor-store";
import { useLayerStore } from "@smarts/ui/lib/ui-builder/store/layer-store";
import { cn } from "@smarts/ui/lib/utils";
import { useMemo } from "react";

import  { type ComponentLayer } from "../types";

export function CodePanel({ className }: { className?: string }) {
  const componentRegistry = useEditorStore((state) => state.registry);
  const functionRegistry = useEditorStore((state) => state.functionRegistry);
  const selectedPageId = useLayerStore((state) => state.selectedPageId);
  const findLayerById = useLayerStore((state) => state.findLayerById);
  const variables = useLayerStore((state) => state.variables);

  const page = findLayerById(selectedPageId) as ComponentLayer;
  const codeBlocks = useMemo(() => {
    // Create separate serialized data for variables and layers
    const serializedVariables = variables.map((v) => {return {
      id: v.id,
      name: v.name,
      type: v.type,
      defaultValue: v.defaultValue,
    }});

    return {
      react: pageLayerToCode(page, componentRegistry, variables, functionRegistry),
      variables: JSON.stringify(
        serializedVariables,
        (_key, value) => (typeof value === "function" ? undefined : value),
        2,
      ),
      layers: JSON.stringify(
        page,
        (_key, value) => (typeof value === "function" ? undefined : value),
        2,
      ),
    };
  }, [page, componentRegistry, variables, functionRegistry]);

  return <CodeContent className={className} codeBlocks={codeBlocks} />;
}

const CodeContent = ({
  codeBlocks,
  className,
}: {
  codeBlocks: Record<"react" | "variables" | "layers", string>;
  className?: string;
}) => (
  <Tabs className={cn("w-full overflow-hidden", className)} defaultValue="react">
    <TabsList className="grid w-full grid-cols-2">
      <TabsTrigger value="react">React</TabsTrigger>
      <TabsTrigger value="serialized">Serialized</TabsTrigger>
    </TabsList>
    <TabsContent value="react">
      <div className="relative">
        <div className="max-h-100 w-full overflow-auto">
          <CodeBlock language="tsx" value={codeBlocks.react} />
        </div>
      </div>
    </TabsContent>
    <TabsContent value="serialized">
      <div className="space-y-4">
        {codeBlocks.variables !== "[]" && (
          <div className="relative">
            <Label>Variables</Label>
            <div className="max-h-[200px] w-full overflow-auto">
              <CodeBlock language="json" value={codeBlocks.variables} />
            </div>
          </div>
        )}
        <div className="relative">
          <Label>Layers</Label>
          <div className="max-h-[200px] w-full overflow-auto">
            <CodeBlock language="json" value={codeBlocks.layers} />
          </div>
        </div>
      </div>
    </TabsContent>
  </Tabs>
);
