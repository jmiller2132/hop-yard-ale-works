import type { Metadata } from "next";
import { getFoodItems, getFoodMenuSettings } from "@/lib/menu";
import { getLocations } from "@/lib/sanity/locations";
import FoodMenuClient from "@/components/menu/FoodMenuClient";
import FoodMenuHero from "@/components/menu/FoodMenuHero";
import StickyOrderBar from "@/components/menu/StickyOrderBar";
import LocationContextBar from "@/components/layout/LocationContextBar";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Appleton Wood-Fired Pizza Menu",
  description:
    "Wood-fired pizzas crafted to pair perfectly with craft beer. View the full food menu at Hop Yard Ale Works in Appleton, WI, and order online.",
};

export default async function AppletonFoodMenuPage() {
  const [items, settings, locations] = await Promise.all([
    getFoodItems("appleton"),
    getFoodMenuSettings(),
    getLocations(),
  ]);
  const orderUrl = locations["appleton"].orderOnlineUrl;

  return (
    <>
      <FoodMenuHero backHref="/appleton/" backLabel="Appleton" place="Appleton" pdfUrl={settings.pdfUrl} />

      {/* Location context bar */}
      <LocationContextBar />

      {/* Menu with sub-nav, filters, and content */}
      <FoodMenuClient
        items={items}
        settings={settings}
        orderUrl={orderUrl}
        locationName="Appleton"
        drinksHref="/appleton-drinks-menu/"
      />

      {/* Mobile sticky order bar */}
      <StickyOrderBar href={orderUrl} locationName="Appleton" />
    </>
  );
}
