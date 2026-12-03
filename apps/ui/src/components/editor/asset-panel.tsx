import {
  Cancel01Icon,
  FolderOpenIcon,
  Image01Icon,
  MusicNote01Icon,
  PlusSignIcon,
  ShapesIcon,
  SparklesIcon,
  TextIcon,
  Video01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import { lazy, Suspense, useRef, useCallback, useState, type DragEvent } from "react";

import { insertAssetAtPlayhead } from "@/lib/insert-asset-at-playhead";
import { useEditorDraggable } from "@/lib/use-editor-draggable";
import { cn } from "@/lib/utils";

import { useVideoEditorStore } from "../../state/video-editor-store";
import {
  useAssetStore,
  importFiles,
  importFilesWithPicker,
  handleNativeFileDrop,
  addAssetsToStores,
  formatFileSize,
  formatDuration,
  type MediaAsset,
} from "../timeline/use-asset-store";
import { Button } from "../ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "../ui/tooltip";

const TextPanel = lazy(() => import("./text-panel").then((m) => ({ default: m.TextPanel })));
const ShapePanel = lazy(() => import("./shape-panel").then((m) => ({ default: m.ShapePanel })));
const TransitionPanel = lazy(() =>
  import("./transition-panel").then((m) => ({ default: m.TransitionPanel })),
);

function PanelFallback() {
  return <p className="p-2 text-[10px] text-muted-foreground">Loading…</p>;
}

function AssetCard({ asset }: { asset: MediaAsset }) {
  const removeAssetFromUI = useAssetStore((s) => s.removeAsset);
  const removeAssetFromEditor = useVideoEditorStore((s) => s.removeAsset);
  const dragImageRef = useRef<HTMLImageElement | null>(null);
  const removeAsset = useCallback(
    (id: string) => {
      removeAssetFromUI(id);
      removeAssetFromEditor(id);
    },
    [removeAssetFromUI, removeAssetFromEditor],
  );

  const addToTimeline = useCallback(() => {
    insertAssetAtPlayhead(asset);
  }, [asset]);

  const buildPayload = useCallback(
    () =>
      ({
        kind: "asset" as const,
        id: asset.id,
        assetType: asset.type,
        duration: asset.duration,
      }) as const,
    [asset.id, asset.type, asset.duration],
  );

  const drag = useEditorDraggable(buildPayload, {
    label: asset.name,
    thumbUrl: asset.thumbnailUrl,
  });

  const handleDragStart = (e: React.DragEvent) => {
    drag.onDragStart(e);
    if (asset.thumbnailUrl) {
      if (!dragImageRef.current) {
        const img = document.createElement("img");
        img.src = asset.thumbnailUrl;
        dragImageRef.current = img;
      }
      if (dragImageRef.current.complete) {
        e.dataTransfer.setDragImage(dragImageRef.current, 60, 34);
      }
    }
  };

  return (
    <div
      className="group relative cursor-grab overflow-hidden rounded-md border border-border bg-background active:cursor-grabbing"
      draggable={drag.draggable}
      onDragStart={handleDragStart}
      onDragEnd={drag.onDragEnd}
      onPointerDown={drag.onPointerDown}
      onDoubleClick={addToTimeline}
      title="Drag to timeline, or double-click / + at playhead"
    >
      {/* Thumbnail */}
      <div className="flex aspect-video items-center justify-center overflow-hidden bg-muted">
        {asset.thumbnailUrl ? (
          <img
            src={asset.thumbnailUrl}
            alt={asset.name}
            className="h-full w-full object-cover"
            draggable={false}
          />
        ) : asset.type === "audio" ? (
          <HugeiconsIcon icon={MusicNote01Icon} className="h-8 w-8 text-muted-foreground" />
        ) : (
          <HugeiconsIcon icon={Video01Icon} className="h-8 w-8 text-muted-foreground" />
        )}

        {/* Duration badge */}
        {asset.duration > 0 && (
          <div className="absolute right-1 bottom-1 rounded bg-muted/90 px-1 text-[10px] text-foreground">
            {formatDuration(asset.duration)}
          </div>
        )}

        {/* Text badge */}
        <div className="absolute top-1 left-1 rounded bg-muted/90 px-1 text-[10px] text-foreground uppercase">
          {asset.type}
        </div>
      </div>

      {/* Info */}
      <div className="p-2">
        <div className="truncate text-xs font-medium" title={asset.name}>
          {asset.name}
        </div>
        <div className="text-[10px] text-muted-foreground">
          {formatFileSize(asset.size)}
          {asset.width && asset.height && ` • ${asset.width}×${asset.height}`}
        </div>
      </div>

      {/* Add + delete (hover) */}
      <div className="absolute top-1 right-1 flex gap-1 opacity-0 transition-opacity group-hover:opacity-100">
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="secondary"
              size="icon"
              className="h-5 w-5"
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
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="destructive"
              size="icon"
              className="h-5 w-5"
              onClick={(e) => {
                e.stopPropagation();
                removeAsset(asset.id);
              }}
            >
              <HugeiconsIcon icon={Cancel01Icon} className="h-3 w-3" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="left">
            <p>Remove asset</p>
          </TooltipContent>
        </Tooltip>
      </div>
    </div>
  );
}

function ImportButton({
  accept,
  onImport,
  label,
  icon: Icon,
}: {
  accept: string;
  onImport: (assets: MediaAsset[]) => void;
  label?: string;
  icon?: IconSvgElement;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const hasFilePicker = "showOpenFilePicker" in window;

  const handleClick = async () => {
    if (hasFilePicker) {
      const assets = await importFilesWithPicker(accept);
      if (assets.length > 0) {
        onImport(assets);
      }
    } else {
      inputRef.current?.click();
    }
  };

  const handleChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const assets = await importFiles(e.target.files);
      onImport(assets);
      e.target.value = "";
    }
  };

  const IconComponent = Icon || PlusSignIcon;

  return (
    <>
      {!hasFilePicker && (
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          multiple
          className="hidden"
          onChange={(e) => void handleChange(e)}
        />
      )}
      <Button
        variant="outline"
        size="sm"
        className="h-7 w-full text-xs"
        onClick={() => void handleClick()}
      >
        <HugeiconsIcon icon={IconComponent} className="mr-1.5 h-3.5 w-3.5" />
        {label || "Import"}
      </Button>
    </>
  );
}

function AssetsContent() {
  const assets = useAssetStore((s) => s.assets);
  const isLoading = useAssetStore((s) => s.isLoading);

  const handleImportedAssets = useCallback((imported: MediaAsset[]) => {
    addAssetsToStores(imported);
  }, []);

  const videoAssets = assets.filter((a) => a.type === "video");
  const audioAssets = assets.filter((a) => a.type === "audio");
  const imageAssets = assets.filter((a) => a.type === "image");

  return (
    <Tabs defaultValue="all" className="flex flex-1 flex-col overflow-hidden">
      <TabsList className="mx-2 mt-2 w-auto">
        <TabsTrigger value="all" className="text-xs">
          All ({assets.length})
        </TabsTrigger>
        <TabsTrigger value="video" className="text-xs">
          Video ({videoAssets.length})
        </TabsTrigger>
        <TabsTrigger value="audio" className="text-xs">
          Audio ({audioAssets.length})
        </TabsTrigger>
        <TabsTrigger value="image" className="text-xs">
          Image ({imageAssets.length})
        </TabsTrigger>
      </TabsList>

      <div className="@container flex-1 overflow-auto p-2">
        <TabsContent value="all" className="m-0 space-y-2">
          <ImportButton accept="video/*,audio/*,image/*" onImport={handleImportedAssets} />
          {isLoading && (
            <div className="py-2 text-center text-sm text-muted-foreground">Loading...</div>
          )}
          <div className="grid grid-cols-1 gap-2 @[200px]:grid-cols-2 @[400px]:grid-cols-3 @[600px]:grid-cols-4">
            {assets.map((asset) => (
              <AssetCard key={asset.id} asset={asset} />
            ))}
          </div>
          {assets.length === 0 && !isLoading && (
            <div className="py-4 text-center text-xs text-muted-foreground">
              No assets yet — import, then double-click or + to add at the playhead
            </div>
          )}
          {assets.length > 0 && (
            <p className="pt-1 text-[10px] text-muted-foreground">
              Double-click or + adds at the playhead
            </p>
          )}
        </TabsContent>

        <TabsContent value="video" className="m-0 space-y-2">
          <ImportButton
            accept="video/*"
            onImport={handleImportedAssets}
            label="Import Video"
            icon={Video01Icon}
          />
          <div className="grid grid-cols-1 gap-2 @[200px]:grid-cols-2 @[400px]:grid-cols-3 @[600px]:grid-cols-4">
            {videoAssets.map((asset) => (
              <AssetCard key={asset.id} asset={asset} />
            ))}
          </div>
          {videoAssets.length === 0 && (
            <div className="py-4 text-center text-sm text-muted-foreground">No video files</div>
          )}
        </TabsContent>

        <TabsContent value="audio" className="m-0 space-y-2">
          <ImportButton
            accept="audio/*"
            onImport={handleImportedAssets}
            label="Import Audio"
            icon={MusicNote01Icon}
          />
          <div className="grid grid-cols-1 gap-2 @[200px]:grid-cols-2 @[400px]:grid-cols-3 @[600px]:grid-cols-4">
            {audioAssets.map((asset) => (
              <AssetCard key={asset.id} asset={asset} />
            ))}
          </div>
          {audioAssets.length === 0 && (
            <div className="py-4 text-center text-sm text-muted-foreground">No audio files</div>
          )}
        </TabsContent>

        <TabsContent value="image" className="m-0 space-y-2">
          <ImportButton
            accept="image/*"
            onImport={handleImportedAssets}
            label="Import Image"
            icon={Image01Icon}
          />
          <div className="grid grid-cols-1 gap-2 @[200px]:grid-cols-2 @[400px]:grid-cols-3 @[600px]:grid-cols-4">
            {imageAssets.map((asset) => (
              <AssetCard key={asset.id} asset={asset} />
            ))}
          </div>
          {imageAssets.length === 0 && (
            <div className="py-4 text-center text-sm text-muted-foreground">No image files</div>
          )}
        </TabsContent>
      </div>
    </Tabs>
  );
}

const PANEL_TABS = [
  { id: "assets", label: "Assets", icon: FolderOpenIcon },
  { id: "text", label: "Text", icon: TextIcon },
  { id: "shapes", label: "Shapes", icon: ShapesIcon },
  { id: "transitions", label: "Transitions", icon: SparklesIcon },
] as const;

type PanelTab = (typeof PANEL_TABS)[number]["id"];

export function AssetPanel() {
  const [activeTab, setActiveTab] = useState<PanelTab>("assets");
  const [isDragOver, setIsDragOver] = useState(false);
  const dragCounterRef = useRef(0);
  const setLoading = useAssetStore((s) => s.setLoading);

  const handleDropFiles = useCallback(
    async (files: FileList, handles?: FileSystemFileHandle[]) => {
      setLoading(true);
      try {
        const imported = await importFiles(files, handles);
        if (imported.length > 0) addAssetsToStores(imported);
      } finally {
        setLoading(false);
      }
    },
    [setLoading],
  );

  const handleDragEnter = useCallback((e: DragEvent) => {
    e.preventDefault();
    // Only show indicator for file drops, not internal asset drags
    if (e.dataTransfer.types.includes("Files")) {
      dragCounterRef.current++;
      setIsDragOver(true);
    }
  }, []);

  const handleDragLeave = useCallback((e: DragEvent) => {
    e.preventDefault();
    dragCounterRef.current--;
    if (dragCounterRef.current <= 0) {
      dragCounterRef.current = 0;
      setIsDragOver(false);
    }
  }, []);

  const handleDragOver = useCallback((e: DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.types.includes("Files")) {
      e.dataTransfer.dropEffect = "copy";
    }
  }, []);

  const handleDrop = useCallback(
    (e: DragEvent) => {
      e.preventDefault();
      dragCounterRef.current = 0;
      setIsDragOver(false);
      if (e.dataTransfer.types.includes("Files")) {
        handleNativeFileDrop(
          e.nativeEvent,
          (files, handles) => void handleDropFiles(files, handles),
        );
        setActiveTab("assets");
      }
    },
    [handleDropFiles],
  );

  return (
    <TooltipProvider delayDuration={300}>
      <div
        className="relative flex h-full flex-col"
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
      >
        {/* Top-level tab bar */}
        <div className="flex border-b border-border">
          {PANEL_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <Button
                key={tab.id}
                variant="ghost"
                size="sm"
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "flex-1 gap-1.5 rounded-none",
                  isActive ? "border-b-2 border-primary text-foreground" : "text-muted-foreground",
                )}
              >
                <HugeiconsIcon icon={Icon} className="size-3.5" />
                {tab.label}
              </Button>
            );
          })}
        </div>

        {/* Tab content */}
        <div className="relative flex-1 overflow-auto">
          {activeTab === "assets" && <AssetsContent />}
          {activeTab === "text" && (
            <Suspense fallback={<PanelFallback />}>
              <div className="p-2">
                <TextPanel />
              </div>
            </Suspense>
          )}
          {activeTab === "shapes" && (
            <Suspense fallback={<PanelFallback />}>
              <div className="p-2">
                <ShapePanel />
              </div>
            </Suspense>
          )}
          {activeTab === "transitions" && (
            <Suspense fallback={<PanelFallback />}>
              <div className="p-2">
                <TransitionPanel />
              </div>
            </Suspense>
          )}

          {/* Drag-over overlay */}
          {isDragOver && (
            <div className="pointer-events-none absolute inset-0 z-50 m-2 flex items-center justify-center rounded-lg border-2 border-dashed border-primary bg-background/80">
              <div className="text-sm font-medium text-primary">Drop files to import</div>
            </div>
          )}
        </div>
      </div>
    </TooltipProvider>
  );
}
