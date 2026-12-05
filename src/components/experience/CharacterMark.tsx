import type { SVGProps } from "react";

/** Shared companion glyph for navigation and character shortcuts. */
export function CharacterMark(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <path d="M12 3v3M9.5 3h5" />
      <rect x="4" y="6" width="16" height="15" rx="6" />
      <path d="M2 11v5m20-5v5M8 11v2m8-2v2m-7 4c1.6 1.3 4.4 1.3 6 0" />
    </svg>
  );
}