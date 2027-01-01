import type { SanityImageSource } from "@sanity/image-url";

// Exported for use with urlFor()
export type { SanityImageSource };

export interface SanityImage {
  _type: "image";
  asset: {
    _ref: string;
    _type: "reference";
  };
  hotspot?: { x: number; y: number; height: number; width: number };
  crop?: { top: number; bottom: number; left: number; right: number };
}

export interface Location {
  _id: string;
  name: string;
  slug: { current: string };
  address: string;
  phone: string;
  googleMapsUrl: string;
  orderOnlineUrl: string;
  tagline: string;
  kitchenNote?: string;
  hours: DayHours[];
  sundayHours?: { open: string; close: string; isClosed: boolean };
  holidayOverrides?: HolidayOverride[];
}

export interface DayHours {
  day: string;
  open: string;
  close: string;
  isClosed: boolean;
}

export interface HolidayOverride {
  date: string;
  label: string;
  hoursNote?: string | null;
  /** Special hours, e.g. "11:00 AM". Closed all day unless both are set. */
  open?: string | null;
  close?: string | null;
}

export interface SeasonalTheme {
  name: string;
  badgeText?: string;
  bannerMessage?: string;
  bannerLinkUrl?: string;
  logoOverride?: SanityImage;
  accentPalette:
    | "default"
    | "stPatricks"
    | "summerBright"
    | "fourthOfJuly"
    | "oktoberfest"
    | "halloween"
    | "christmas";
  startDate?: string;
  endDate?: string;
  isActive: boolean;
}

export interface GlobalConfig {
  siteName: string;
  footerMessages: { text: string }[];
  globalBanner?: { text: string; isActive: boolean; linkUrl?: string };
}

export interface EmployeePick {
  _id: string;
  employeeName: string;
  staffBio?: string;
  pickType: "drinking" | "eating";
  itemName: string;
  message?: string;
}

export interface Event {
  _id: string;
  title: string;
  date: string;
  time?: string;
  location?: { name: string; slug: { current: string } };
  description: string;
  isRecurring: boolean;
  recurrenceNote?: string;
  requiresTicket: boolean;
  ticketUrl?: string;
  externalUrl?: string;
  artistLinks?: { label: string; url: string }[];
  category?: string;
  isPlaceholder?: boolean;
}

export interface TaproomPhoto {
  _id: string;
  image: SanityImage;
  caption?: string;
  location?: { name: string; slug: { current: string } };
  featured: boolean;
}

/** A menuItem document as stored in Sanity. */
export interface MenuItem {
  _id: string;
  name: string;
  description?: string | null;
  price?: string | null;
  menuType: "food" | "wine" | "cider" | "na";
  section?: string | null;
  origin?: string | null;
  tags?: string[] | null;
  isFanFavorite?: boolean | null;
  isStaffPick?: boolean | null;
  photo?: (SanityImage & { alt?: string | null }) | null;
}

/** A menu item ready to render. */
export interface MenuEntry {
  id: string;
  name: string;
  description: string;
  price: string;
  section: string;
  /** Where a wine is from. */
  origin?: string;
  tags?: string[];
  isFanFavorite?: boolean;
  isStaffPick?: boolean;
  photo?: { url: string; alt: string };
}

export interface Topping {
  name: string;
  vegetarian?: boolean | null;
  vegan?: boolean | null;
  glutenFree?: boolean | null;
  isRecommendedBase?: boolean | null;
}

export interface ToppingGroup {
  title: string;
  note?: string | null;
  toppings: Topping[];
}

export interface FoodMenuSettings {
  volume: string | null;
  creationsNote: string | null;
  pdfUrl: string | null;
  toppingGroups: ToppingGroup[];
  upgrades: {
    label: string;
    price?: string | null;
    note?: string | null;
    highlightFor?: string | null;
  }[];
}

export interface FAQ {
  _id: string;
  question: string;
  answer: string;
  category: "hours" | "visit" | "food" | "drinks" | "events" | "contact" | "general";
  location?: { name: string; slug: { current: string } };
  chatKeywords?: string[] | null;
}

export interface OpenClosedStatus {
  isOpen: boolean;
  label: string;
}
