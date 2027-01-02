import { isFashion, themeHero, themeAccountImage } from "@/config/theme";
import type { Metadata } from "next";
import type { Locale, Localized } from "@/commerce/contracts";
import {
  localizedUrls,
  publicText,
  privateText,
  seoSettings,
  type PublicPage,
} from "./site";

export function pageMetadata(
  lang: Locale,
  route: string,
  title: string,
  description: string,
  options: { private?: boolean; image?: string; branded?: boolean } = {},
): Metadata {
  const { origin, indexable } = seoSettings();
  const urls = localizedUrls(route);
  const canonical = urls[lang];
  const fullTitle = options.branded
    ? title
    : title + (lang === "fa" ? " | پودوین" : " | Poodvin");
  const socialImage = origin
    ? new URL(options.image || themeHero, origin).href
    : undefined;
  return {
    title: { absolute: fullTitle },
    description,
    robots: { index: indexable && !options.private, follow: true },
    ...(origin && canonical
      ? {
          metadataBase: new URL(origin),
          alternates: {
            canonical,
            ...(!options.private
              ? {
                  languages: {
                    fa: urls.fa!,
                    en: urls.en!,
                    "x-default": urls.fa!,
                  },
                }
              : {}),
          },
          ...(!options.private
            ? {
                openGraph: {
                  type: "website",
                  title: fullTitle,
                  description,
                  url: canonical,
                  siteName: "Poodvin",
                  locale: lang === "fa" ? "fa_IR" : "en_US",
                  alternateLocale: [lang === "fa" ? "en_US" : "fa_IR"],
                  images: socialImage ? [{ url: socialImage, alt: title }] : [],
                },
                twitter: {
                  card: "summary_large_image",
                  title: fullTitle,
                  description,
                  images: socialImage ? [socialImage] : [],
                },
              }
            : {}),
        }
      : {}),
  };
}

export function publicMetadata(route: PublicPage) {
  return async ({
    params,
  }: {
    params: Promise<{ lang: Locale }>;
  }): Promise<Metadata> => {
    const { lang } = await params;
    const info = publicText[route];
    return pageMetadata(lang, route, info.title[lang], info.description[lang], {
      branded: route === "" || route === "about",
    });
  };
}

export function privateMetadata(route: keyof typeof privateText) {
  return async ({
    params,
  }: {
    params: Promise<{ lang: Locale }>;
  }): Promise<Metadata> => {
    const { lang } = await params;
    const title: Localized = privateText[route];
    return pageMetadata(
      lang,
      route,
      title[lang],
      title[lang] + (lang === "fa" ? " در پودوین" : " on Poodvin"),
      { private: true },
    );
  };
}
