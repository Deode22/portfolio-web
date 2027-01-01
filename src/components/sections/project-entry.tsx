import { ArrowUpRight, Code } from "lucide-react";

import { AssetImage } from "@/components/ui/asset-image";
import { cn } from "@/lib/utils";
import type { Project } from "@/data/types";

/**
 * Projects render as soft field cards: the featured repo is a wide panel with
 * one image slot, the rest sit in a three-up index. No nested boxes — a
 * missing thumbnail costs one quiet plate instead of four broken ones.
 */

function Stack({ items }: { items: string[] }) {
  return (
    <p className="font-mono text-xs leading-relaxed text-muted-foreground">
      {items.join(" · ")}
    </p>
  );
}

function MetaBadge({ project }: { project: Project }) {
  return (
    <span className="label-mono inline-flex w-fit items-center rounded-full border border-brand-strong/25 bg-brand-strong/10 px-2.5 py-1 text-brand-strong">
      {project.meta ?? project.id.toUpperCase()}
    </span>
  );
}

function RepoLink({ project }: { project: Project }) {
  // Entries with nothing public to link to simply omit the row.
  if (!project.repo || !project.repoLabel) return null;
  return (
    <a
      href={project.repo}
      target="_blank"
      rel="noopener noreferrer"
      className="pressable group/repo inline-flex items-center gap-1.5 font-mono text-xs text-muted-foreground underline decoration-rule-strong underline-offset-4 transition-colors duration-fast ease-console hover:text-brand-strong hover:decoration-brand-strong focus-visible:text-brand-strong"
    >
      <Code className="size-3.5" aria-hidden />
      {project.repoLabel}
      <ArrowUpRight
        className="size-3.5 transition-transform duration-base ease-console group-hover/repo:-translate-y-0.5 group-hover/repo:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover/repo:translate-x-0 motion-reduce:group-hover/repo:-translate-y-0"
        aria-hidden
      />
    </a>
  );
}

export function FeaturedProject({ project }: { project: Project }) {
  return (
    <article className="group relative isolate">
      <div
        aria-hidden
        className="absolute -inset-3 -z-10 rounded-[2.6rem] bg-gradient-to-br from-moss/14 via-transparent to-primary/14 blur-2xl"
      />
      <div className="grid gap-8 rounded-[2rem] border border-rule-strong/60 bg-card p-6 shadow-lift sm:p-8 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-center lg:gap-10 lg:p-10">
        <div className="flex min-w-0 flex-col gap-4">
          <MetaBadge project={project} />
          <h3 className="headline text-[clamp(1.7rem,3.4vw,2.25rem)] leading-tight text-foreground">
            {project.title}
          </h3>
          <p className="prose-body text-base leading-relaxed text-foreground/90">
            {project.blurb}
          </p>
          <Stack items={project.stack} />
          {project.repo ? (
            <div className="pt-1">
              <RepoLink project={project} />
            </div>
          ) : null}
        </div>
        <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-rule bg-background shadow-soft">
          <AssetImage
            path={project.thumbnail}
            alt={`${project.title} preview`}
            fill
            sizes="(max-width: 1024px) 100vw, 22rem"
            className="bg-background transition-transform duration-slow ease-console group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:scale-100"
          />
        </div>
      </div>
    </article>
  );
}

export function ProjectRow({ project }: { project: Project }) {
  return (
    <article
      className={cn(
        "group relative flex h-full flex-col gap-3.5 rounded-2xl border border-rule/80 bg-card/50 p-6 shadow-inset-soft transition-ui duration-base ease-console",
        "hover:-translate-y-0.5 hover:border-rule-strong/70 hover:bg-card hover:shadow-soft",
        "motion-reduce:transition-none motion-reduce:hover:translate-y-0"
      )}
    >
      <MetaBadge project={project} />
      <h3 className="headline text-xl leading-tight text-foreground transition-transform duration-base ease-console group-hover:translate-x-1 motion-reduce:transition-none motion-reduce:translate-x-0">
        {project.title}
      </h3>
      <p className="text-sm leading-relaxed text-foreground/85">
        {project.blurb}
      </p>
      <div className="mt-auto flex flex-col gap-3 pt-1">
        <Stack items={project.stack} />
        <RepoLink project={project} />
      </div>
    </article>
  );
}
