import { Link2Icon } from "@radix-ui/react-icons";
import { Popover, PopoverContent, PopoverTrigger } from "@smarts/ui/components/popover";
import  { type toggleVariants } from "@smarts/ui/components/toggle";
import  { type Editor } from "@tiptap/react";
import  { type VariantProps } from "class-variance-authority";
import * as React from "react";

import { ToolbarButton } from "../toolbar-button";
import { LinkEditBlock } from "./link-edit-block";

type LinkEditPopoverProps = {
  editor: Editor;
} & VariantProps<typeof toggleVariants>;

const LinkEditPopover = ({ editor, size, variant }: LinkEditPopoverProps) => {
  const [open, setOpen] = React.useState(false);

  const { from, to } = editor.state.selection;
  const text = editor.state.doc.textBetween(from, to, " ");

  const onSetLink = React.useCallback(
    (url: string, text?: string, openInNewTab?: boolean) => {
      editor
        .chain()
        .focus()
        .extendMarkRange("link")
        .insertContent({
          type: "text",
          text: text ?? url,
          marks: [
            {
              type: "link",
              attrs: {
                href: url,
                target: openInNewTab ? "_blank" : "",
              },
            },
          ],
        })
        .setLink({ href: url })
        .run();

      editor.commands.enter();
    },
    [editor],
  );

  return (
    <Popover onOpenChange={setOpen} open={open}>
      <PopoverTrigger
        render={
          <ToolbarButton
            aria-label="Insert link"
            disabled={editor.isActive("codeBlock")}
            isActive={editor.isActive("link")}
            size={size}
            tooltip="Link"
            variant={variant}
          />
        }
      >
        <Link2Icon className="size-5" />
      </PopoverTrigger>
      <PopoverContent align="end" side="bottom">
        <LinkEditBlock defaultText={text} onSave={onSetLink} />
      </PopoverContent>
    </Popover>
  );
};

export { LinkEditPopover };
