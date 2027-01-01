import { cn } from "@/lib/utils";
import type { AsciiEntry } from "@/data/ascii";
import { AsciiArt } from "@/components/ascii/ascii-art";

/**
 * Auxiliary living artwork beside a section heading: mono moss ink by default,
 * small footprint, muted caption. Hides on narrow screens where the heading
 * and lede need the full column.
 */
export function SectionAsciiFigure({
  entry,
  mono = true,
  className,
}: {
  entry: AsciiEntry;
  mono?: boolean;
  className?: string;
}) {
  return (
    <figure className={cn("hidden w-full max-w-[22rem] justify-self-end lg:block", className)}>
      <AsciiArt
        piece={entry.slug}
        label={entry.aria}
        mono={mono}
        inkClassName="text-moss"
        maxSize={7}
        className="w-full opacity-90 transition-opacity duration-base ease-console hover:opacity-100"
      />
      <figcaption className="label-mono mt-2 text-right text-muted-foreground">
        {entry.title}
      </figcaption>
    </figure>
  );
}
