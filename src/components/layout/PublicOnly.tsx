"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";

/** Hides the site's header, footer and chat inside the Sanity Studio. */
export default function PublicOnly({ children }: { children: ReactNode }) {
  return usePathname()?.startsWith("/studio") ? null : children;
}
