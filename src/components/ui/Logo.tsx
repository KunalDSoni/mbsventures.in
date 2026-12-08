import type { SVGProps } from "react";

/**
 * MBS Ventures monogram — three ascending slabs, one per decade-step of the
 * group's growth. Original mark; replace with the official logo file when supplied.
 */
export function Monogram(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 40 40" fill="none" aria-hidden="true" {...props}>
      <path d="M5 34V20.5c0-.8.5-1.5 1.3-1.8L12 16.6V34H5Z" fill="currentColor" opacity=".55" />
      <path d="M15.5 34V13.2c0-.8.5-1.5 1.3-1.8l5.7-2.1V34h-7Z" fill="currentColor" opacity=".8" />
      <path d="M26 34V6c0-.8.5-1.5 1.3-1.8L33 2v32h-7Z" fill="currentColor" />
      <rect x="5" y="36" width="28" height="2" rx="1" fill="currentColor" />
    </svg>
  );
}

export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <Monogram className="h-[22px] w-[22px] shrink-0" />
      <span className="whitespace-nowrap text-[1.02rem] leading-none tracking-[-0.03em]">
        <span className="font-semibold">MBS</span> <span className="font-normal">Ventures</span>
      </span>
    </span>
  );
}
