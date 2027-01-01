// Brings Sanity in line with the website (Dec 2026): seven-day hours, one shared
// food menu, current pizzas, corrected dietary tags and FAQs, taproom photos.
//
// Preview:  npx sanity exec scripts/update-sanity-content.mts
// Apply:    npx sanity login
//           npx sanity exec scripts/update-sanity-content.mts --with-user-token -- --apply
//
// Nothing is deleted. Retired items are hidden, and every document that changes is
// saved to sanity-backup-<time>.json first.
//
// Applied to production on 2027-01-01. It refuses to run again, because that would
// overwrite edits made in the Studio since.

import { createReadStream, writeFileSync } from "node:fs";
import { getCliClient } from "sanity/cli";
import { APPLETON_CIDERS_SELTZERS, APPLETON_FOOD_MENU, APPLETON_NA, APPLETON_NA_WINE, APPLETON_WINE_MENU } from "../src/data/menu-appleton";
import { FALLS_CIDERS_SELTZERS, FALLS_NA, FALLS_NA_WINE, FALLS_WINE_MENU } from "../src/data/menu-the-falls";
import { DEFAULT_FOOD_MENU } from "../src/data/food-menu";
import { LOCATIONS, badgeLocation, type LocationSlug } from "../src/lib/location-data";

type Doc = { _id: string; _type: string; [key: string]: unknown };

const APPLY = process.argv.includes("--apply");
const client = getCliClient({ apiVersion: "2024-01-01", useCdn: false });

const slugId = (s: string) =>
  s.normalize("NFD").replace(/[\u0300-\u036f']/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const locationRefs = (...slugs: LocationSlug[]) =>
  slugs.map((s) => ({ _type: "reference", _key: s, _ref: `location-${s}` }));

const RETIRED_PIZZAS = [
  "Watermelon Sugar Pie",
  "Should'a Been a Cowboy",
  "Catalina Wine Mixer",
  "Cheeseburger in Paradise",
  "The Italian Job",
  "Big Bang-Bang Theory",
];

// Sample staff picks written while the site was being built, not real quotes.
const SAMPLE_PICKS = ["devon", "jeff", "shandi"].map((n) => `ep-appleton-${n}`).concat(
  ["paris", "riley", "dave"].map((n) => `ep-falls-${n}`)
);

const FAQ_FIXES: Record<string, (answer: string) => string> = {
  "faq-drinks-08": () =>
    "We have some ready-to-drink (RTD) canned cocktails, along with beer, wine, cider, and seltzer.",
  "faq-hours-01": (a) =>
    a.replace("check our Events page for closures and early-close notices.", "check our Appleton and Menomonee Falls pages for closures and special hours."),
  "faq-hours-02": (a) => a.replace("Check the Events page for the latest", "Check our Appleton and Menomonee Falls pages for the latest"),
};

const PHOTOS: [file: string, caption: string, location: LocationSlug][] = [
  ["appleton-bar-overview.jpg", "The bar in Appleton", "appleton"],
  ["appleton-oven-fire.jpg", "The wood-fired oven in Appleton", "appleton"],
  ["appleton-pizza-screen.jpg", "Pizza and beer on the bar", "appleton"],
  ["appleton-taps-wide.jpg", "Tap handles in Appleton", "appleton"],
  ["appleton-cheers-wall.jpg", "The Cheers wall in Appleton", "appleton"],
  ["appleton-patio-orange.jpg", "The Appleton patio", "appleton"],
  ["appleton-mural.jpg", "The mural on the Appleton building", "appleton"],
  ["appleton-tanks.webp", "Barrels in the Appleton brewhouse", "appleton"],
  ["falls-exterior.webp", "Our sign in Menomonee Falls", "the-falls"],
  ["falls-taps.webp", "The tap wall in Menomonee Falls", "the-falls"],
  ["falls-letters.webp", "Lit Hop Yard letters in Menomonee Falls", "the-falls"],
  ["falls-wall.webp", "Painted mark and barrels in Menomonee Falls", "the-falls"],
];

async function main() {
  const existing = await client.fetch<Doc[]>(
    `*[_type in ["location","menuItem","employeePick","faq","foodMenu","taproomPhoto"] && !(_id in path("drafts.**"))]`
  );
  if (existing.some((d) => d._id === "foodMenu")) {
    return console.log("Already applied. Edit content in the Studio instead.");
  }
  const drafts = await client.fetch<Doc[]>(`*[_id in path("drafts.**")]`);
  const byId = new Map(existing.map((d) => [d._id, d]));

  const patches: { id: string; set: Record<string, unknown>; unset?: string[] }[] = [];
  const creates: Doc[] = [];

  /** Queue only the fields that differ. */
  const change = (id: string, set: Record<string, unknown>, unset: string[] = []) => {
    const doc = byId.get(id);
    if (!doc) return console.warn(`  ! ${id} not found, skipped`);
    const diff = Object.fromEntries(
      Object.entries(set).filter(([k, v]) => JSON.stringify(doc[k]) !== JSON.stringify(v))
    );
    const drop = unset.filter((k) => doc[k] !== undefined);
    if (Object.keys(diff).length || drop.length) patches.push({ id, set: diff, unset: drop });
  };

  // ── Locations ──
  for (const slug of Object.keys(LOCATIONS) as LocationSlug[]) {
    const info = LOCATIONS[slug];
    const id = `location-${slug}`;
    const current = (byId.get(id)?.holidayOverrides ?? []) as { date?: string }[];
    change(
      id,
      {
        hours: (badgeLocation(info).hours ?? []).map((h) => ({
          _type: "dayHours",
          _key: h.day.slice(0, 3).toLowerCase(),
          day: h.day,
          isClosed: h.isClosed,
          ...(h.isClosed ? {} : { open: h.open, close: h.close }),
        })),
        kitchenNote: byId.get(id)?.kitchenNote ?? info.kitchenNote,
        holidayOverrides: [
          ...current,
          ...info.holidays
            .filter((h) => !current.some((c) => c.date === h.date))
            .map((h) => ({ _type: "holiday", _key: h.date, date: h.date, label: h.label })),
        ],
      },
      ["sundayHours"]
    );
  }

  // ── Menu ──
  const items = existing.filter((d) => d._type === "menuItem");
  const findItem = (name: string, menuType: string, slug: LocationSlug) =>
    items.find(
      (d) =>
        d.name === name &&
        d.menuType === menuType &&
        ((d.location as { _ref?: string } | undefined)?._ref === `location-${slug}` ||
          (d.locations as { _ref: string }[] | undefined)?.some((l) => l._ref === `location-${slug}`))
    );

  APPLETON_FOOD_MENU.forEach((item) => {
    const doc = findItem(item.name, "food", "appleton");
    const fields = {
      section: item.section,
      displayOrder: item.displayOrder,
      tags: item.tags,
      locations: locationRefs("appleton", "the-falls"),
    };
    if (doc) change(doc._id, fields, ["location"]);
    else
      creates.push({
        _id: `menu-food-${slugId(item.name)}`,
        _type: "menuItem",
        name: item.name,
        description: item.description,
        price: item.price,
        menuType: "food",
        isActive: true,
        ...fields,
      });
  });
  for (const name of RETIRED_PIZZAS) {
    const doc = findItem(name, "food", "appleton");
    if (doc) change(doc._id, { isActive: false, locations: locationRefs("appleton", "the-falls") }, ["location"]);
  }

  const drinks: [LocationSlug, "wine" | "cider" | "na", { name: string; description: string; price: string; location?: string }[]][] = [
    ["appleton", "wine", APPLETON_WINE_MENU],
    ["appleton", "cider", APPLETON_CIDERS_SELTZERS],
    ["appleton", "na", [...APPLETON_NA, ...APPLETON_NA_WINE]],
    ["the-falls", "wine", FALLS_WINE_MENU],
    ["the-falls", "cider", FALLS_CIDERS_SELTZERS],
    ["the-falls", "na", [...FALLS_NA, ...FALLS_NA_WINE]],
  ];
  for (const [slug, menuType, list] of drinks) {
    for (const item of list) {
      const doc = findItem(item.name, menuType, slug);
      if (!doc) {
        // Only the generic NA wines are on the site but missing from Sanity.
        const _id = `menu-${menuType}-${slugId(item.name)}`;
        const queued = creates.find((c) => c._id === _id);
        if (queued) (queued.locations as unknown[]).push(...locationRefs(slug));
        else if (menuType !== "na") console.warn(`  ! ${slug} ${menuType} "${item.name}" not found, skipped`);
        else
          creates.push({
            _id,
            _type: "menuItem",
            name: item.name,
            description: item.description,
            price: item.price,
            menuType,
            section: "Non-Alcoholic",
            displayOrder: 50,
            isActive: true,
            locations: locationRefs(slug),
          });
        continue;
      }
      change(
        doc._id,
        { locations: doc.locations ?? locationRefs(slug), ...(item.location ? { origin: item.location } : {}) },
        ["location"]
      );
    }
  }

  // ── Food menu settings ──
  if (!byId.has("foodMenu")) {
    const { volume, creationsNote, toppingGroups, upgrades } = DEFAULT_FOOD_MENU;
    creates.push({
      _id: "foodMenu",
      _type: "foodMenu",
      volume,
      creationsNote,
      toppingGroups: toppingGroups.map((g) => ({
        _type: "toppingGroup",
        _key: slugId(g.title),
        ...g,
        toppings: g.toppings.map((t) => ({ _type: "topping", _key: slugId(t.name), ...t })),
      })),
      upgrades: upgrades.map((u) => ({ _type: "upgrade", _key: slugId(u.label), ...u })),
    });
  }

  // ── Staff picks, FAQs ──
  for (const id of SAMPLE_PICKS) if (byId.has(id)) change(id, { isActive: false });
  for (const [id, fix] of Object.entries(FAQ_FIXES)) {
    const answer = byId.get(id)?.answer;
    if (typeof answer === "string") change(id, { answer: fix(answer) });
  }

  // ── Photos page ──
  const photos = PHOTOS.filter(([file]) => !byId.has(`photo-${slugId(file)}`));

  // ── Report ──
  const label = (id: string) => {
    const d = byId.get(id);
    return `${d?._type} "${d?.name ?? d?.question ?? d?.employeeName ?? id}"`;
  };
  console.log(`\n${patches.length} documents to change:`);
  for (const p of patches) {
    const parts = Object.entries(p.set).map(([k, v]) => {
      const text = JSON.stringify(v);
      return k === "locations" ? "locations" : text.length > 90 ? `${k} (rewritten)` : `${k}: ${JSON.stringify(byId.get(p.id)?.[k]) ?? "—"} → ${text}`;
    });
    console.log(`  ${label(p.id)}: ${[...parts, ...(p.unset ?? []).map((k) => `remove old "${k}"`)].join("; ")}`);
  }
  console.log(`\n${creates.length} documents to create:`);
  for (const c of creates) console.log(`  ${c._type} "${c.name ?? c._id}" ${c.price ?? ""}`);
  console.log(`\n${photos.length} photos to upload:`);
  for (const [file, caption] of photos) console.log(`  ${file}: ${caption}`);

  // A draft gets the same change as its published version, so publishing it later
  // can't undo this. Stop if the draft has its own edits to those fields.
  const clashing: string[] = [];
  for (const p of [...patches]) {
    const draft = drafts.find((d) => d._id === `drafts.${p.id}`);
    if (!draft) continue;
    const fields = [...Object.keys(p.set), ...(p.unset ?? [])];
    const edited = fields.some((k) => JSON.stringify(draft[k]) !== JSON.stringify(byId.get(p.id)?.[k]));
    if (edited) clashing.push(draft._id);
    else {
      byId.set(draft._id, draft);
      patches.push({ ...p, id: draft._id });
      console.log(`\nAlso updating the unpublished draft of ${label(draft._id)}`);
    }
  }
  if (clashing.length) {
    console.log(`\nThese unpublished drafts have their own edits to the same fields:\n  ${clashing.join("\n  ")}`);
  }
  if (!APPLY) return console.log("\nPreview only. Nothing was changed.");
  if (clashing.length) throw new Error("Publish or discard those drafts first, then run this again.");

  // ── Apply ──
  const backup = `sanity-backup-${new Date().toISOString().replace(/[:.]/g, "-")}.json`;
  writeFileSync(backup, JSON.stringify(patches.map((p) => byId.get(p.id)), null, 2));
  console.log(`\nSaved the current versions to ${backup}`);

  const tx = client.transaction();
  for (const p of patches) {
    tx.patch(p.id, (patch) => {
      const withRevision = patch.ifRevisionId(byId.get(p.id)!._rev as string).set(p.set);
      return p.unset?.length ? withRevision.unset(p.unset) : withRevision;
    });
  }
  for (const c of creates) tx.createIfNotExists(c);
  await tx.commit();
  console.log("Content updated.");

  for (const [index, [file, caption, slug]] of photos.entries()) {
    const asset = await client.assets.upload("image", createReadStream(`public/look/${file}`), { filename: file });
    await client.createIfNotExists({
      _id: `photo-${slugId(file)}`,
      _type: "taproomPhoto",
      image: { _type: "image", asset: { _type: "reference", _ref: asset._id } },
      caption,
      location: { _type: "reference", _ref: `location-${slug}` },
      featured: false,
      displayOrder: index + 1,
    });
    console.log(`Uploaded ${file}`);
  }
  console.log("Done.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
