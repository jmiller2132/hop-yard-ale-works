"use client";

import { createContext, useContext, type ReactNode } from "react";
import { LOCATIONS, type Locations } from "@/lib/location-data";

const LocationsContext = createContext<Locations>(LOCATIONS);

/** Shares the hours, addresses and links from Sanity with client components. */
export default function LocationsProvider({
  locations,
  children,
}: {
  locations: Locations;
  children: ReactNode;
}) {
  return <LocationsContext value={locations}>{children}</LocationsContext>;
}

export function useLocations(): Locations {
  return useContext(LocationsContext);
}
