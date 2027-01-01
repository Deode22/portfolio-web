import { asciiCopy } from "@/data/ascii";
import { mapIntro } from "@/data/map-layers";
import { MapSandbox } from "@/components/map/map-sandbox";
import { SectionAsciiFigure } from "@/components/ascii/section-figure";
import {
  SectionHeading,
  SectionLede,
  SectionShell,
} from "@/components/sections/section-shell";

export function MapSandboxSection() {
  return (
    <SectionShell id="map" tone="surface">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-center">
        <div className="flex flex-col gap-5">
          <SectionHeading id="map">Read the terrain, not a screenshot.</SectionHeading>
          <SectionLede>{mapIntro}</SectionLede>
        </div>
        <SectionAsciiFigure entry={asciiCopy.map} />
      </div>
      <MapSandbox />
    </SectionShell>
  );
}
