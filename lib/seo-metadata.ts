import type { Metadata } from "next";

type PublicPageMetadataOptions = {
  title: string;
  description: string;
  path: string;
  image?: string | null;
};

export function createPublicPageMetadata({
  title,
  description,
  path,
  image,
}: PublicPageMetadataOptions): Metadata {
  const images = image ? [image] : undefined;

  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: path,
      siteName: "Home Library",
      type: "website",
      images,
    },
    twitter: {
      card: "summary",
      title,
      description,
      images,
    },
  };
}

export function createPrivatePageMetadata(
  title: string,
  description: string,
): Metadata {
  return {
    title,
    description,
    robots: { index: false, follow: false },
  };
}
