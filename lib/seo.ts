export interface OrganizationSchema {
  '@context': string;
  '@type': string;
  name: string;
  url: string;
  logo: string;
  description: string;
  foundingDate: string;
  sameAs?: string[];
}

export interface WebSiteSchema {
  '@context': string;
  '@type': string;
  name: string;
  url: string;
  description: string;
  publisher: {
    '@type': string;
    name: string;
  };
}

export function generateOrganizationSchema(): OrganizationSchema {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'Learning Adventures',
    url: 'https://learningadventures.org',
    logo: 'https://learningadventures.org/logo.png',
    description: 'Free educational mini-games for kids in grades K–5 and up.',
    foundingDate: '2024',
  };
}

export function generateWebSiteSchema(): WebSiteSchema {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'Learning Adventures',
    url: 'https://learningadventures.org',
    description: 'Free math, science and history games for grades K–5 and up.',
    publisher: {
      '@type': 'Organization',
      name: 'Learning Adventures',
    },
  };
}

export function createJSONLD(
  schema: OrganizationSchema | WebSiteSchema
): string {
  return JSON.stringify(schema);
}

// SEO metadata helpers
export const seoConfig = {
  defaultTitle: 'Learning Adventures | Free Learning Games for Kids',
  defaultDescription:
    'Free math, science and history mini-games for grades K–5 and up. No sign-up needed.',
  defaultImage: '/og-image.png',
  siteUrl: 'https://learningadventures.org',
};

export function generateMetadata({
  title = seoConfig.defaultTitle,
  description = seoConfig.defaultDescription,
  image = seoConfig.defaultImage,
  imageSize = { width: 1200, height: 630 },
  path = '',
}: {
  title?: string;
  description?: string;
  /** The picture shown when the page is shared (a link preview) */
  image?: string;
  /** Its size in pixels (game card pictures are 640 by 400) */
  imageSize?: { width: number; height: number };
  path?: string;
} = {}) {
  const url = `${seoConfig.siteUrl}${path}`;

  return {
    // Turns picture paths like /og-image.png into full addresses, which
    // link previews on other sites need.
    metadataBase: new URL(seoConfig.siteUrl),
    title,
    description,
    openGraph: {
      title,
      description,
      url,
      siteName: 'Learning Adventures',
      images: [
        {
          url: image,
          width: imageSize.width,
          height: imageSize.height,
          alt: title,
        },
      ],
      locale: 'en_US',
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [image],
    },
    alternates: {
      canonical: url,
    },
  };
}
