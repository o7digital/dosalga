import { isCurrentAdminPublication } from './catalogApproval.mjs';

// These flags come from the current admin listing, never from a cached Woo payload.
export const applyCatalogPublication = (product, listing) => {
  const metadata = listing?.metadata || {};
  const blocked = listing?.active === false || metadata.wooFrozen === true
    || ['archived', 'paused'].includes(listing?.status);

  return {
    ...product,
    admin_catalog: {
      blocked,
      approved: isCurrentAdminPublication(listing),
    },
  };
};
