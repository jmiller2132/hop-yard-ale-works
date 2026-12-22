import HopMan from "@/components/ui/HopMan";

// Only quotes with a verifiable, credited source belong here.
// Split where Hop Man stands, the way he splits HOP and YARD in the logo.
const QUOTE = {
  before: "Without question the greatest invention in the history of mankind is beer…",
  after: "the wheel does not go nearly as well with pizza.",
  attribution: "Dave Barry",
};

export default function QuoteBanner() {
  return (
    <section
      className="relative z-10 px-6 pb-12 text-center md:pb-14"
      style={{ backgroundColor: "var(--color-warm-white)" }}
      aria-label="Quote"
    >
      <blockquote
        className="mx-auto grid max-w-6xl items-center gap-y-6 font-heading text-2xl italic leading-snug md:grid-cols-[1fr_auto_1fr] md:gap-x-10 lg:gap-x-16 lg:text-3xl lg:leading-snug"
        style={{ color: "var(--color-green-text)" }}
      >
        {/* His hat breaks the edge of the section above */}
        <HopMan className="mx-auto -mt-12 w-32 md:order-2 md:-mt-16 md:w-44 lg:w-52" />
        <p className="mx-auto max-w-sm md:order-1 md:mr-0 md:text-right">&ldquo;{QUOTE.before}</p>
        <div className="mx-auto max-w-sm md:order-3 md:ml-0 md:text-left">
          <p>{QUOTE.after}&rdquo;</p>
          <footer
            className="mt-3 font-sans text-sm not-italic"
            style={{ color: "var(--color-muted)" }}
          >
            — {QUOTE.attribution}
          </footer>
        </div>
      </blockquote>
    </section>
  );
}
