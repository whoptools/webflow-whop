import { Router, type Request, type Response, type NextFunction } from 'express';
import type { CatalogPage, CatalogPlan, CatalogProduct } from '../src/catalog';

// Current API: public product search and public, buyable variants need no token.
// Keep this independent of merchant credentials and Webflow site connections.
export const WHOP_API_VERSION = '2026-08-21-1';
const id = { product: /^prod_[a-zA-Z0-9]{5,80}$/, plan: /^plan_[a-zA-Z0-9]{5,80}$/ };
type RecordValue = Record<string, unknown>;
const object = (value: unknown): RecordValue => value !== null && typeof value === 'object' && !Array.isArray(value) ? value as RecordValue : {};
const text = (value: unknown, limit = 160) => typeof value === 'string' ? value.slice(0, limit) : '';

class CatalogError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

function imageUrl(value: unknown): string | null {
  try {
    const url = new URL(text(value, 2048));
    return url.protocol === 'https:' && !url.username && !url.password ? url.href : null;
  } catch { return null; }
}

export function catalogProduct(value: unknown): CatalogProduct | null {
  const product = object(value);
  if (!id.product.test(text(product.id)) || product.visibility !== 'visible') return null;
  return { id: text(product.id), title: text(product.title) || 'Untitled product',
    business: text(object(product.account).title) || 'Whop business', image: imageUrl(product.logo_url) };
}

function money(amount: number, currency: string): string {
  try { return `${new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(amount)} ${currency.toUpperCase()}`; }
  catch { return `${amount} ${currency.toUpperCase()}`; }
}

export function catalogPlan(value: unknown, productId: string): CatalogPlan | null {
  const plan = object(value);
  // The dated API currently returns plan_type; newer schemas call it billing_type.
  const billing = plan.billing_type ?? plan.plan_type;
  if (!id.plan.test(text(plan.id)) || object(plan.product).id !== productId || plan.visibility !== 'visible' || plan.release_method !== 'buy_now' || !['one_time', 'renewal'].includes(String(billing))) return null;
  if (plan.unlimited_stock === false && typeof plan.stock === 'number' && plan.stock <= 0) return null;
  const currency = text(plan.currency, 10);
  const amount = billing === 'renewal' ? plan.renewal_price : plan.initial_price;
  if (!/^[a-z]{3,5}$/i.test(currency) || typeof amount !== 'number' || !Number.isFinite(amount) || amount < 0) return null;
  const period = plan.billing_period;
  if (billing === 'renewal' && (typeof period !== 'number' || !Number.isInteger(period) || period <= 0)) return null;
  const interval = ({ 1: 'day', 7: 'week', 30: 'month', 365: 'year' } as Record<number, string>)[Number(period)] ?? `${Number(period)} days`;
  const price = amount === 0 && billing === 'one_time' ? 'Free' : `${money(amount, currency)}${billing === 'renewal' ? ` / ${interval}` : ''}`;
  const details: string[] = [];
  if (billing === 'renewal' && typeof plan.trial_period_days === 'number' && plan.trial_period_days > 0) details.push(`${plan.trial_period_days}-day trial`);
  if (billing === 'renewal' && typeof plan.initial_price === 'number' && plan.initial_price > 0) details.push(`${money(plan.initial_price, currency)} setup fee`);
  if (typeof plan.split_pay_required_payments === 'number' && plan.split_pay_required_payments > 1) details.push(`${plan.split_pay_required_payments} payments`);
  return { id: text(plan.id), title: text(plan.title) || (billing === 'renewal' ? 'Subscription' : 'One-time payment'),
    price, billing: billing === 'renewal' ? `Renews every ${Number(period)} ${Number(period) === 1 ? 'day' : 'days'}` : 'One-time payment', detail: details.join(' · ') };
}

function page<T>(value: unknown, normalize: (value: unknown) => T | null): CatalogPage<T> {
  const data = object(value);
  if (!Array.isArray(data.data) || !data.page_info || typeof data.page_info !== 'object') throw new CatalogError(502, 'Whop returned an unexpected catalog response. Try again.');
  const info = object(data.page_info);
  const cursor = info.end_cursor;
  if (info.has_next_page && (typeof cursor !== 'string' || !cursor || cursor.length > 2048)) throw new CatalogError(502, 'Whop returned an invalid catalog page. Try again.');
  return { items: data.data.map(normalize).filter((item): item is T => item !== null), nextCursor: info.has_next_page ? String(cursor) : null };
}

export function createCatalogRouter(fetcher: typeof fetch) {
  const router = Router();
  router.use((_req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });
  const read = async (environment: unknown, pathname: string, params: URLSearchParams) => {
    if (environment !== 'production' && environment !== 'sandbox') throw new CatalogError(400, 'Choose Sandbox or Production.');
    const host = environment === 'sandbox' ? 'sandbox-api.whop.com' : 'api.whop.com';
    const response = await fetcher(`https://${host}/api/v1${pathname}?${params}`, {
      redirect: 'error', signal: AbortSignal.timeout(10_000), headers: { Accept: 'application/json', 'Api-Version-Date': WHOP_API_VERSION },
    });
    if (!response.ok) throw new CatalogError(response.status === 404 ? 404 : 503,
      response.status === 404 ? 'This product is no longer available. Try another product or paste a checkout link.' : 'The Whop catalog is temporarily unavailable. Try again or paste a checkout link.');
    if (Number(response.headers.get('content-length')) > 2_000_000) throw new CatalogError(502, 'Whop returned an unexpected catalog response. Try again.');
    const body = await response.text();
    if (body.length > 2_000_000) throw new CatalogError(502, 'Whop returned an unexpected catalog response. Try again.');
    return JSON.parse(body) as unknown;
  };
  const paramsFor = (after: unknown) => {
    const params = new URLSearchParams({ first: '20' });
    if (after !== undefined) {
      if (typeof after !== 'string' || !after || after.length > 2048) throw new CatalogError(400, 'Choose a valid catalog page.');
      params.set('after', after);
    }
    return params;
  };
  router.get('/products', async (req, res, next) => {
    try {
      const query = req.query.query;
      if (typeof query !== 'string' || query.trim().length < 2 || query.length > 120) throw new CatalogError(400, 'Search with 2–120 characters.');
      const params = paramsFor(req.query.after);
      params.set('query', query.trim());
      const data = await read(req.query.environment, '/products', params);
      res.json(page(data, catalogProduct));
    } catch (error) { next(error); }
  });
  router.get('/products/:productId/plans', async (req, res, next) => {
    try {
      const productId = req.params.productId;
      if (!id.product.test(productId)) throw new CatalogError(400, 'Choose a valid Whop product.');
      const params = paramsFor(req.query.after);
      params.set('product_ids[]', productId);
      params.set('release_methods[]', 'buy_now');
      params.set('visibilities[]', 'visible');
      res.json(page(await read(req.query.environment, '/variants', params), value => catalogPlan(value, productId)));
    } catch (error) { next(error); }
  });
  router.use((error: unknown, _req: Request, res: Response, _next: NextFunction) => {
    res.status(error instanceof CatalogError ? error.status : 503).json({ error: error instanceof CatalogError ? error.message : 'The Whop catalog is temporarily unavailable. Try again or paste a checkout link.' });
  });
  return router;
}
