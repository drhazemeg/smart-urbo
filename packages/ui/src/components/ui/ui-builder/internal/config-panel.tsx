import { Button } from "@smarts/ui/components/button";
import AutoForm from "@smarts/ui/components/ui/auto-form";
import  { type ComponentLayer, type PropValue } from "@smarts/ui/components/ui/ui-builder/types";
import { useLayerStore } from "@smarts/ui/lib/ui-builder/store/layer-store";
import { addDefaultValues } from "@smarts/ui/lib/ui-builder/store/schema-utils";
import type React from "react";
import { useCallback, useMemo } from "react";
import { z } from "zod";

export const ConfigPanel = () => {
  const { selectedPageId, findLayerById, removeLayer, duplicateLayer, updateLayer, pages } =
    useLayerStore();

  const selectedLayer = findLayerById(selectedPageId) as ComponentLayer;

  const handleDeleteLayer = useCallback(
    (layerId: string) => {
      removeLayer(layerId);
    },
    [removeLayer],
  );

  const handleDuplicateLayer = useCallback(() => {
    if (selectedLayer) {
      duplicateLayer(selectedLayer.id);
    }
  }, [selectedLayer, duplicateLayer]);

  const handleUpdateLayerProps = useCallback(
    (
      id: string,
      props: Record<string, PropValue>,
      rest?: Omit<ComponentLayer, "props" | "children">,
    ) => {
      updateLayer(id, props, rest);
    },
    [updateLayer],
  );

  return (
    <PageLayerForm
      allowDelete={pages.length > 1}
      duplicateLayer={handleDuplicateLayer}
      removeLayer={handleDeleteLayer}
      selectedLayer={selectedLayer}
      updateLayerProps={handleUpdateLayerProps}
    />
  );
};

type PageLayerFormProps = {
  allowDelete: boolean;
  duplicateLayer: (id: string) => void;
  removeLayer: (id: string) => void;
  selectedLayer: ComponentLayer;
  updateLayerProps: (
    id: string,
    props: Record<string, PropValue>,
    rest?: Omit<ComponentLayer, "props" | "children">,
  ) => void;
};

const PageLayerForm: React.FC<PageLayerFormProps> = ({
  selectedLayer,
  removeLayer,
  duplicateLayer,
  updateLayerProps,
  allowDelete,
}) => {
  const schema = useMemo(
    () =>
      z.object({
        name: z.string().min(1, "Name is required"),
      }),
    [],
  );

  const handleSetValues = useCallback(
    (data: Partial<z.infer<typeof schema>>) => {
      const { name } = data;

      // Merge the changed fields into the existing layer
      const mergedValues = { ...selectedLayer, name, props: {} };
      const { props, ...rest } = mergedValues;

      updateLayerProps(selectedLayer.id, props, rest);
    },
    [selectedLayer, updateLayerProps],
  );

  const formSchema = useMemo(
    () =>
      addDefaultValues(schema, {
        name: selectedLayer.name,
      }),
    [selectedLayer, schema],
  );

  const values = useMemo(
    () => {return {
      name: selectedLayer.name,
    }},
    [selectedLayer],
  );

  const fieldConfig = useMemo(() => {
    return {
      name: {
        inputProps: {
          value: selectedLayer.name,
          // defaultValue: selectedLayer.name,
        },
      },
    };
  }, [selectedLayer]);

  const handleDuplicateLayer = useCallback(() => {
    duplicateLayer(selectedLayer.id);
  }, [selectedLayer, duplicateLayer]);

  const handleRemoveLayer = useCallback(() => {
    removeLayer(selectedLayer.id);
  }, [selectedLayer, removeLayer]);

  return (
    <AutoForm
      fieldConfig={fieldConfig}
      formSchema={formSchema}
      onValuesChange={handleSetValues}
      values={values}
    >
      <Button
        className="mt-4 w-full"
        onClick={handleDuplicateLayer}
        type="button"
        variant="secondary"
      >
        Duplicate Page
      </Button>
      {allowDelete && (
        <Button
          className="mt-4 w-full"
          onClick={handleRemoveLayer}
          type="button"
          variant="destructive"
        >
          Delete Page
        </Button>
      )}
    </AutoForm>
  );
};

export default PageLayerForm;
