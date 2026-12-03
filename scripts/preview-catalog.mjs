// Local design preview with an explicit example catalog. Never used by production.
import { randomBytes } from 'node:crypto';
import { URL } from 'node:url';
import { setTimeout } from 'node:timers/promises';
import express from 'express';
const { Response } = globalThis;
import process from 'node:process';
import console from 'node:console';
import { createApp } from '../server/app.ts';
import { Store } from '../server/store.ts';

const products = [
  { id: 'prod_creatortoolkit', title: 'Creator Toolkit', account: { title: 'WhopTools demo' }, visibility: 'visible', logo_url: null },
  { id: 'prod_creatorcommunity', title: 'Creator Community', account: { title: 'WhopTools demo' }, visibility: 'visible', logo_url: null },
  { id: 'prod_creatorcoaching', title: 'Creator Coaching', account: { title: 'WhopTools demo' }, visibility: 'visible', logo_url: null },
];
const page = data => ({ data, page_info: { has_next_page: false, end_cursor: null } });
const fetcher = async url => {
  const target = new URL(String(url));
  if (!['api.whop.com', 'sandbox-api.whop.com'].includes(target.hostname)) throw new Error('Only the example catalog is available in this preview.');
  if (target.pathname === '/api/v1/products') {
    const query = target.searchParams.get('query')?.toLowerCase() ?? '';
    if (query === 'offline') return new Response('Unavailable', { status: 503 });
    return Response.json(page(products.filter(product => `${product.title} ${product.account.title}`.toLowerCase().includes(query))));
  }
  if (target.pathname === '/api/v1/variants') {
    const productId = target.searchParams.get('product_ids[]');
    if (productId === 'prod_creatorcoaching') await setTimeout(2000);
    return Response.json(page([
      { id: 'plan_creatormonthly', title: 'Monthly', billing_period: 30, renewal_price: 29, initial_price: 0, trial_period_days: 7 },
      { id: 'plan_creatoryearly', title: 'Yearly', billing_period: 365, renewal_price: 290, initial_price: 0, trial_period_days: null },
    ].map(plan => ({ ...plan, product: { id: productId }, visibility: 'visible', release_method: 'buy_now', plan_type: 'renewal', currency: 'usd', unlimited_stock: true }))));
  }
  throw new Error('Unexpected example request');
};
const port = Number(process.env.PORT ?? 4325);
const store = new Store(':memory:', randomBytes(32).toString('hex'));
const preview = createApp({ root: process.cwd(), publicUrl: `http://127.0.0.1:${port}`, clientId: '', clientSecret: '', allowedOrigins: [], production: false }, store, fetcher);
preview.get('/theme-preview', (_req, res) => res.sendFile(`${process.cwd()}/scripts/theme-preview.html`));
preview.use('/marketplace-media', express.static(`${process.cwd()}/docs/assets/marketplace/catalog-picker`));
preview.get('/marketplace-preview/:scene', (req, res) => {
  if (!['01-products', '02-plans', '03-paste-link', '04-checkout-types'].includes(req.params.scene)) { res.sendStatus(404); return; }
  res.type('html').send(`<!doctype html><html><head><title>Marketplace image preview</title><style>html,body{margin:0;width:1280px;height:846px;overflow:hidden}iframe{border:0;width:1280px;height:846px;color-scheme:light}</style></head><body><iframe title="Marketplace screenshot" src="/marketplace-media/previews/${req.params.scene}.html"></iframe></body></html>`);
});
const server = preview.listen(port, '127.0.0.1', () => console.log(`Example catalog preview: http://127.0.0.1:${port}/extension/ (demo data only)`));
process.on('SIGTERM', () => { server.close(); store.db.close(); });
