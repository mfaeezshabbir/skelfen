import type { TextStyle, TextBox, Color } from "@skelfen/render-engine";

import {
  Heading01Icon,
  Heading02Icon,
  Message01Icon,
  PlusSignIcon,
  TextIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";

import { insertTextPresetAtPlayhead } from "@/lib/insert-preset-at-playhead";
import { useEditorDraggable } from "@/lib/use-editor-draggable";

import { Button } from "../ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/tooltip";

interface TextTemplate {
  id: string;
  name: string;
  icon: IconSvgElement;
  text: string;
  style: TextStyle;
  box: TextBox;
  defaultDuration: number;
}

const WHITE: Color = [1, 1, 1, 1];

const TEXT_TEMPLATES: TextTemplate[] = [
  {
    id: "title",
    name: "Title",
    icon: Heading01Icon,
    text: "Title",
    style: {
      font_family: "Inter",
      font_size: 72,
      font_weight: 700,
      italic: false,
      color: WHITE,
      text_align: "Center",
      vertical_align: "Middle",
      line_height: 1.2,
      letter_spacing: 0,
    },
    box: { x: 10, y: 40, width: 80, height: 20 },
    defaultDuration: 5,
  },
  {
    id: "subtitle",
    name: "Subtitle",
    icon: Heading02Icon,
    text: "Subtitle",
    style: {
      font_family: "Inter",
      font_size: 48,
      font_weight: 400,
      italic: false,
      color: WHITE,
      text_align: "Center",
      vertical_align: "Middle",
      line_height: 1.2,
      letter_spacing: 0,
    },
    box: { x: 15, y: 42, width: 70, height: 16 },
    defaultDuration: 5,
  },
  {
    id: "lower-third",
    name: "Lower Third",
    icon: Message01Icon,
    text: "Lower Third",
    style: {
      font_family: "Inter",
      font_size: 36,
      font_weight: 700,
      italic: false,
      color: WHITE,
      text_align: "Left",
      vertical_align: "Middle",
      line_height: 1.2,
      letter_spacing: 0,
      background_color: [0, 0, 0, 0.7],
      background_padding: 16,
      background_border_radius: 4,
    },
    box: { x: 5, y: 82, width: 40, height: 8 },
    defaultDuration: 5,
  },
  {
    id: "caption",
    name: "Caption",
    icon: TextIcon,
    text: "Caption text",
    style: {
      font_family: "Inter",
      font_size: 24,
      font_weight: 400,
      italic: false,
      color: WHITE,
      text_align: "Center",
      vertical_align: "Bottom",
      line_height: 1.4,
      letter_spacing: 0,
    },
    box: { x: 20, y: 88, width: 60, height: 8 },
    defaultDuration: 5,
  },
];

function TextTemplateCard({ template }: { template: TextTemplate }) {
  const Icon = template.icon;

  const addToTimeline = () => {
    insertTextPresetAtPlayhead(template);
  };

  const buildPayload = () => {
    const data = JSON.stringify({
      text: template.text,
      style: template.style,
      box: template.box,
      defaultDuration: template.defaultDuration,
      name: template.name,
    });
    return {
      kind: "text-template" as const,
      data,
      duration: template.defaultDuration,
    };
  };

  const drag = useEditorDraggable(buildPayload, { label: template.name });

  return (
    <div
      className="group relative cursor-grab rounded-md border border-border bg-background p-3 transition-colors hover:border-primary/50 hover:bg-primary/5 active:cursor-grabbing"
      draggable={drag.draggable}
      onDragStart={drag.onDragStart}
      onDragEnd={drag.onDragEnd}
      onPointerDown={drag.onPointerDown}
      onDoubleClick={addToTimeline}
      title="Drag to timeline, or double-click / + at playhead"
    >
      <div className="flex items-center gap-2 pr-6">
        <HugeiconsIcon icon={Icon} className="h-4 w-4 shrink-0 text-muted-foreground" />
        <span className="truncate text-sm font-medium">{template.name}</span>
      </div>
      <div className="mt-1 text-[10px] text-muted-foreground">
        {template.style.font_size}px {template.style.font_weight >= 700 ? "Bold" : "Regular"}
      </div>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="secondary"
            size="icon"
            className="absolute top-1.5 right-1.5 h-5 w-5 opacity-0 transition-opacity group-hover:opacity-100"
            onClick={(e) => {
              e.stopPropagation();
              addToTimeline();
            }}
            onMouseDown={(e) => e.stopPropagation()}
          >
            <HugeiconsIcon icon={PlusSignIcon} className="h-3 w-3" />
          </Button>
        </TooltipTrigger>
        <TooltipContent side="left">
          <p>Add at playhead</p>
        </TooltipContent>
      </Tooltip>
    </div>
  );
}

export function TextPanel() {
  return (
    <div className="space-y-2">
      <p className="text-[10px] text-muted-foreground">
        Double-click, +, or drag onto the timeline
      </p>
      <div className="grid grid-cols-2 gap-2">
        {TEXT_TEMPLATES.map((template) => (
          <TextTemplateCard key={template.id} template={template} />
        ))}
      </div>
    </div>
  );
}
