import type { Category, ColorOption, CommerceAdapter, Localized, Product } from "../contracts";
import { queryProducts } from "../catalog";
const text = (fa: string, en: string): Localized => ({ fa, en });
const photo = (name: string) => "/images/fashion/" + name + ".webp";
export const fashionCategories: Category[] = [
  { slug: "women", name: text("زنانه", "Women"), image: photo("hero-women") },
  { slug: "men", name: text("مردانه", "Men"), image: photo("hero-men") },
  { slug: "accessories", name: text("اکسسوری", "Accessories"), image: photo("hero-accessories") },
];
export const fashionColors: Record<string, ColorOption> = {
  cream: { id:"cream", label:text("کرم", "Cream"), hex:"#F7F0E5" },
  burgundy: { id:"burgundy", label:text("زرشکی", "Burgundy"), hex:"#761F35" },
  sand: { id:"sand", label:text("شنی", "Sand"), hex:"#B99573" },
  ink: { id:"ink", label:text("مشکی", "Ink"), hex:"#241C1E" },
  olive: { id:"olive", label:text("زیتونی", "Olive"), hex:"#65604A" },
  brown: { id:"brown", label:text("قهوه‌ای", "Brown"), hex:"#634331" },
};
type Item = { id: string; name: Localized; category: string; price: number; image: string; colors: string[]; material: Localized; description: Localized; sizes?: string[]; gallery?: string[] };
function item(input: Item): Product {
  const { id, name, category, price, image, colors, material, description, sizes = ["S","M","L","XL"], gallery = [] } = input;
  const variants = colors.flatMap((key, c) => sizes.map((size, i) => ({
    id: key + "-" + size.toLowerCase(), label: text(fashionColors[key].label.fa + " / " + size, fashionColors[key].label.en + " / " + size),
    price: price + (size === "XL" ? 100000 : 0), stock: c === 1 && i === sizes.length - 1 ? 0 : 3 + ((c + i) % 5),
    size, color: fashionColors[key],
  })));
  return { id, slug:id, name, description, category, image:photo(image), gallery:[photo(image), ...gallery.map(photo)], material,
    price, stock:variants.reduce((n,v)=>n+v.stock,0), kind:"physical", platform:"", variants };
}
export const fashionProducts = [
  item({id:"ava-linen-coat", name:text("کت لینن مدل آوا","Ava linen coat"), category:"women",price:7990000,image:"ava",colors:["cream","burgundy","sand"],material:text("لینن با آستر سبک","Linen blend, light lining"),description:text("کت بلند با برش آزاد و یقه کلاسیک؛ مناسب استایل روزمره و نیمه‌رسمی.","Long, relaxed tailoring with a classic lapel, for everyday and smart casual wear."),gallery:["hero-women","fabric"]}),
  item({id:"sana-olive-manto",name:text("مانتو بلند لینن سانا","Sana belted coat"),category:"women",price:4980000,image:"sana",colors:["olive","sand","ink"],material:text("لینن ترکیبی","Linen blend"),description:text("مانتوی کمردار با خطوط تمیز و فرم آزاد.","Belted, relaxed coat with clean lines."),gallery:["fabric"]}),
  item({id:"roja-wool-coat",name:text("پالتو پشمی روژا","Roja wool coat"),category:"women",price:6990000,image:"roja",colors:["burgundy","sand","ink"],material:text("پشم ترکیبی","Wool blend"),description:text("پالتوی گرم با کمربند و یقه پهن، برای روزهای سرد.","A warm belted coat with a generous lapel for cooler days."),gallery:["campaign","fabric"]}),
  item({id:"luna-knit",name:text("پلیور بافت لونا","Luna cable knit"),category:"women",price:3490000,image:"luna",colors:["cream","sand"],material:text("بافت پنبه‌ای","Cotton knit"),description:text("بافت نرم و آزاد، مناسب لایه‌پوشی.","Soft relaxed cable knit for layering."),gallery:["fabric"]}),
  item({id:"aris-casual-jacket",name:text("کت کژوال آریس","Aris casual jacket"),category:"men",price:4990000,image:"aris",colors:["ink","sand"],material:text("پارچه کتان","Cotton twill"),description:text("کت کژوال با دو جیب و فرم راحت.","An easy casual jacket with two pockets."),gallery:["hero-men"]}),
  item({id:"dara-linen-jacket",name:text("کت لینن دارا","Dara linen jacket"),category:"men",price:5290000,image:"dara",colors:["sand","ink","cream"],material:text("لینن ترکیبی","Linen blend"),description:text("کت سبک با دوخت مینیمال و یقه کلاسیک.","Lightweight, minimal tailoring with a classic lapel."),gallery:["fabric"]}),
  item({id:"noah-knit",name:text("پلیور بافت نوآ","Noah knit sweater"),category:"men",price:3490000,image:"noah",colors:["cream","sand","burgundy"],material:text("بافت پنبه‌ای","Cotton knit"),description:text("بافت یقه‌گرد با فرم ساده و نرم.","Soft crew-neck knit with a clean silhouette."),gallery:["fabric"]}),
  item({id:"nora-leather-bag",name:text("کیف دستی نورا","Nora structured bag"),category:"accessories",price:4490000,image:"nora",colors:["brown","ink","burgundy"],sizes:["One Size"],material:text("چرم مصنوعی","Faux leather"),description:text("کیف دستی ساختاریافته با دسته کوتاه و فضای داخلی کاربردی.","Structured handbag with a short handle and practical interior."),gallery:["hero-accessories"]}),
  item({id:"atelier-overcoat",name:text("پالتو کلاسیک آتلیه","Atelier overcoat"),category:"men",price:7490000,image:"hero-men-alt",colors:["sand","burgundy","ink"],material:text("پشم ترکیبی","Wool blend"),description:text("پالتوی کلاسیک با برش بلند برای لایه‌پوشی.","Long classic overcoat for layering."),gallery:["fabric"]}),
];
export const fashionAdapter: CommerceAdapter = {
  provider:"demo", capabilities:{ cart:true,checkout:true,otpDemo:true,wishlist:true,reviews:false,coupon:true,digitalDelivery:false },
  products:async()=>fashionProducts, categories:async()=>fashionCategories,
  product:async slug=>fashionProducts.find(p=>p.slug===slug),
  listProducts:async query=>queryProducts(fashionProducts,query),
};
