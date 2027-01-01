import { asciiCopy } from "@/data/ascii";
import { projects, projectsIntro } from "@/data/projects";
import { SectionAsciiFigure } from "@/components/ascii/section-figure";
import {
  FeaturedProject,
  ProjectRow,
} from "@/components/sections/project-entry";
import {
  SectionHeading,
  SectionLede,
  SectionShell,
} from "@/components/sections/section-shell";

/** Stable, deliberate order — the featured repo leads. */
const ORDER = [
  "rusle-cli",
  "extractor-aemet",
  "prophet-predicting",
  "plantation-field-modelling",
] as const;

export function ProjectsSection() {
  const sorted = ORDER.map((id) => projects.find((p) => p.id === id)).filter(
    (p): p is NonNullable<typeof p> => Boolean(p)
  );
  const [featured, ...rest] = sorted;

  return (
    <SectionShell id="projects">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-center">
        <div className="flex flex-col gap-5">
          <SectionHeading id="projects">Field-tested open source.</SectionHeading>
          <SectionLede>{projectsIntro}</SectionLede>
        </div>
        <SectionAsciiFigure entry={asciiCopy.projects} />
      </div>

      {featured ? <FeaturedProject project={featured} /> : null}

      {rest.length ? (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {rest.map((p) => (
            <li key={p.id} className="h-full">
              <ProjectRow project={p} />
            </li>
          ))}
        </ul>
      ) : null}
    </SectionShell>
  );
}
