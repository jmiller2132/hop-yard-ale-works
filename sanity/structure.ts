import type { StructureResolver } from "sanity/structure";

/** Documents that exist exactly once: they can be edited, not created or deleted. */
export const SINGLETONS = ["globalConfig", "foodMenu"];

const FOOD = [
  { title: "Our Creations (rotating pizzas)", section: "Our Creations" },
  { title: "The Basics", section: "The Basics" },
  { title: "Build Your Own base", section: "Build Your Own" },
  { title: "Snacks", section: "Snacks" },
  { title: "Dessert", section: "Dessert" },
];

const DRINKS = [
  { title: "Wine", menuType: "wine" },
  { title: "Ciders, seltzers & canned cocktails", menuType: "cider" },
  { title: "Non-alcoholic", menuType: "na" },
];

export const structure: StructureResolver = (S) => {
  const menuList = (title: string, filter: string, params: Record<string, string>) =>
    S.documentList()
      .title(title)
      .schemaType("menuItem")
      .apiVersion("2024-01-01")
      .filter(`_type == "menuItem" && isActive != false && ${filter}`)
      .params(params)
      .defaultOrdering([{ field: "displayOrder", direction: "asc" }])
      .initialValueTemplates([
        S.initialValueTemplateItem("menuItem-in-section", {
          menuType: params.menuType ?? "food",
          section: params.section ?? null,
        }),
      ]);

  const offMenu = (filter: string) =>
    S.listItem().title("Off the menu (turn back on)").id("off-the-menu").child(
      S.documentList()
        .title("Off the menu")
        .schemaType("menuItem")
        .apiVersion("2024-01-01")
        .filter(`_type == "menuItem" && isActive == false && ${filter}`)
        .defaultOrdering([{ field: "name", direction: "asc" }])
        .initialValueTemplates([])
    );

  return S.list()
    .title("Website content")
    .items([
      S.listItem().title("Hours & locations").id("locations").child(S.documentTypeList("location").title("Hours & locations")),
      S.listItem().title("Events").id("events").child(
        S.documentTypeList("event").title("Events").defaultOrdering([{ field: "date", direction: "desc" }])
      ),
      S.divider(),
      S.listItem().title("Food menu").id("food").child(
        S.list().title("Food menu").items([
          ...FOOD.map(({ title, section }) =>
            S.listItem().title(title).id(section.toLowerCase().replace(/\W+/g, "-")).child(
              menuList(title, 'menuType == "food" && section == $section', { section })
            )
          ),
          offMenu('menuType == "food"'),
          S.divider(),
          S.listItem().title("Toppings, menu volume & PDF").id("food-menu-settings").child(
            S.document().schemaType("foodMenu").documentId("foodMenu").title("Food menu settings")
          ),
        ])
      ),
      S.listItem().title("Drinks menu").id("drinks").child(
        S.list().title("Drinks menu (beer comes from Untappd)").items([
          ...DRINKS.map(({ title, menuType }) =>
            S.listItem().title(title).id(menuType).child(menuList(title, "menuType == $menuType", { menuType }))
          ),
          offMenu('menuType != "food"'),
        ])
      ),
      S.listItem().title("Staff picks").id("staff-picks").child(S.documentTypeList("employeePick").title("Staff picks")),
      S.divider(),
      S.listItem().title("Photos page").id("photos").child(S.documentTypeList("taproomPhoto").title("Photos page")),
      S.listItem().title("FAQs & chat answers").id("faqs").child(S.documentTypeList("faq").title("FAQs & chat answers")),
      S.divider(),
      S.listItem().title("Site settings (banner, footer)").id("settings").child(
        S.document().schemaType("globalConfig").documentId("globalConfig").title("Site settings")
      ),
      S.listItem().title("Seasonal themes").id("themes").child(S.documentTypeList("seasonalTheme").title("Seasonal themes")),
      S.listItem().title("Tap Rush leaderboards").id("tap-rush").child(S.documentTypeList("tapRushBoard").title("Tap Rush leaderboards")),
    ]);
};
