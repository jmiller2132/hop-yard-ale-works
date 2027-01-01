import { groq } from "next-sanity";

export const upcomingEventsQuery = groq`
  *[_type == "event" && isActive == true && date >= $now] | order(date asc) [$start...$end] {
    _id,
    title,
    date,
    time,
    category,
    location-> { name, slug },
    description,
    isRecurring,
    recurrenceNote,
    requiresTicket,
    ticketUrl,
    externalUrl,
    artistLinks[] { label, url }
  }
`;

export const upcomingEventsByLocationQuery = groq`
  *[_type == "event" && isActive == true && date >= $now && location._ref == $locationId] | order(date asc) [0...3] {
    _id,
    title,
    date,
    time,
    description,
    isRecurring,
    recurrenceNote,
    requiresTicket,
    ticketUrl
  }
`;

export const taproomPhotosQuery = groq`
  *[_type == "taproomPhoto"] | order(featured desc, displayOrder asc, _createdAt desc) [0...24] {
    _id,
    image,
    caption,
    location-> { name, slug },
    featured
  }
`;

export const taproomPhotosByLocationQuery = groq`
  *[_type == "taproomPhoto" && location._ref == $locationId] | order(featured desc, displayOrder asc, _createdAt desc) [0...24] {
    _id,
    image,
    caption,
    featured
  }
`;

export const faqsByCategoryQuery = groq`
  *[_type == "faq" && category in $categories && defined(_type)] | order(category asc) {
    _id,
    question,
    answer,
    category,
    location-> { name, slug }
  }
`;

export const liveMusicTodayQuery = groq`
  count(*[
    _type == "event" &&
    isActive == true &&
    category == "Live Music" &&
    date == $today &&
    location->slug.current == $locationSlug
  ])
`;

export const globalConfigQuery = groq`
  *[_type == "globalConfig"][0] {
    siteName,
    footerMessages[] { text },
    globalBanner { text, isActive, linkUrl }
  }
`;

/** The switched-on theme, if today falls inside its dates (blank dates = no limit). */
export const activeSeasonalThemeQuery = groq`
  *[_type == "seasonalTheme" && isActive == true
    && (!defined(startDate) || startDate <= $today)
    && (!defined(endDate) || endDate >= $today)] | order(startDate desc) [0] {
    name,
    badgeText,
    bannerMessage,
    bannerLinkUrl,
    logoOverride,
    accentPalette,
    startDate,
    endDate,
    isActive
  }
`;

export const locationsQuery = groq`
  *[_type == "location"] {
    slug,
    address,
    googleMapsUrl,
    orderOnlineUrl,
    tagline,
    kitchenNote,
    hours[] { day, open, close, isClosed },
    sundayHours { open, close, isClosed },
    holidayOverrides[] { date, label, open, close, hoursNote }
  }
`;

export const chatFaqsQuery = groq`
  *[_type == "faq"] { _id, question, answer, chatKeywords }
`;

export const employeePicksQuery = groq`
  *[_type == "employeePick" && isActive == true && location->slug.current == $slug] | order(employeeName asc) {
    _id,
    employeeName,
    staffBio,
    pickType,
    itemName,
    message
  }
`;

/**
 * Menu items assigned with the "locations" field. Items that only have the older
 * single "location" reference are skipped until scripts/update-sanity-content.mts
 * converts them.
 */
export const menuItemsQuery = groq`
  *[_type == "menuItem" && isActive != false && menuType in $menuTypes
    && $slug in locations[]->slug.current]
    | order(coalesce(displayOrder, 999) asc, name asc) {
    _id,
    name,
    description,
    price,
    menuType,
    section,
    origin,
    tags,
    isFanFavorite,
    isStaffPick,
    photo { ..., alt }
  }
`;

export const foodMenuQuery = groq`
  *[_type == "foodMenu"][0] {
    volume,
    creationsNote,
    "pdfUrl": pdf.asset->url,
    toppingGroups[] {
      title,
      note,
      toppings[] { name, vegetarian, vegan, glutenFree, isRecommendedBase }
    },
    upgrades[] { label, price, note, highlightFor }
  }
`;
