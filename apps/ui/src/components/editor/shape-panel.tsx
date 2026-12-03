import type {
  ShapeType,
  ShapeStyle,
  ShapeBox,
  LineStyle,
  LineBox,
  Color,
} from "@skelfen/render-engine";

import {
  ArrowRight01Icon,
  CircleIcon,
  MinusSignIcon,
  PlusSignIcon,
  SquareIcon,
  Triangle01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";

import type { EditorDragPayload } from "@/lib/editor-drag";

import {
  insertLinePresetAtPlayhead,
  insertShapePresetAtPlayhead,
} from "@/lib/insert-preset-at-playhead";
import { useEditorDraggable } from "@/lib/use-editor-draggable";

import { Button } from "../ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/tooltip";

interface ShapeTemplate {
  id: string;
  name: string;
  icon: IconSvgElement;
  shape: ShapeType;
  style: ShapeStyle;
  box: ShapeBox;
  defaultDuration: number;
}

interface LineTemplate {
  id: string;
  name: string;
  icon: IconSvgElement;
  style: LineStyle;
  box: LineBox;
  defaultDuration: number;
}

const WHITE: Color = [1, 1, 1, 1];

const SHAPE_TEMPLATES: ShapeTemplate[] = [
  {
    id: "rectangle",
    name: "Rectangle",
    icon: SquareIcon,
    shape: "Rectangle",
    style: {
      fill: WHITE,
      stroke: undefined,
      stroke_width: 0,
      corner_radius: 0,
    },
    box: { x: 30, y: 25, width: 40, height: 50 },
    defaultDuration: 5,
  },
  {
    id: "ellipse",
    name: "Ellipse",
    icon: CircleIcon,
    shape: "Ellipse",
    style: {
      fill: WHITE,
      stroke: undefined,
      stroke_width: 0,
      corner_radius: 0,
    },
    box: { x: 30, y: 15, width: 40, height: 70 },
    defaultDuration: 5,
  },
  {
    id: "polygon",
    name: "Polygon",
    icon: Triangle01Icon,
    shape: "Polygon",
    style: {
      fill: WHITE,
      stroke: undefined,
      stroke_width: 0,
      corner_radius: 0,
      sides: 6,
    },
    box: { x: 30, y: 15, width: 40, height: 70 },
    defaultDuration: 5,
  },
];

const LINE_TEMPLATES: LineTemplate[] = [
  {
    id: "line",
    name: "Line",
    icon: MinusSignIcon,
    style: {
      stroke: WHITE,
      stroke_width: 2,
      stroke_style: "Solid",
      start_head: { type: "None", size: 10 },
      end_head: { type: "None", size: 10 },
    },
    box: { x1: 25, y1: 50, x2: 75, y2: 50 },
    defaultDuration: 5,
  },
  {
    id: "arrow",
    name: "Arrow",
    icon: ArrowRight01Icon,
    style: {
      stroke: WHITE,
      stroke_width: 2,
      stroke_style: "Solid",
      start_head: { type: "None", size: 10 },
      end_head: { type: "Arrow", size: 10 },
    },
    box: { x1: 25, y1: 50, x2: 75, y2: 50 },
    defaultDuration: 5,
  },
];

function TemplateCard({
  name,
  icon: Icon,
  subtitle,
  buildPayload,
  onAdd,
}: {
  name: string;
  icon: IconSvgElement;
  subtitle: string;
  buildPayload: () => EditorDragPayload;
  onAdd: () => void;
}) {
  const drag = useEditorDraggable(buildPayload, { label: name });

  return (
    <div
      className="group relative cursor-grab rounded-md border border-border bg-background p-3 transition-colors hover:border-primary/50 hover:bg-primary/5 active:cursor-grabbing"
      draggable={drag.draggable}
      onDragStart={drag.onDragStart}
      onDragEnd={drag.onDragEnd}
      onPointerDown={drag.onPointerDown}
      onDoubleClick={onAdd}
      title="Drag to timeline, or double-click / + at playhead"
    >
      <div className="flex items-center gap-2 pr-6">
        <HugeiconsIcon icon={Icon} className="h-4 w-4 shrink-0 text-muted-foreground" />
        <span className="truncate text-sm font-medium">{name}</span>
      </div>
      <div className="mt-1 text-[10px] text-muted-foreground">{subtitle}</div>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="secondary"
            size="icon"
            className="absolute top-1.5 right-1.5 h-5 w-5 opacity-0 transition-opacity group-hover:opacity-100"
            onClick={(e) => {
              e.stopPropagation();
              onAdd();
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

function ShapeTemplateCard({ template }: { template: ShapeTemplate }) {
  return (
    <TemplateCard
      name={template.name}
      icon={template.icon}
      subtitle={template.shape}
      buildPayload={() => {
        const data = JSON.stringify({
          shape: template.shape,
          style: template.style,
          box: template.box,
          defaultDuration: template.defaultDuration,
          name: template.name,
        });
        return { kind: "shape-template", data, duration: template.defaultDuration };
      }}
      onAdd={() => insertShapePresetAtPlayhead(template)}
    />
  );
}

function LineTemplateCard({ template }: { template: LineTemplate }) {
  return (
    <TemplateCard
      name={template.name}
      icon={template.icon}
      subtitle="Line"
      buildPayload={() => {
        const data = JSON.stringify({
          style: template.style,
          box: template.box,
          defaultDuration: template.defaultDuration,
          name: template.name,
        });
        return { kind: "line-template", data, duration: template.defaultDuration };
      }}
      onAdd={() => insertLinePresetAtPlayhead(template)}
    />
  );
}

export function ShapePanel() {
  return (
    <div className="space-y-2">
      <p className="text-[10px] text-muted-foreground">
        Double-click, +, or drag onto the timeline
      </p>
      <div className="grid grid-cols-2 gap-2">
        {SHAPE_TEMPLATES.map((template) => (
          <ShapeTemplateCard key={template.id} template={template} />
        ))}
        {LINE_TEMPLATES.map((template) => (
          <LineTemplateCard key={template.id} template={template} />
        ))}
      </div>
    </div>
  );
}
