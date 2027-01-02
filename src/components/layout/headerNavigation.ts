import { APP_LINKS, TICKFUNDS_LINKS, TUSHIL_LINKS } from "@/lib/appLinks";

type MenuLink = {
  name?: string;
  nameKey?: string;
  href: string;
  external: boolean;
  newTab?: boolean;
  note?: string;
  isNew?: boolean;
};

export const menuSections: { titleKey: string; links: MenuLink[] }[] = [
  {
    titleKey: "menu.signupLogin",
    links: [
      { name: "Hub", href: "/login", external: false, newTab: true },
      {
        name: "Tick Funds",
        href: TICKFUNDS_LINKS.START_INVESTING,
        external: true,
      },
      { name: "Tushil", href: TUSHIL_LINKS.WEB, external: true },
      {
        name: "Choice FinX Login",
        href: APP_LINKS.LOGIN,
        external: true,
        note: "Choice's site",
      },
    ],
  },
  {
    titleKey: "menu.resources",
    links: [
      { nameKey: "menu.calculators", href: "/calculators", external: false },
      { nameKey: "menu.calendars", href: "/calendars", external: false },
      {
        nameKey: "menu.toolkits",
        href: "/toolkits",
        external: false,
        isNew: true,
      },
      { nameKey: "menu.downloads", href: "/downloads", external: false },
    ],
  },
  {
    titleKey: "menu.updates",
    links: [
      {
        nameKey: "menu.dataSense",
        href: "/dashboards",
        external: false,
        isNew: true,
      },
      { nameKey: "menu.news", href: "/updates?tab=News", external: false },
      {
        nameKey: "menu.circulars",
        href: "/updates?tab=Circulars",
        external: false,
      },
      {
        nameKey: "menu.awareness",
        href: "/updates?tab=Awareness",
        external: false,
      },
    ],
  },
];
