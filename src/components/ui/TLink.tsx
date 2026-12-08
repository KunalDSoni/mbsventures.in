"use client";

import Link from "next/link";
import type { ComponentProps, MouseEvent } from "react";
import { useExperience } from "@/components/providers/Experience";

type Props = ComponentProps<typeof Link> & { href: string };

/** Internal link that plays the page transition. */
export function TLink({ href, onClick, ...rest }: Props) {
  const { navigate } = useExperience();
  const handle = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (
      e.defaultPrevented ||
      e.button !== 0 ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey ||
      rest.target === "_blank" ||
      !href.startsWith("/")
    )
      return;
    e.preventDefault();
    navigate(href);
  };
  return <Link href={href} onClick={handle} {...rest} />;
}
