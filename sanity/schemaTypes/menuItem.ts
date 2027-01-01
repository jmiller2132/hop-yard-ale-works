import { defineArrayMember, defineField, defineType } from "sanity";

const SECTIONS: Record<string, string[]> = {
  food: ["Our Creations", "The Basics", "Build Your Own", "Snacks", "Dessert"],
  wine: ["Red", "White", "Bubbles"],
  cider: ["Ciders & Seltzers"],
  na: ["Non-Alcoholic"],
};

export const menuItemSchema = defineType({
  name: "menuItem",
  title: "Menu item",
  type: "document",
  fields: [
    defineField({ name: "name", title: "Name", type: "string", validation: (r) => r.required() }),
    defineField({ name: "isActive", title: "On the menu", type: "boolean", initialValue: true, description: "Turn off to hide an item without deleting it. Items that are off move to the Off the menu list." }),
    defineField({ name: "price", title: "Price", type: "string", description: 'As it should appear, e.g. "$17" or "$12 G · $46 B".', validation: (r) => r.required().warning("No price will show on the menu") }),
    defineField({ name: "description", title: "Description", type: "text", rows: 3, description: 'For pizzas, list the ingredients separated by " · ".' }),
    defineField({
      name: "photo",
      title: "Photo (optional)",
      type: "image",
      options: { hotspot: true },
      description:
        "The menu looks finished without photos. With photos on only some pizzas, they show as small squares; once every pizza in a section has one, they show large. Use the crop tool to center the pizza.",
      fields: [
        defineField({ name: "alt", title: "Describe the photo", type: "string", description: "For screen readers and search. Uses the item name if blank." }),
      ],
    }),
    defineField({
      name: "locations",
      title: "Served at",
      type: "array",
      of: [defineArrayMember({ type: "reference", to: [{ type: "location" }] })],
      description: "Add both locations if both serve it, so there is only one item to edit.",
      validation: (r) => r.required().min(1).unique(),
    }),
    defineField({
      name: "menuType",
      title: "Menu",
      type: "string",
      options: {
        list: [
          { title: "Food", value: "food" },
          { title: "Wine", value: "wine" },
          { title: "Ciders, seltzers & canned cocktails", value: "cider" },
          { title: "Non-alcoholic", value: "na" },
        ],
        layout: "radio",
      },
      initialValue: "food",
      validation: (r) => r.required(),
    }),
    defineField({
      name: "section",
      title: "Section",
      type: "string",
      options: { list: Object.values(SECTIONS).flat() },
      description: "Rotating specialty pizzas go in Our Creations.",
      validation: (r) =>
        r.required().custom((value, context) => {
          const allowed = SECTIONS[(context.document?.menuType as string) ?? ""];
          return !value || !allowed || allowed.includes(value) || `For this menu, choose: ${allowed.join(", ")}`;
        }),
    }),
    defineField({ name: "displayOrder", title: "Order on the menu", type: "number", description: "Lower numbers come first. Items without a number go last." }),
    defineField({
      name: "tags",
      title: "Dietary tags",
      type: "array",
      of: [defineArrayMember({ type: "string" })],
      options: {
        list: [
          { title: "Vegetarian", value: "vegetarian" },
          { title: "Vegan", value: "vegan" },
          { title: "Gluten free", value: "glutenFree" },
        ],
      },
      description: "Customers rely on these. The house red sauce contains anchovies, so nothing with red sauce on it is vegetarian or vegan. (Italian Dunkers is tagged because the sauce is on the side.) House dough is not gluten free.",
    }),
    defineField({ name: "isFanFavorite", title: "Fan Favorite badge", type: "boolean", initialValue: false, hidden: ({ document }) => document?.menuType !== "food" }),
    defineField({ name: "isStaffPick", title: "Staff Pick badge", type: "boolean", initialValue: false, hidden: ({ document }) => document?.menuType !== "food" }),
    defineField({ name: "origin", title: "Where it's from", type: "string", hidden: ({ document }) => document?.menuType !== "wine" }),
  ],
  orderings: [
    { name: "menuOrder", title: "Menu order", by: [{ field: "section", direction: "asc" }, { field: "displayOrder", direction: "asc" }] },
  ],
  preview: {
    select: { title: "name", section: "section", price: "price", isActive: "isActive", media: "photo" },
    prepare: ({ title, section, price, isActive, media }) => ({
      title: isActive === false ? `${title} (off)` : title,
      subtitle: [section, price].filter(Boolean).join(" · "),
      media,
    }),
  },
});
