import type { Category, CommerceAdapter, Product } from "../contracts";
import { queryProducts } from "../catalog";
const text = (fa: string, en: string) => ({ fa, en });
export const categories: Category[] = [
  {
    slug: "headsets",
    name: text("هدست و صدا", "Headsets"),
    image: "/images/headset.webp",
  },
  {
    slug: "keyboards",
    name: text("کیبورد و موس", "Keyboards & mice"),
    image: "/images/keyboard.webp",
  },
  {
    slug: "consoles",
    name: text("کنسول و دسته", "Consoles"),
    image: "/images/console.webp",
  },
  {
    slug: "games",
    name: text("بازی دیجیتال", "Digital games"),
    image: "/images/game.webp",
  },
  {
    slug: "gift-cards",
    name: text("گیفت کارت", "Gift cards"),
    image: "/images/gift.webp",
  },
];
function item(
  id: string,
  fa: string,
  en: string,
  category: string,
  image: string,
  price: number,
  kind: Product["kind"],
  platform: string,
  description: Product["description"],
  stock = 12,
): Product {
  return {
    id,
    slug: id,
    edition: id === "horizon-deluxe" ? "deluxe" : undefined,
    name: text(fa, en),
    description,
    category,
    image: "/images/" + image + ".webp",
    price,
    kind,
    platform,
    stock,
    variants: [
      {
        id: "standard",
        label:
          id === "arc-credit"
            ? text("۵۰۰ هزار تومانی", "500k Toman")
            : id === "horizon-deluxe"
              ? text("ویژه", "Deluxe")
              : text("استاندارد", "Standard"),
        price,
        stock,
      },
      {
        id: "pro",
        label:
          id === "arc-credit"
            ? text("۷۰۰ هزار تومانی", "700k Toman")
            : id === "horizon-deluxe"
              ? text("کلکسیونی", "Collector’s edition")
              : text("نسخه ویژه", "Special edition"),
        price: price + 200000,
        stock: stock ? 4 : 0,
      },
    ],
  };
}
export const products: Product[] = [
  item(
    "nova-headset",
    "هدست بی‌سیم نوا",
    "Nova wireless headset",
    "headsets",
    "headset",
    3290000,
    "physical",
    "PC / PS",
    text(
      "گوشی‌های نرم و میکروفون جداشونده برای بازی‌های تیمی. نسخه ویژه یک پایه رومیزی هم دارد.",
      "Soft ear cushions and a detachable mic for team play. The special edition includes a desk stand.",
    ),
  ),
  item(
    "orbit-keyboard",
    "کیبورد مکانیکال اوربیت",
    "Orbit mechanical keyboard",
    "keyboards",
    "keyboard",
    4790000,
    "physical",
    "PC",
    text(
      "کلیدهای مکانیکال و نور پس‌زمینه قابل تنظیم. نسخه ویژه همراه با تکیه‌گاه مچ عرضه می‌شود.",
      "Mechanical switches and adjustable backlighting. The special edition adds a wrist rest.",
    ),
  ),
  item(
    "pulse-mouse",
    "موس گیمینگ پالس",
    "Pulse gaming mouse",
    "keyboards",
    "mouse",
    1890000,
    "physical",
    "PC",
    text(
      "بدنه سبک با دو کلید جانبی و امکان تغییر حساسیت حین بازی. نسخه ویژه یک پد موس هم دارد.",
      "A lightweight shell, two side buttons and on-the-fly sensitivity adjustment. The special edition includes a mouse pad.",
    ),
  ),
  item(
    "axis-console",
    "کنسول بازی اکسیس",
    "Axis game console",
    "consoles",
    "console",
    26900000,
    "physical",
    "Console",
    text(
      "کنسول خانگی با یک دسته بی‌سیم. برای بازی دونفره، نسخه ویژه با دسته دوم را انتخاب کن.",
      "Home console with one wireless controller. Pick the special edition for a second controller for couch co-op.",
    ),
  ),
  item(
    "lost-horizon",
    "بازی افق گمشده",
    "Lost Horizon",
    "games",
    "game",
    790000,
    "digital",
    "PC",
    text(
      "در یک سیاره یخ‌زده مسیر بازگشت را پیدا کن. نسخه ویژه موسیقی متن بازی را هم دارد.",
      "Find your way home across a frozen planet. The special edition includes the original soundtrack.",
    ),
  ),
  item(
    "neon-rush",
    "بازی نئون راش",
    "Neon Rush",
    "games",
    "racing",
    590000,
    "digital",
    "PC",
    text(
      "در خیابان‌های بارانی شهر مسابقه بده. نسخه ویژه شامل سه خودروی اضافه است.",
      "Race through rain-soaked streets. The special edition adds three cars to your garage.",
    ),
  ),
  item(
    "horizon-deluxe",
    "افق گمشده — نسخه ویژه",
    "Lost Horizon deluxe",
    "games",
    "game",
    1290000,
    "digital",
    "PC",
    text(
      "بازی اصلی همراه با فصل داستانی دوم و موسیقی متن. نسخه کلکسیونی شامل کتاب هنری دیجیتال است.",
      "The base game, second story chapter and soundtrack. The collector’s edition adds a digital art book.",
    ),
  ),
  item(
    "arc-credit",
    "گیفت کارت آرک",
    "Arc gift card",
    "gift-cards",
    "gift",
    500000,
    "digital",
    "PC",
    text(
      "اعتبار آزمایشی آرک برای خرید بازی. کد نمونه پس از پرداخت آزمایشی در سفارش‌ها نمایش داده می‌شود.",
      "Sample credit for the Arc game store. Find your demo code in Orders after simulated payment.",
    ),
  ),
];
export const demoAdapter: CommerceAdapter = {
  provider: "demo",
  capabilities: {
    cart: true,
    checkout: true,
    otpDemo: true,
    wishlist: true,
    reviews: false,
    coupon: true,
    digitalDelivery: true,
  },
  products: async () => products,
  listProducts: async (query) => queryProducts(products, query),
  categories: async () => categories,
  product: async (slug) => products.find((p) => p.slug === slug),
};
