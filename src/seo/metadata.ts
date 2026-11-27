export const SITE_NAME = 'NOVA';
export const SITE_TAGLINE = 'Technology, refined.';

export const getPageMetadata = (route: string, title?: string, description?: string) => {
  switch (route) {
    case 'home':
      return {
        title: `${SITE_NAME} — ${SITE_TAGLINE}`,
        description: 'Explore engineered personal technology, high-fidelity audio, and modern hardware designed by NOVA.',
        canonicalPath: '/'
      };
    case 'shop':
      return {
        title: `Shop All Engineered Devices | ${SITE_NAME}`,
        description: 'Discover premium audio gear, smartphones, wearables, and smart home technology.',
        canonicalPath: '/shop'
      };
    case 'cart':
      return {
        title: `Shopping Cart | ${SITE_NAME}`,
        description: 'Review your selected NOVA technology items before secure checkout.',
        canonicalPath: '/cart',
        noIndex: true
      };
    case 'checkout':
      return {
        title: `Secure Checkout | ${SITE_NAME}`,
        description: 'Complete your secure order with NOVA.',
        canonicalPath: '/checkout',
        noIndex: true
      };
    case 'account':
      return {
        title: `Customer Account | ${SITE_NAME}`,
        description: 'Manage your orders, addresses, and account settings.',
        canonicalPath: '/account',
        noIndex: true
      };
    case 'admin':
      return {
        title: `Admin Dashboard | ${SITE_NAME}`,
        description: 'Store administration and inventory management.',
        canonicalPath: '/admin',
        noIndex: true
      };
    case '404':
      return {
        title: `Page Not Found | ${SITE_NAME}`,
        description: 'The requested page could not be found.',
        canonicalPath: '/404',
        noIndex: true
      };
    default:
      return {
        title: title ? `${title} | ${SITE_NAME}` : `${SITE_NAME} — ${SITE_TAGLINE}`,
        description: description || 'Premium technology and electronics designed by NOVA.',
        canonicalPath: '/'
      };
  }
};
