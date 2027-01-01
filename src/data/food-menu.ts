import type { FoodMenuSettings } from "@/types";

// Fallback for the "Food menu settings" document in Sanity.
// House red sauce has anchovies (not vegetarian). White sauce has eggs and dairy.
export const DEFAULT_FOOD_MENU: FoodMenuSettings = {
  volume: "Vol. 33",
  creationsNote: "Specialty pies that rotate every couple of months.",
  pdfUrl: null,
  toppingGroups: [
    {
      title: "Meats — $2 each",
      toppings: [
        { name: "Pepperoni",    vegetarian: false, vegan: false, glutenFree: true },
        { name: "Sausage",      vegetarian: false, vegan: false, glutenFree: true },
        { name: "Smoked Ham",   vegetarian: false, vegan: false, glutenFree: true },
        { name: "Herb Chicken", vegetarian: false, vegan: false, glutenFree: true },
      ],
    },
    {
      title: "Veggies — $1 each",
      toppings: [
        { name: "Black Olive",    vegetarian: true, vegan: true, glutenFree: true },
        { name: "Basil",          vegetarian: true, vegan: true, glutenFree: true },
        { name: "Fresh Mushroom", vegetarian: true, vegan: true, glutenFree: true },
        { name: "Roasted Garlic", vegetarian: true, vegan: true, glutenFree: true },
        { name: "Jalapeño",       vegetarian: true, vegan: true, glutenFree: true },
        { name: "Onion",          vegetarian: true, vegan: true, glutenFree: true },
        { name: "Pineapple",      vegetarian: true, vegan: true, glutenFree: true },
        { name: "Pepperoncini",   vegetarian: true, vegan: true, glutenFree: true },
        { name: "Red Pepper",     vegetarian: true, vegan: true, glutenFree: true },
        { name: "Roma Tomato",    vegetarian: true, vegan: true, glutenFree: true },
        { name: "Green Olive",    vegetarian: true, vegan: true, glutenFree: true },
      ],
    },
    {
      title: "Extra Cheeses — $2 each",
      toppings: [
        { name: "Extra Mozzarella", vegetarian: true, vegan: false, glutenFree: true },
        { name: "Parmesan",         vegetarian: true, vegan: false, glutenFree: true },
        { name: "Smoked Gouda",     vegetarian: true, vegan: false, glutenFree: true },
        { name: "Feta",             vegetarian: true, vegan: false, glutenFree: true },
      ],
    },
    {
      title: "Sauces — $1 each",
      note: "Can be on the side or on the pizza.",
      toppings: [
        { name: "Extra Red Sauce", vegetarian: false, vegan: false, glutenFree: true },
        { name: "Balsamic Glaze",  vegetarian: true,  vegan: true,  glutenFree: true },
        { name: "Hot Honey",       vegetarian: true,  vegan: false, glutenFree: true },
        { name: "Oil",             vegetarian: true,  vegan: true,  glutenFree: true, isRecommendedBase: true },
        { name: "Ranch",           vegetarian: true,  vegan: false, glutenFree: true },
        { name: "White Sauce",     vegetarian: true,  vegan: false, glutenFree: true },
      ],
    },
  ],
  upgrades: [
    { label: "Cauliflower Crust", price: "+$3", note: "Not certified vegan — contains dairy", highlightFor: "glutenFree" },
    { label: "Vegan Cheese", price: "+$2", note: "Oat milk based", highlightFor: "vegan" },
  ],
};
