"use client";

// Static-export marketing site: viewport prefetching of every visible link
// costs 7-9 MB per pageview (mega menu + cards). Force prefetch off globally;
// navigation stays client-side but fetches on click.
import NextLink from "next/link";
import type { ComponentProps } from "react";

type Props = ComponentProps<typeof NextLink>;

export default function Link({ prefetch, ...rest }: Props) {
  return <NextLink prefetch={false} {...rest} />;
}
