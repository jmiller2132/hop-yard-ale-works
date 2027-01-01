import type { DrinkItemSeed } from "./menu-the-falls";

// Appleton drinks added Jan 2027. Not confirmed for The Falls.

const CAN = "Ciders & Seltzers";
const NA = "Non-Alcoholic";

export const APPLETON_CANS: DrinkItemSeed[] = [
  { name: "Mighty Swell Spiked Seltzer — Rotating Flavors", description: "Spiked seltzer. Flavors rotate, so ask your bartender what's available. 5% ABV.", price: "$8", section: CAN, displayOrder: 3 },
  { name: "Carbliss", description: "Ready-to-drink vodka cocktail. Black Raspberry · Cranberry · Lemon Lime · Pineapple. 5% ABV.", price: "$8", section: CAN, displayOrder: 8 },
  { name: "SpikedAde", description: "Vodka-based canned drink. Electric Blue · Electric Red · Electric Green · Electric Orange. 4.5% ABV, zero sugar. 12 oz can.", price: "$8", section: CAN, displayOrder: 9 },
  { name: "Hinterland: Saving Gracie Vienna Lager", description: "Gluten-free Vienna-style lager. Light and crisp with a touch of sweet and toasty. 5.4% ABV. 12 oz can.", price: "$5", section: CAN, tags: ["glutenFree"], displayOrder: 10 },
  { name: "Hinterland: Saving Gracie Juicy IPA", description: "Gluten-free hazy IPA with Galaxy and Lemondrop hops. 5.1% ABV.", price: "$5", section: CAN, tags: ["glutenFree"], displayOrder: 11 },
  { name: "Hinterland: Saving Gracie Sour Berry Ale", description: "Gluten-free sour with strawberries, blueberries, blackberries, and raspberries. 4% ABV.", price: "$5", section: CAN, tags: ["glutenFree"], displayOrder: 12 },
];

export const APPLETON_NA_DRINKS: DrinkItemSeed[] = [
  { name: "Central Waters — Mudpuppy Porter N/A", description: "Non-alcoholic porter. Dark and roasty. Less than 0.5% ABV.", price: "$5", section: NA, displayOrder: 3 },
  { name: "Clausthaler Original", description: "Non-alcoholic German lager. Well-balanced and easy to drink.", price: "$5", section: NA, displayOrder: 4 },
  { name: "House Sodas on Tap", description: "Brewed by us. Orange Ya Glad Soda · Grape Googley-Moogley · Root Brew-Ski. $1 for 5 oz, $3 for 12 oz.", price: "$3", section: NA, displayOrder: 9 },
];
