import { cache } from "react";
import { sanityClient } from "@/lib/sanity/client";
import { locationsQuery } from "@/lib/sanity/queries";
import { resolveLocations, type CmsLocation, type Locations } from "@/lib/location-data";

/** Both locations as edited in Sanity, with built-in values filling any gaps. */
export const getLocations = cache(async (): Promise<Locations> => {
  const docs = await sanityClient.fetch<CmsLocation[]>(locationsQuery).catch((err) => {
    console.error("[Sanity] Could not load locations, using built-in values.", err);
    return [];
  });
  return resolveLocations(docs);
});
