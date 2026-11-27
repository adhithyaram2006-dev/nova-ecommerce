import { Product } from '../types';

export const getOrganizationJsonLd = () => ({
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'NOVA',
  url: 'https://nova-tech.example',
  logo: 'https://nova-tech.example/logo.png',
  sameAs: []
});

export const getWebSiteJsonLd = () => ({
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: 'NOVA',
  url: 'https://nova-tech.example',
  potentialAction: {
    '@type': 'SearchAction',
    target: 'https://nova-tech.example/search?q={search_term_string}',
    'query-input': 'required name=search_term_string'
  }
});

export const getProductJsonLd = (product: Product) => {
  const siteUrl = import.meta.env.VITE_SITE_URL || 'https://nova-tech.example';
  const productJson: Record<string, any> = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.description || product.shortDescription,
    image: product.images,
    sku: product.sku || product.id,
    brand: {
      '@type': 'Brand',
      name: product.brand || 'NOVA'
    },
    offers: {
      '@type': 'Offer',
      price: product.price,
      priceCurrency: 'INR',
      availability: product.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      url: `${siteUrl}/product/${product.slug}`
    }
  };

  if (product.reviewCount > 0 && product.rating) {
    productJson.aggregateRating = {
      '@type': 'AggregateRating',
      ratingValue: product.rating,
      reviewCount: product.reviewCount
    };
  }

  return productJson;
};

export const getBreadcrumbJsonLd = (items: { name: string; path: string }[]) => {
  const siteUrl = import.meta.env.VITE_SITE_URL || 'https://nova-tech.example';
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: `${siteUrl}${item.path}`
    }))
  };
};
