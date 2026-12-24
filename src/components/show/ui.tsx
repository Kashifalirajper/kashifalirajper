import type { AnchorHTMLAttributes } from "react";

export function Out({ href, children, className, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) {
  return <a href={href} target="_blank" rel="noreferrer" className={className} {...rest}>{children}<Arrow /><span className="sr-only"> (opens in a new tab)</span></a>;
}
export const Arrow = ({ down }: { down?: boolean }) => (
  <svg className="arrow" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d={down ? "M8 2v11M3.5 8.5 8 13l4.5-4.5" : "M4 12 12 4M5.5 4H12v6.5"} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
);
