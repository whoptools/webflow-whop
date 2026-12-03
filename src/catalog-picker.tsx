import React, { useEffect, useRef, useState } from 'react';
import { Button, Callout, Heading, RadioGroup, Text, TextField } from 'frosted-ui';
import type { CatalogPage, CatalogPlan, CatalogProduct, CatalogSelection } from './catalog';
import type { CheckoutConfig } from './config';
declare const __API_ORIGIN__: string;

function ProductImage({ product }: { product: CatalogProduct }) {
  const [failed, setFailed] = useState(false);
  return product.image && !failed ? <img className="product-image" src={product.image} alt="" referrerPolicy="no-referrer" onError={() => setFailed(true)} />
    : <span className="product-image product-initial" aria-hidden="true">{product.title.slice(0, 1)}</span>;
}

export function CatalogPicker({ environment, selected, onSelect, onClear }: {
  environment: CheckoutConfig['environment']; selected: CatalogSelection | null;
  onSelect: (selection: CatalogSelection) => void; onClear: () => void;
}) {
  const [query, setQuery] = useState('');
  const [searched, setSearched] = useState('');
  const [products, setProducts] = useState<CatalogPage<CatalogProduct>>({ items: [], nextCursor: null });
  const [product, setProduct] = useState<CatalogProduct | null>(null);
  const [plans, setPlans] = useState<CatalogPage<CatalogPlan>>({ items: [], nextCursor: null });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const active = useRef<AbortController | null>(null);
  const retry = useRef<() => void>(() => {});
  useEffect(() => () => active.current?.abort(), []);

  const request = async <T,>(pathname: string, params: URLSearchParams, signal: AbortSignal): Promise<CatalogPage<T>> => {
    params.set('environment', environment);
    const response = await fetch(`${__API_ORIGIN__}/api/catalog/${pathname}?${params}`, { signal });
    if (!response.headers.get('content-type')?.includes('application/json')) throw new Error('The Whop catalog could not be loaded. Try again or paste a checkout link.');
    const result = await response.json() as CatalogPage<T> & { error?: string };
    if (!response.ok) throw new Error(result.error ?? 'The Whop catalog could not be loaded.');
    return result;
  };
  const run = async (operation: (signal: AbortSignal) => Promise<void>, again: () => void) => {
    active.current?.abort();
    const controller = new AbortController(); active.current = controller;
    retry.current = again; setLoading(true); setError('');
    try { await operation(controller.signal); }
    catch (reason) { if (!controller.signal.aborted) setError(reason instanceof Error ? reason.message : 'The Whop catalog could not be loaded.'); }
    finally { if (!controller.signal.aborted) setLoading(false); }
  };
  const search = (term: string, after?: string) => {
    const value = term.trim();
    if (value.length < 2) { setError('Enter at least two characters to search.'); return; }
    if (!after) { setProduct(null); setPlans({ items: [], nextCursor: null }); setProducts({ items: [], nextCursor: null }); onClear(); }
    setSearched(value);
    void run(async signal => {
      const params = new URLSearchParams({ query: value }); if (after) params.set('after', after);
      const page = await request<CatalogProduct>('products', params, signal);
      if (!signal.aborted) setProducts(old => ({ items: after ? unique([...old.items, ...page.items]) : page.items, nextCursor: page.nextCursor === after ? null : page.nextCursor }));
    }, () => search(value, after));
  };
  const chooseProduct = (next: CatalogProduct, after?: string) => {
    if (!after) { setProduct(next); setPlans({ items: [], nextCursor: null }); onClear(); }
    void run(async signal => {
      const params = new URLSearchParams(); if (after) params.set('after', after);
      const page = await request<CatalogPlan>(`products/${next.id}/plans`, params, signal);
      if (!signal.aborted) setPlans(old => ({ items: after ? unique([...old.items, ...page.items]) : page.items, nextCursor: page.nextCursor === after ? null : page.nextCursor }));
    }, () => chooseProduct(next, after));
  };

  return <div className="catalog-picker" aria-busy={loading}>
    {!product ? <>
      <form className="catalog-search" onSubmit={event => { event.preventDefault(); search(query); }}>
        <Text render={<label htmlFor="catalog-search" />} size="2" weight="medium">Search public Whop products</Text>
        <div className="search-row"><TextField.Input id="catalog-search" type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Product or business name" maxLength={120} autoComplete="off" />
          <Button type="submit" variant="surface" disabled={query.trim().length < 2} loading={loading}>Search</Button></div>
      </form>
      {!searched && <Text render={<p />} size="2" color="gray" className="help">Find your product, then choose its payment plan. For private or unlisted plans, use Paste a link.</Text>}
      {products.items.length > 0 && <ul className="catalog-list" aria-label="Whop products">{products.items.map(item => <li key={item.id}>
        <Button className="catalog-row product-row" variant="ghost" color="gray" onClick={() => chooseProduct(item)}>
          <ProductImage product={item} /><span className="catalog-copy"><strong>{item.title}</strong><span>{item.business}</span></span><span className="row-arrow" aria-hidden="true">→</span>
        </Button>
      </li>)}</ul>}
      {searched && !loading && !error && !products.items.length && <Text render={<p />} className="help" role="status">{products.nextCursor ? 'No public products on this page. Try More products.' : `No public products found for “${searched}”. Try the business name or paste a checkout link.`}</Text>}
      {products.nextCursor && <Button variant="surface" disabled={loading} className="catalog-more" onClick={() => search(searched, products.nextCursor ?? undefined)}>More products</Button>}
    </> : <>
      <div className="selected-product"><ProductImage key={product.id} product={product} /><div className="catalog-copy"><strong>{product.title}</strong><span>{product.business}</span></div>
        <Button variant="ghost" color="gray" size="1" onClick={() => { active.current?.abort(); setLoading(false); setError(''); setProduct(null); onClear(); }}>Change product</Button></div>
      <Heading render={<h3 />} size="2" className="plan-heading">Choose a plan</Heading>
      <RadioGroup.Root<string | null> className="catalog-plan-list" color="orange" aria-label="Payment plans" value={selected?.plan.id ?? null} onValueChange={value => { const plan = plans.items.find(item => item.id === value); if (plan) onSelect({ product, plan }); }}>
        {plans.items.map(plan => <RadioGroup.Item key={plan.id} value={plan.id} className={`catalog-row plan-row ${selected?.plan.id === plan.id ? 'is-selected' : ''}`}>
          <span className="catalog-copy"><strong>{plan.title}</strong><span>{plan.billing}</span>{plan.detail && <span>{plan.detail}</span>}</span><strong className="plan-price">{plan.price}</strong>
        </RadioGroup.Item>)}
      </RadioGroup.Root>
      {!loading && !error && !plans.items.length && <Text render={<p />} className="help" role="status">{plans.nextCursor ? 'No available plans on this page. Try More plans.' : 'No public payment plans are available for this product. Choose another product or paste a checkout link.'}</Text>}
      {plans.nextCursor && <Button variant="surface" disabled={loading} className="catalog-more" onClick={() => chooseProduct(product, plans.nextCursor ?? undefined)}>More plans</Button>}
    </>}
    {loading && <Text render={<p />} size="2" color="gray" className="catalog-status" role="status">{product ? 'Loading plans…' : 'Searching Whop…'}</Text>}
    {error && <Callout.Root color="danger" role="alert" className="catalog-error"><Callout.Description>{error}</Callout.Description><Button size="1" variant="surface" onClick={() => retry.current()}>Try again</Button></Callout.Root>}
  </div>;
}

function unique<T extends { id: string }>(items: T[]): T[] { return [...new Map(items.map(item => [item.id, item])).values()]; }
