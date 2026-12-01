// Keep the database filter identical to the current green row in the admin.
// Applying it before LIMIT/OFFSET also keeps search and pagination accurate.
export const approvedListingSql = `
  admin_listing.active = TRUE
  AND admin_product.status NOT IN ('archived', 'paused')
  AND COALESCE(admin_listing.metadata->>'wooFrozen', 'false') <> 'true'
  AND COALESCE(admin_listing.metadata->>'pendingSourceChanges', 'false') = 'false'
  AND admin_listing.metadata->'wooPricePublication'->>'state' = 'woo_verified'
  AND NULLIF(admin_listing.metadata->'cjPriceProposal'->>'savedAt', '') IS NOT NULL
  AND admin_listing.metadata->'wooPricePublication'->>'proposalSavedAt'
    = admin_listing.metadata->'cjPriceProposal'->>'savedAt'
  AND COALESCE(product_price_registry.final_price, admin_listing.sale_price) > 0
  AND CASE
    WHEN admin_listing.metadata->'wooPricePublication'->>'price' ~ '^[0-9]+([.][0-9]+)?$'
    THEN (admin_listing.metadata->'wooPricePublication'->>'price')::numeric
  END = COALESCE(product_price_registry.final_price, admin_listing.sale_price)
  AND admin_listing.metadata->'wooPricePublication'->>'currency'
    = COALESCE(product_price_registry.final_currency, admin_listing.currency_code)
`;

export const isCurrentAdminPublication = (listing) => {
  const metadata = listing?.metadata || {};
  const publication = metadata.wooPricePublication;
  const price = Number(listing?.salePrice);
  return Boolean(listing?.active === true
    && !['archived', 'paused'].includes(listing.status)
    && metadata.wooFrozen !== true
    && !metadata.pendingSourceChanges
    && price > 0 && Number.isFinite(price)
    && publication?.state === 'woo_verified'
    && metadata.cjPriceProposal?.savedAt
    && publication.proposalSavedAt === metadata.cjPriceProposal.savedAt
    && Number(publication.price) === price
    && publication.currency === listing.saleCurrency);
};
