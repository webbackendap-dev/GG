import type { CSSProperties, SVGProps } from "react";
import { LOGOMARK_PATHS, LOGOMARK_VIEWBOX } from "./logomark-paths";

/** The six calligraphic strands. Each path has data-strand for animation. */
export function Logomark({ title, ...props }: SVGProps<SVGSVGElement> & { title?: string }) {
  return (
    <svg
      viewBox={LOGOMARK_VIEWBOX}
      fill="currentColor"
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      {...props}
    >
      {title ? <title>{title}</title> : null}
      {LOGOMARK_PATHS.map((p, i) => (
        <path key={i} d={p.d} fillRule={p.rule} data-strand={i} />
      ))}
    </svg>
  );
}

/** "Alayah Production" in Trajan Pro, exported from the brand kit as SVG and drawn as a CSS mask. */
export function Logotype({ className = "", style }: { className?: string; style?: CSSProperties }) {
  return (
    <span
      role="img"
      aria-label="Alayah Production"
      className={`logo-mask aspect-[305/74] ${className}`}
      style={{ ["--logo-src" as string]: "url(/brand/logotype.svg)", ...style }}
    />
  );
}

/** Horizontal lockup used in the header and footer. */
export function LogoLockup({ className = "" }: { className?: string }) {
  return (
    <span className={`flex items-center gap-3 ${className}`}>
      <Logomark className="h-10 w-auto text-gold" />
      <Logotype className="w-[7.5rem] text-parchment" />
    </span>
  );
}
