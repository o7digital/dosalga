import test from 'node:test';
import assert from 'node:assert/strict';
import pg from 'pg';
import { approvedListingSql, isCurrentAdminPublication } from '../src/lib/catalogApproval.mjs';

const listing = {
  active: true, status: 'approved', salePrice: 650, saleCurrency: 'MXN',
  metadata: {
    cjPriceProposal: { savedAt: '2026-11-17T12:00:00Z' },
    wooPricePublication: {
      state: 'woo_verified', proposalSavedAt: '2026-11-17T12:00:00Z', price: 650, currency: 'MXN',
    },
  },
};

test('PostgreSQL filters yellow, red and blocked products before pagination, including registry price changes', {
  skip: !process.env.CATALOG_APPROVAL_TEST_DATABASE_URL,
}, async () => {
  const client = new pg.Client({ connectionString: process.env.CATALOG_APPROVAL_TEST_DATABASE_URL });
  await client.connect();
  try {
    const scenarios = [
      { name: 'current green', approved: true },
      { name: 'source changed after publication', metadata: { pendingSourceChanges: true }, approved: false },
      { name: 'price changed', salePrice: 700, approved: false },
      { name: 'currency changed', saleCurrency: 'USD', approved: false },
      { name: 'no price', salePrice: 0, approved: false },
      { name: 'new draft', metadata: { cjPriceProposal: { savedAt: 'later' } }, approved: false },
      { name: 'frozen', metadata: { wooFrozen: true }, approved: false },
      { name: 'archived listing', active: false, approved: false },
      { name: 'archived product', status: 'archived', approved: false },
      { name: 'paused product', status: 'paused', approved: false },
      { name: 'unverified product', metadata: { wooPricePublication: {} }, approved: false },
      { name: 'invalid publication price', metadata: { wooPricePublication: { ...listing.metadata.wooPricePublication, price: 'invalid' } }, approved: false },
      { name: 'registry price changed', finalPrice: 700, finalCurrency: 'MXN', approved: false },
      { name: 'registry currency changed', finalPrice: 650, finalCurrency: 'USD', approved: false },
      { name: 'verified registry price overrides old listing', salePrice: 600, finalPrice: 650, finalCurrency: 'MXN', approved: true },
    ];
    const rows = scenarios.map((scenario, index) => ({
      ...listing, ...scenario, id: index + 1, metadata: { ...listing.metadata, ...scenario.metadata },
    }));
    // Inline fixtures exercise the actual SQL without creating or altering tables.
    const fixtureSql = `WITH fixtures AS (
      SELECT * FROM jsonb_to_recordset($1::jsonb) AS fixture(
        id int, active boolean, status text, "salePrice" numeric, "saleCurrency" text,
        "finalPrice" numeric, "finalCurrency" text, metadata jsonb
      )
    ), admin_listing AS (
      SELECT id, active, "salePrice" AS sale_price, "saleCurrency" AS currency_code, metadata FROM fixtures
    ), admin_product AS (SELECT id, status FROM fixtures), product_price_registry AS (
      SELECT id, "finalPrice" AS final_price, "finalCurrency" AS final_currency FROM fixtures
    ) SELECT admin_listing.id FROM admin_listing
      JOIN admin_product USING (id) JOIN product_price_registry USING (id)
      WHERE ${approvedListingSql} ORDER BY admin_listing.id`;
    const payload = JSON.stringify(rows);
    const expected = rows.filter(row => row.approved).map(row => row.id);
    assert.deepEqual((await client.query(fixtureSql, [payload])).rows.map(row => row.id), expected);
    assert.deepEqual((await client.query(`${fixtureSql} LIMIT 2 OFFSET 1`, [payload])).rows.map(row => row.id), expected.slice(1, 3));
    for (const row of rows) {
      assert.equal(isCurrentAdminPublication({
        ...row, salePrice: row.finalPrice ?? row.salePrice, saleCurrency: row.finalCurrency ?? row.saleCurrency,
      }), row.approved, row.name);
    }
  } finally {
    await client.end();
  }
});
