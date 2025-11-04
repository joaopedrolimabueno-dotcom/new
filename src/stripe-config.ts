export interface StripeProduct {
  id: string;
  priceId: string;
  name: string;
  description: string;
  price: number;
  currency: string;
  mode: 'payment' | 'subscription';
}

export const STRIPE_PRODUCTS: StripeProduct[] = [
  {
    id: 'prod_TIOa7BAiJx9l36',
    priceId: 'price_1SLnnY2MuSdZ7TsZIGPF9XQG',
    name: 'Obra Gestor',
    description: 'Gestor de Obras inteligente',
    price: 29.90,
    currency: 'BRL',
    mode: 'subscription'
  }
];

export const getProductByPriceId = (priceId: string): StripeProduct | undefined => {
  return STRIPE_PRODUCTS.find(product => product.priceId === priceId);
};