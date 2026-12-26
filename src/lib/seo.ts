import type { Metadata } from "next";
import { education } from "@/data/education";
import { profile } from "@/data/profile";
import { sameAsLinks } from "@/data/social";

export const SITE_URL =
  (process.env.SITE_URL ?? process.env.NEXT_PUBLIC_SITE_URL)?.replace(/\/$/, "") ||
  "https://anhhung.cv";

export function absoluteUrl(path = "/") {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${SITE_URL}${normalizedPath}`;
}

export const defaultDescription =
  "Backend developer based in Ho Chi Minh City, focused on Java, Spring Boot, backend systems, and Web3 development.";

export const seoKeywords = [
  "Huynh Anh Hung",
  "Huỳnh Ánh Hưng",
  "HuynhAnhHung",
  "DarqPL",
  "Java Developer",
  "Spring Boot Developer",
  "Backend Developer",
  "Web3 Developer",
  "Software Developer Vietnam",
  "Backend Developer Vietnam",
  "Java Developer Vietnam",
];

type MetadataImageInput =
  | string
  | {
      url: string;
      width?: number;
      height?: number;
      alt?: string;
    };

const defaultImageAlt = `${profile.asciiName} — Backend & Web3 Developer`;

export function createMetadata({
  title,
  socialTitle,
  description = defaultDescription,
  path = "/",
  image = "/opengraph-image",
}: {
  title?: Metadata["title"];
  socialTitle?: string;
  description?: string;
  path?: string;
  image?: MetadataImageInput;
} = {}): Metadata {
  const url = absoluteUrl(path);
  const resolvedImage =
    typeof image === "string"
      ? { url: image, width: 1200, height: 630, alt: defaultImageAlt }
      : {
          url: image.url,
          width: image.width ?? 1200,
          height: image.height ?? 630,
          alt: image.alt ?? defaultImageAlt,
        };
  const imageUrl = absoluteUrl(resolvedImage.url);
  const socialTitleValue = socialTitle ?? `${profile.asciiName} — Backend & Web3 Developer`;

  return {
    metadataBase: new URL(SITE_URL),
    title,
    description,
    keywords: seoKeywords,
    alternates: {
      canonical: url,
    },
    authors: [{ name: profile.asciiName, url: SITE_URL }],
    creator: profile.asciiName,
    openGraph: {
      title: socialTitleValue,
      description,
      url,
      siteName: `${profile.asciiName} Portfolio`,
      locale: "en_US",
      type: "website",
      images: [
        {
          url: imageUrl,
          width: resolvedImage.width,
          height: resolvedImage.height,
          alt: resolvedImage.alt,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: socialTitleValue,
      description,
      images: [imageUrl],
    },
  };
}

export function personJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.asciiName,
    alternateName: [profile.name, profile.handle, ...profile.seoNames],
    url: SITE_URL,
    description: profile.summary,
    jobTitle: [profile.title, profile.secondaryTitle],
    email: `mailto:${profile.email}`,
    address: {
      "@type": "PostalAddress",
      addressLocality: "Ho Chi Minh City",
      addressCountry: "VN",
    },
    alumniOf: education.map((item) => ({
      "@type": "CollegeOrUniversity",
      name: item.school,
    })),
    knowsAbout: profile.preferredOpportunities,
    sameAs: sameAsLinks,
  };
}
