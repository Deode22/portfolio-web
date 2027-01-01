"use client";

import { Mountain, Satellite } from "lucide-react";

import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  basemapControlCopy,
  isBasemapId,
  mapBasemaps,
  type BasemapId,
} from "@/data/map-basemaps";
import { cn } from "@/lib/utils";

type Props = {
  value: BasemapId;
  onValueChange: (id: BasemapId) => void;
};

const ICONS: Record<BasemapId, typeof Mountain> = {
  "arcgis-3d": Mountain,
  "arcgis-satellite": Satellite,
};

/**
 * Compact basemap switcher: two 28 px icon segments floating over the map.
 *
 * Two mutually exclusive options → Radix `ToggleGroup` (`type="single"`), per
 * the shadcn rules. The control is ~60 × 30 px, so it reads as chrome rather
 * than as a panel; the name and description live in the tooltip.
 *
 * The pressed fill is painted by an `aria-hidden` span instead of a
 * `data-[state=on]:bg-*` utility, because `toggleVariants` already styles the
 * pressed state and the two utilities would race in the cascade. Same reason
 * the icon carries the active text colour on its own node.
 *
 * The control sits outside the map's `role="application"` node, so screen
 * readers meet a normal labelled group instead of interactive descendants of a
 * map widget.
 */
export function MapBasemapToggle({ value, onValueChange }: Props) {
  return (
    <ToggleGroup
      type="single"
      value={value}
      onValueChange={(next) => {
        // ToggleGroup emits "" when re-clicking the active option; ignore.
        if (isBasemapId(next)) onValueChange(next);
      }}
      spacing={0}
      aria-label={basemapControlCopy.groupLabel}
      className="inline-flex items-center gap-px! rounded-none! border border-rule bg-background/85 p-px shadow-[0_1px_0_rgba(255,255,255,0.18)_inset,0_12px_28px_-18px_rgba(10,11,10,0.9)] backdrop-blur-md"
    >
      {mapBasemaps.map((basemap) => {
        const Icon = ICONS[basemap.id];
        return (
          <Tooltip key={basemap.id}>
            <TooltipTrigger asChild>
              <ToggleGroupItem
                value={basemap.id}
                aria-label={basemap.label}
                className={cn(
                  "group relative isolate h-7! w-7! min-w-0! overflow-hidden rounded-none! bg-transparent p-0!",
                  "text-muted-foreground transition-colors duration-fast ease-console hover:text-foreground"
                )}
              >
                <span
                  aria-hidden
                  className="absolute inset-0 bg-primary opacity-0 transition-opacity duration-fast ease-console group-data-[state=on]:opacity-100"
                />
                <Icon
                  aria-hidden
                  className="relative size-3.5 transition-colors duration-fast ease-console group-data-[state=on]:text-primary-foreground"
                />
              </ToggleGroupItem>
            </TooltipTrigger>
            <TooltipContent
              side="bottom"
              sideOffset={6}
              className="max-w-56 rounded-none"
            >
              <span className="block font-mono text-[0.625rem] uppercase tracking-[0.16em] opacity-70">
                {basemap.label}
              </span>
              <span className="mt-1 block text-xs leading-relaxed">
                {basemap.description}
              </span>
            </TooltipContent>
          </Tooltip>
        );
      })}
    </ToggleGroup>
  );
}
