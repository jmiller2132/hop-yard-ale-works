import Image from "next/image";
import { cn } from "@/lib/cn";
import type { MenuEntry } from "@/types";

const TAG_LABELS: Record<string, string> = {
  vegetarian: "Vegetarian",
  vegan: "Vegan",
  glutenFree: "GF",
};

const TAG_COLORS: Record<string, { bg: string; text: string }> = {
  vegetarian: { bg: "#DCFCE7", text: "#166534" },
  vegan: { bg: "#D1FAE5", text: "#065F46" },
  glutenFree: { bg: "#FEF9C3", text: "#713F12" },
};

interface MenuItemCardProps {
  item: MenuEntry;
  id?: string;
  highlighted?: boolean;
  /** "large" puts the photo across the top; "thumb" tucks a small one beside the text. */
  photoLayout?: "large" | "thumb";
}

export default function MenuItemCard({ item, id, highlighted, photoLayout = "thumb" }: MenuItemCardProps) {
  return (
    <div
      id={id}
      className={cn(
        "overflow-hidden rounded transition-all duration-300",
        highlighted && "ring-2 ring-offset-2"
      )}
      style={{
        backgroundColor: "white",
        border: "1px solid rgba(0,0,0,0.07)",
        borderLeft: "4px solid #E2A21A",
        ...(highlighted
          ? { ringColor: "var(--color-green)", boxShadow: "0 0 0 2px var(--color-green)" }
          : {}),
      }}
    >
      {item.photo && photoLayout === "large" && (
        <div className="relative aspect-[4/3]">
          <Image
            src={item.photo.url}
            alt={item.photo.alt}
            fill
            sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw"
            className="object-cover"
          />
        </div>
      )}
      {/* Header row */}
      <div className="flex items-start justify-between gap-3 p-5">
        {item.photo && photoLayout === "thumb" && (
          <Image
            src={item.photo.url}
            alt={item.photo.alt}
            width={88}
            height={88}
            className="h-[88px] w-[88px] flex-shrink-0 rounded object-cover"
          />
        )}
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3
              className="font-heading text-lg font-semibold leading-tight sm:text-base"
              style={{ color: "var(--color-ink)" }}
            >
              {item.name}
            </h3>
            {item.isFanFavorite && (
              <span
                className="inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium"
                style={{ backgroundColor: "var(--color-green-strong)", color: "white" }}
              >
                Fan Favorite
              </span>
            )}
            {item.isStaffPick && (
              <span
                className="inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium"
                style={{ backgroundColor: "var(--color-gold)", color: "var(--color-ink)" }}
              >
                Staff Pick
              </span>
            )}
          </div>

          {item.description && (
            <p
              className="mt-1.5 text-base leading-relaxed sm:text-sm"
              style={{ color: "var(--color-muted)" }}
            >
              {item.description}
            </p>
          )}

          {/* Dietary tags */}
          {item.tags && item.tags.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {item.tags.map((tag) => {
                const colors = TAG_COLORS[tag];
                return colors ? (
                  <span
                    key={tag}
                    className="inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium"
                    style={{ backgroundColor: colors.bg, color: colors.text }}
                  >
                    {TAG_LABELS[tag] ?? tag}
                  </span>
                ) : null;
              })}
            </div>
          )}
        </div>

        {/* Price */}
        <span
          className="flex-shrink-0 font-mono-brand text-base font-bold"
          style={{ color: "var(--color-ink)" }}
        >
          {item.price}
        </span>
      </div>
    </div>
  );
}
