import { asciiCopy } from "@/data/ascii";
import { mapIntro } from "@/data/map-layers";
import { MapSandbox } from "@/components/map/map-sandbox";
import { AsciiArt } from "@/components/ascii/ascii-art";
import {
  SectionHeading,
  SectionLede,
  SectionShell,
} from "@/components/sections/section-shell";

export function MapSandboxSection() {
  return (
    <SectionShell id="map" readout="Spain / 3 sites" tone="surface">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_15rem] lg:items-center">
        <div className="flex flex-col gap-5">
          <SectionHeading id="map">Read the terrain, not a screenshot.</SectionHeading>
          <SectionLede>{mapIntro}</SectionLede>
        </div>
        <figure className="hidden justify-self-end lg:block">
          <AsciiArt
            piece={asciiCopy.map.slug}
            label={asciiCopy.map.aria}
            mono
            inkClassName="text-moss"
            maxSize={7}
            className="w-[15rem] opacity-70 transition-opacity duration-base ease-console hover:opacity-100"
          />
          <figcaption className="label-mono mt-2 text-right text-muted-foreground">
            {asciiCopy.map.title}
          </figcaption>
        </figure>
      </div>
      <MapSandbox />
    </SectionShell>
  );
}
