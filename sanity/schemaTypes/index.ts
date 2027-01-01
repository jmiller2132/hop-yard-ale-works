import { locationSchema } from "./location";
import { menuItemSchema } from "./menuItem";
import { employeePickSchema } from "./employeePick";
import { eventSchema } from "./event";
import { taproomPhotoSchema } from "./taproomPhoto";
import { seasonalThemeSchema } from "./seasonalTheme";
import { globalConfigSchema } from "./globalConfig";
import { faqSchema } from "./faq";
import { foodMenuSchema } from "./foodMenu";
import { tapRushBoardSchema } from "./tapRushBoard";

export const schemaTypes = [
  locationSchema,
  menuItemSchema,
  foodMenuSchema,
  employeePickSchema,
  eventSchema,
  taproomPhotoSchema,
  seasonalThemeSchema,
  globalConfigSchema,
  faqSchema,
  tapRushBoardSchema,
];
