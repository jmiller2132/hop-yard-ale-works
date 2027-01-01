import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { sanityClient } from "@/lib/sanity/client";
import { employeePicksQuery } from "@/lib/sanity/queries";
import { addressLines, badgeLocation, hoursRows } from "@/lib/location-data";
import { getLocations } from "@/lib/sanity/locations";
import { locationJsonLd } from "@/lib/structured-data";
import { jsonLdString } from "@/lib/site";
import OpenClosedBadgeLive from "@/components/ui/OpenClosedBadgeLive";
import HoursTable from "@/components/ui/HoursTable";
import WeatherNudge from "@/components/ui/WeatherNudge";
import { EmployeePickSection } from "@/components/ui/EmployeePickCard";
import type { EmployeePick } from "@/types";

export const revalidate = 900;

export const metadata: Metadata = {
  title: "Menomonee Falls Taproom: Craft Beer & Wood-Fired Pizza",
  description:
    "Craft beer and wood-fired pizza at N88W16521 Main St, Menomonee Falls, WI. Hours, menus, directions, private events, and online ordering.",
};

export default async function TheFallsPage() {
  const info = (await getLocations())["the-falls"];

  const picks = await sanityClient
    .fetch<EmployeePick[]>(employeePicksQuery, { slug: "the-falls" })
    .catch(() => [] as EmployeePick[]);

  const orderUrl = info.orderOnlineUrl;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdString(locationJsonLd(info)) }}
      />

      {/* Hero */}
      <section
        className="lg:grid lg:min-h-[70vh] lg:grid-cols-2"
        style={{ backgroundColor: "var(--color-ink)" }}
        aria-label="Menomonee Falls location"
      >
        <div className="flex flex-col justify-end px-4 pb-8 pt-8 sm:px-6 sm:pt-16 lg:px-10 lg:pb-16 lg:pt-28">
          <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-white/50">
            Hop Yard Ale Works
          </p>
          <h1 className="font-display text-5xl sm:text-7xl uppercase leading-[0.9] text-white">
            Menomonee Falls
          </h1>
          <p className="mt-2 text-white/80 text-lg">
            {info.tagline} New to craft beer? We&rsquo;ll help.
          </p>

          <div className="mt-3">
            <OpenClosedBadgeLive location={badgeLocation(info)} />
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/the-falls-food-menu/"
              className="rounded-md px-5 py-3 text-sm font-bold min-h-[48px] flex items-center gap-2 transition-opacity hover:opacity-90"
              style={{ backgroundColor: "white", color: "var(--color-ink)" }}
            >
              Food Menu
            </Link>
            <Link
              href="/the-falls-drinks-menu/"
              className="rounded-md px-5 py-3 text-sm font-bold min-h-[48px] flex items-center gap-2 transition-opacity hover:opacity-90"
              style={{ backgroundColor: "white", color: "var(--color-ink)" }}
            >
              Drinks Menu
            </Link>
            <Link
              href={orderUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-md px-5 py-3 text-sm font-bold min-h-[48px] flex items-center gap-2 transition-opacity hover:opacity-90"
              style={{ backgroundColor: "var(--color-green-strong)", color: "white" }}
            >
              Order Online
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </Link>
          </div>
        </div>
        <div className="relative min-h-[300px] sm:min-h-[420px] lg:min-h-full">
          <Image
            src="/look/falls-exterior.webp"
            alt="Hop Yard Ale Works sign on the brick building in Menomonee Falls"
            fill
            priority
            quality={85}
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover object-[center_42%]"
          />
        </div>
      </section>

      <div className="relative w-full overflow-hidden" style={{ height: "clamp(160px, 32vw, 520px)" }}>
        <Image
          src="/look/falls-wall.webp"
          alt="Painted Hop Yard mark and barrels on the Menomonee Falls wall"
          fill
          sizes="100vw"
          quality={85}
          className="object-cover object-center"
        />
      </div>

      {/* Hours + Address */}
      <section id="hours" className="section-padding scroll-mt-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-3">

            {/* Hours */}
            <div>
              <h2 className="font-heading text-xl font-bold mb-4" style={{ color: "var(--color-ink)" }}>
                Hours
              </h2>
              <HoursTable rows={hoursRows(info)} holidays={info.holidays} />
              <p className="mt-3 text-base leading-relaxed sm:text-sm" style={{ color: "var(--color-muted)" }}>
                {info.kitchenNote} Hours subject to change on holidays.
              </p>
              <WeatherNudge locationSlug="the-falls" drinksHref="/the-falls-drinks-menu/" />
            </div>

            {/* Find Us */}
            <div>
              <h2 className="font-heading text-xl font-bold mb-4" style={{ color: "var(--color-ink)" }}>
                Find Us
              </h2>
              <address className="not-italic text-base leading-relaxed sm:text-sm" style={{ color: "var(--color-ink)" }}>
                {addressLines(info)[0]}<br />
                {addressLines(info)[1]}
              </address>
              <p className="mt-4">
                <a
                  href={info.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-md px-4 py-2 text-sm font-semibold min-h-[44px]"
                  style={{ backgroundColor: "var(--color-green-strong)", color: "white" }}
                >
                  Get directions
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                    <path d="M7 17L17 7M17 7H7M17 7v10" />
                  </svg>
                </a>
              </p>
            </div>

            {/* What to expect */}
            <div className="sm:col-span-2 lg:col-auto">
              <h2 className="font-heading text-xl font-bold mb-4" style={{ color: "var(--color-ink)" }}>
                What to Expect
              </h2>
              <div className="space-y-2 text-base leading-relaxed sm:text-sm" style={{ color: "var(--color-ink)" }}>
                <p>
                  A relaxed taproom in the heart of Menomonee Falls. Come for a pint and
                  some wood-fired pizza — evenings Tuesday through Thursday, all day Friday and Saturday, and Sunday until 4.
                </p>
                <p>
                  New to craft beer? The bar is happy to walk you through what&rsquo;s on.
                  No wrong answers.
                </p>
              </div>
            </div>

          </div>
        </div>
      </section>

      <EmployeePickSection picks={picks} locationSlug="the-falls" />

      {/* Private Events */}
      <section
        className="section-padding"
        style={{ backgroundColor: "var(--color-ink)", color: "white" }}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid gap-10 lg:grid-cols-2 items-center">
            <div>
              <p className="font-heading text-sm font-semibold uppercase tracking-widest mb-3" style={{ color: "var(--color-green)" }}>
                Private Events
              </p>
              <h2 className="font-heading text-3xl font-bold text-white sm:text-4xl">
                Host Your Event at The Falls
              </h2>
              <p className="mt-4 text-base leading-relaxed" style={{ color: "rgba(255,255,255,0.75)" }}>
                The Falls has space for private gatherings — full bar service, wood-fired
                pizza, and a great atmosphere. Available any day we&rsquo;re open, with a
                contract required to reserve.
              </p>
              <ul className="mt-5 space-y-2">
                  {/* TODO: confirm with owner — guest capacity for private events */}
                {["Full bar service included", "Pizza menu available", "Any day we're open"].map((item) => (
                  <li key={item} className="flex items-center gap-2 text-sm" style={{ color: "rgba(255,255,255,0.75)" }}>
                    <span style={{ color: "var(--color-green)" }}>✓</span>
                    {item}
                  </li>
                ))}
              </ul>
              <div className="mt-8">
                <Link
                  href="/contact/?subject=private-event&location=the-falls"
                  className="inline-flex items-center rounded-full px-6 py-3 text-sm font-semibold min-h-[44px] transition-opacity hover:opacity-90"
                  style={{ backgroundColor: "var(--color-green-strong)", color: "white" }}
                >
                  Get in Touch
                </Link>
              </div>
            </div>
            <div
              className="rounded p-8 text-center"
              style={{ backgroundColor: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)" }}
            >
              <p className="text-lg font-heading font-semibold text-white">
                Interested in hosting?
              </p>
              <p className="mt-2 text-sm" style={{ color: "rgba(255,255,255,0.55)" }}>
                Email us at{" "}
                <a
                  href="mailto:hopyardthefalls@gmail.com"
                  className="underline underline-offset-2 hover:opacity-70 transition-opacity text-white"
                >
                  hopyardthefalls@gmail.com
                </a>
                {" "}or use the contact form.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Quick links */}
      <section className="pb-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid gap-4 sm:grid-cols-3">
            <Link
              href="/the-falls-food-menu/"
              className="flex flex-col p-6 transition-opacity hover:opacity-90"
              style={{ backgroundColor: "#E2A21A", color: "#231F20" }}
            >
              <span className="font-display text-3xl uppercase leading-[0.9]">Food Menu</span>
              <span className="mt-2 text-sm">Specialty pies, BYO, dessert →</span>
            </Link>
            <Link
              href="/the-falls-drinks-menu/"
              className="flex flex-col p-6 transition-opacity hover:opacity-90"
              style={{ backgroundColor: "#2F6B32", color: "#F5F2EE" }}
            >
              <span className="font-display text-3xl uppercase leading-[0.9]">Drinks Menu</span>
              <span className="mt-2 text-sm">On tap, wine, ciders, NA →</span>
            </Link>
            <Link
              href="/events/"
              className="flex flex-col p-6 transition-opacity hover:opacity-90"
              style={{ backgroundColor: "#E36B2C", color: "#231F20" }}
            >
              <span className="font-display text-3xl uppercase leading-[0.9]">Events</span>
              <span className="mt-2 text-sm">Live music, tap releases →</span>
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
