export type CatalogProduct = {
  id: string;
  title: string;
  business: string;
  image: string | null;
};

export type CatalogPlan = {
  id: string;
  title: string;
  price: string;
  billing: string;
  detail: string;
};

export type CatalogPage<T> = { items: T[]; nextCursor: string | null };
export type CatalogSelection = { product: CatalogProduct; plan: CatalogPlan };
