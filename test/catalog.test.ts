import test from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import request from 'supertest';
import { catalogPlan, createCatalogRouter, WHOP_API_VERSION } from '../server/catalog';

const requestUrl = (value: Parameters<typeof fetch>[0]) => new URL(typeof value === 'string' ? value : value instanceof URL ? value.href : value.url);
const productId = 'prod_example123';
const product = { id: productId, title: 'Creator Toolkit', account: { title: 'Example business' }, visibility: 'visible', logo_url: 'https://assets.whop.com/toolkit.png', internal_notes: 'do not expose', member_count: 100 };
const plan = { id: 'plan_monthly123', product: { id: productId }, visibility: 'visible', release_method: 'buy_now', plan_type: 'renewal', billing_period: 30, title: 'Monthly', currency: 'usd', renewal_price: 29, initial_price: 5, trial_period_days: 7, unlimited_stock: true };
const page = (data: unknown[], next: string | null = null) => ({ data, page_info: { has_next_page: !!next, end_cursor: next } });
function app(fetcher: typeof fetch) { const result = express(); result.use('/api/catalog', createCatalogRouter(fetcher)); return result; }

void test('catalog searches use the selected fixed host and return only public display fields', async () => {
  const service = app(async (url, init) => {
    const target = requestUrl(url);
    assert.equal(target.origin, 'https://api.whop.com'); assert.equal(target.pathname, '/api/v1/products');
    assert.equal(target.searchParams.get('query'), 'Creator & toolkit'); assert.equal(target.searchParams.get('after'), 'cursor+/=');
    assert.equal(target.searchParams.get('first'), '20');
    assert.equal(init?.redirect, 'error'); assert.ok(init?.signal);
    const headers = new Headers(init?.headers); assert.equal(headers.get('Api-Version-Date'), WHOP_API_VERSION); assert.equal(headers.get('Authorization'), null);
    return Response.json(page([product, { ...product, id: 'prod_hidden123', visibility: 'hidden' }], 'next-page'));
  });
  const response = await request(service).get('/api/catalog/products').query({ environment: 'production', query: ' Creator & toolkit ', after: 'cursor+/=' }).set('Authorization', 'Bearer do-not-forward').expect(200);
  assert.equal(response.headers['cache-control'], 'no-store');
  assert.deepEqual(response.body, { items: [{ id: productId, title: 'Creator Toolkit', business: 'Example business', image: product.logo_url }], nextCursor: 'next-page' });
  assert.doesNotMatch(JSON.stringify(response.body), /internal_notes|member_count|do not expose/);
});

void test('sandbox catalog requests never fall back to production when Whop is unavailable', async () => {
  let calls = 0;
  const service = app(async url => { calls++; assert.equal(requestUrl(url).origin, 'https://sandbox-api.whop.com'); return new Response('unavailable', { status: 503 }); });
  const response = await request(service).get('/api/catalog/products').query({ environment: 'sandbox', query: 'Toolkit' }).expect(503);
  assert.match((response.body as { error: string }).error, /paste a checkout link/); assert.equal(calls, 1);
});

void test('rejects invalid environments, product paths and oversized cursors before accessing Whop', async () => {
  const service = app(async () => { throw new Error('Must not reach upstream'); });
  for (const environment of ['https://evil.example', '', 'PRODUCTION']) await request(service).get('/api/catalog/products').query({ environment, query: 'Toolkit' }).expect(400);
  await request(service).get('/api/catalog/products').query({ environment: 'production', query: 'x' }).expect(400);
  await request(service).get('/api/catalog/products').query({ environment: 'production', query: 'Toolkit', after: 'x'.repeat(2049) }).expect(400);
  await request(service).get('/api/catalog/products/not-a-product/plans').query({ environment: 'production' }).expect(400);
});

void test('plan pagination stays scoped to the product and excludes hidden, unavailable and unrelated variants', async () => {
  const service = app(async url => {
    const target = requestUrl(url);
    assert.equal(target.pathname, '/api/v1/variants'); assert.equal(target.searchParams.get('product_ids[]'), productId);
    assert.equal(target.searchParams.get('release_methods[]'), 'buy_now'); assert.equal(target.searchParams.get('visibilities[]'), 'visible');
    assert.equal(target.searchParams.get('after'), 'page-two');
    return Response.json(page([plan, { ...plan, product: { id: 'prod_another123' } }, { ...plan, visibility: 'hidden' }, { ...plan, visibility: 'archived' }, { ...plan, release_method: 'waitlist' }, { ...plan, unlimited_stock: false, stock: 0 }]));
  });
  const response = await request(service).get(`/api/catalog/products/${productId}/plans`).query({ environment: 'sandbox', after: 'page-two' }).expect(200);
  assert.deepEqual((response.body as { items: unknown[] }).items, [{ id: plan.id, title: 'Monthly', price: '$29.00 USD / month', billing: 'Renews every 30 days', detail: '7-day trial · $5.00 USD setup fee' }]);
});

void test('prices distinguish free, one-time, recurring and non-monthly intervals without assuming cents', () => {
  assert.equal(catalogPlan({ ...plan, initial_price: 0, renewal_price: 290, billing_period: 365, currency: 'eur', trial_period_days: null }, productId)?.price, '€290.00 EUR / year');
  assert.equal(catalogPlan({ ...plan, plan_type: 'one_time', initial_price: 49.5 }, productId)?.price, '$49.50 USD');
  assert.equal(catalogPlan({ ...plan, plan_type: 'one_time', initial_price: 0 }, productId)?.price, 'Free');
  assert.equal(catalogPlan({ ...plan, billing_type: 'renewal', plan_type: undefined, billing_period: 90 }, productId)?.price, '$29.00 USD / 90 days');
  for (const value of [-1, Number.NaN, Number.POSITIVE_INFINITY, null]) assert.equal(catalogPlan({ ...plan, renewal_price: value }, productId), null);
  assert.equal(catalogPlan({ ...plan, billing_period: 0 }, productId), null);
});

void test('unexpected responses and upstream errors are actionable without exposing upstream internals', async () => {
  for (const response of [new Response('<html>error</html>'), Response.json({ secret: 'upstream trace' }), Response.json({ data: [], page_info: { has_next_page: true, end_cursor: null } }), new Response('secret upstream error', { status: 401 })]) {
    const result = await request(app(async () => response)).get('/api/catalog/products').query({ environment: 'production', query: 'Toolkit' });
    assert.ok([502, 503].includes(result.status)); assert.doesNotMatch(JSON.stringify(result.body), /secret|trace|html/);
  }
});

void test('product images cannot inject non-HTTPS URLs into the extension', async () => {
  const result = await request(app(async () => Response.json(page([{ ...product, logo_url: 'javascript:alert(1)' }])))).get('/api/catalog/products').query({ environment: 'production', query: 'Toolkit' }).expect(200);
  assert.equal((result.body as { items: { image: string | null }[] }).items[0].image, null);
});
