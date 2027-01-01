import type { Metadata } from "next";
import { getFoodItems, getFoodMenuSettings } from "@/lib/menu";
import { getLocations } from "@/lib/sanity/locations";
import FoodMenuClient from "@/components/menu/FoodMenuClient";
import FoodMenuHero from "@/components/menu/FoodMenuHero";
import StickyOrderBar from "@/components/menu/StickyOrderBar";
import LocationContextBar from "@/components/layout/LocationContextBar";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Menomonee Falls Wood-Fired Pizza Menu",
  description:
    "Wood-fired pizzas at Hop Yard Ale Works in Menomonee Falls, WI. Same food menu as our Appleton taproom. View the full menu and order online.",
};

export default async function TheFallsFoodMenuPage() {
  const [items, settings, locations] = await Promise.all([
    getFoodItems("the-falls"),
    getFoodMenuSettings(),
    getLocations(),
  ]);
  const orderUrl = locations["the-falls"].orderOnlineUrl;

  return (
    <>
      <FoodMenuHero backHref="/the-falls/" backLabel="The Falls" place="Menomonee Falls" pdfUrl={settings.pdfUrl} />

      {/* Location context bar */}
      <LocationContextBar />

      <FoodMenuClient
        items={items}
        settings={settings}
        orderUrl={orderUrl}
        locationName="The Falls"
        drinksHref="/the-falls-drinks-menu/"
      />

      <StickyOrderBar href={orderUrl} locationName="The Falls" />
    </>
  );
}
