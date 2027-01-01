"use client";

import { useState } from "react";
import Link from "next/link";
import type { LocationSlug } from "@/lib/location-data";
import type { EmployeePick } from "@/types";

interface EmployeePickCardProps {
  pick: EmployeePick;
}

export default function EmployeePickCard({ pick }: EmployeePickCardProps) {
  const [flipped, setFlipped] = useState(false);

  const frontText =
    pick.pickType === "drinking"
      ? `Right now ${pick.employeeName} is drinking the ${pick.itemName}.`
      : `Right now ${pick.employeeName} is eating the ${pick.itemName}.`;

  return (
    <div
      className="relative cursor-pointer select-none"
      style={{ perspective: "900px" }}
      onClick={() => setFlipped((f) => !f)}
      onKeyDown={(e) => e.key === "Enter" && setFlipped((f) => !f)}
      tabIndex={0}
      role="button"
      aria-label={flipped ? "Flip back" : "Learn more about this pick"}
    >
      <div
        className="relative grid transition-transform duration-500"
        style={{
          transformStyle: "preserve-3d",
          transform: flipped ? "rotateY(180deg)" : "rotateY(0deg)",
        }}
      >
        {/* Front */}
        <div
          className="col-start-1 row-start-1 rounded p-5 flex flex-col justify-between min-h-[12.5rem]"
          style={{
            backfaceVisibility: "hidden",
            backgroundColor: "var(--color-ink)",
            color: "white",
          }}
        >
          <div>
            <p className="font-heading text-sm font-semibold uppercase tracking-wider mb-2" style={{ color: "var(--color-green)" }}>
              Staff Pick
            </p>
            <p className="text-base leading-snug">{frontText}</p>
            {pick.message && (
              <p className="mt-2 text-sm" style={{ color: "rgba(255,255,255,0.6)" }}>
                &ldquo;{pick.message}&rdquo;
              </p>
            )}
          </div>
          {pick.staffBio && (
            <p className="mt-4 text-xs" style={{ color: "rgba(255,255,255,0.35)" }}>
              Tap to flip →
            </p>
          )}
        </div>

        {/* Back */}
        <div
          className="col-start-1 row-start-1 rounded p-5 flex flex-col justify-center min-h-[12.5rem]"
          style={{
            backfaceVisibility: "hidden",
            transform: "rotateY(180deg)",
            backgroundColor: "var(--color-green-strong)",
            color: "white",
          }}
        >
          <p className="font-heading text-sm font-semibold mb-2">{pick.employeeName}</p>
          <p className="text-sm leading-relaxed">
            {pick.staffBio ?? "Part of the team. Knows good beer."}
          </p>
          <p className="mt-4 text-xs" style={{ color: "rgba(255,255,255,0.6)" }}>
            Tap to flip back →
          </p>
        </div>
      </div>
    </div>
  );
}

/** Staff picks from Sanity. Renders nothing when a location has none. */
export function EmployeePickSection({
  picks,
  locationSlug,
}: {
  picks: EmployeePick[];
  locationSlug: LocationSlug;
}) {
  if (picks.length === 0) return null;
  const drinksHref = `/${locationSlug}-drinks-menu/`;
  return (
    <section className="section-padding" style={{ backgroundColor: "var(--color-warm-white)" }}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <h2 className="font-heading text-2xl font-bold mb-6" style={{ color: "var(--color-ink)" }}>
          Staff Picks
        </h2>
        <div className="grid gap-4 sm:grid-cols-3">
          {picks.map((pick) => (
            <EmployeePickCard key={pick._id} pick={pick} />
          ))}
        </div>
        <p className="mt-4 text-xs" style={{ color: "var(--color-muted)" }}>
          Tap a card to learn more.{" "}
          <Link href={drinksHref} className="underline underline-offset-2">
            See what&apos;s on tap →
          </Link>
        </p>
      </div>
    </section>
  );
}
