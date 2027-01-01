import { cache } from "react";
import { sanityClient, urlFor } from "@/lib/sanity/client";
import { foodMenuQuery, menuItemsQuery } from "@/lib/sanity/queries";
import { APPLETON_CIDERS_SELTZERS, APPLETON_FOOD_MENU, APPLETON_NA, APPLETON_NA_WINE, APPLETON_WINE_MENU } from "@/data/menu-appleton";
import { FALLS_CIDERS_SELTZERS, FALLS_NA, FALLS_NA_WINE, FALLS_WINE_MENU } from "@/data/menu-the-falls";
import { APPLETON_CANS, APPLETON_NA_DRINKS } from "@/data/menu-appleton-drinks";
import { DEFAULT_FOOD_MENU } from "@/data/food-menu";
import type { LocationSlug } from "@/lib/location-data";
import type { FoodMenuSettings, MenuEntry, MenuItem, ToppingGroup } from "@/types";

// Menus come from Sanity. src/data holds a copy that is only used when Sanity
// can't be reached or has no items assigned to the location yet.

type MenuType = MenuItem["menuType"];

const inOrder = <T extends { displayOrder: number }>(...lists: T[][]): T[] =>
  lists.flat().sort((a, b) => a.displayOrder - b.displayOrder);

const FALLBACK: Record<LocationSlug, Record<MenuType, Omit<MenuEntry, "id">[]>> = {
  appleton: {
    food: APPLETON_FOOD_MENU,
    wine: APPLETON_WINE_MENU.map(({ location, ...i }) => ({ ...i, origin: location })),
    cider: inOrder(APPLETON_CIDERS_SELTZERS, APPLETON_CANS),
    na: [...inOrder(APPLETON_NA, APPLETON_NA_DRINKS), ...APPLETON_NA_WINE.map(({ location, ...i }) => ({ ...i, origin: location }))],
  },
  "the-falls": {
    food: APPLETON_FOOD_MENU,
    wine: FALLS_WINE_MENU.map(({ location, ...i }) => ({ ...i, origin: location })),
    cider: FALLS_CIDERS_SELTZERS,
    na: [...FALLS_NA, ...FALLS_NA_WINE.map(({ location, ...i }) => ({ ...i, origin: location }))],
  },
};

function toEntry(item: MenuItem): MenuEntry {
  const photo = item.photo?.asset ? item.photo : null;
  return {
    id: item._id,
    name: item.name,
    description: item.description ?? "",
    price: item.price ?? "",
    section: item.section ?? "",
    origin: item.origin ?? undefined,
    tags: item.tags ?? [],
    isFanFavorite: item.isFanFavorite ?? false,
    isStaffPick: item.isStaffPick ?? false,
    photo: photo
      ? {
          url: urlFor(photo).width(960).height(720).fit("crop").auto("format").url(),
          alt: photo.alt || item.name,
        }
      : undefined,
  };
}

async function getItems(slug: LocationSlug, menuTypes: MenuType[]) {
  const docs = await sanityClient
    .fetch<MenuItem[]>(menuItemsQuery, { slug, menuTypes })
    .catch((err) => {
      console.error(`[Sanity] Could not load the ${slug} menu, using the built-in copy.`, err);
      return [];
    });
  return (type: MenuType): MenuEntry[] => {
    if (docs.length > 0) return docs.filter((d) => d.menuType === type).map(toEntry);
    return FALLBACK[slug][type].map((i) => ({ ...i, id: `${type}-${i.name}` }));
  };
}

export async function getFoodItems(slug: LocationSlug): Promise<MenuEntry[]> {
  return (await getItems(slug, ["food"]))("food");
}

export async function getDrinkItems(slug: LocationSlug) {
  const items = await getItems(slug, ["wine", "cider", "na"]);
  return { wine: items("wine"), cider: items("cider"), na: items("na") };
}

export const getFoodMenuSettings = cache(async (): Promise<FoodMenuSettings> => {
  const doc = await sanityClient
    .fetch<Partial<FoodMenuSettings> | null>(foodMenuQuery)
    .catch(() => null);
  if (!doc) return DEFAULT_FOOD_MENU;
  const toppingGroups = (doc.toppingGroups ?? []).filter(
    (g): g is ToppingGroup => Boolean(g?.title && g.toppings?.length)
  );
  return {
    volume: doc.volume ?? null,
    creationsNote: doc.creationsNote ?? null,
    pdfUrl: doc.pdfUrl ?? null,
    toppingGroups,
    upgrades: doc.upgrades ?? [],
  };
});
