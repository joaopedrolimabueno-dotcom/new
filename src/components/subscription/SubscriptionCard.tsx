import React, { useState } from 'react';
import { Crown, CreditCard, Calendar, AlertCircle } from 'lucide-react';
import { STRIPE_PRODUCTS, getProductByPriceId } from '../../stripe-config';
import { useSubscription } from '../../hooks/useSubscription';
import { createCheckoutSession } from '../../lib/stripe';

export function SubscriptionCard() {
  const { subscription, loading: subscriptionLoading } = useSubscription();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const product = STRIPE_PRODUCTS[0]; // Obra Gestor product
  const isActive = subscription?.subscription_status === 'active';
  const currentProduct = subscription?.price_id ? getProductByPriceId(subscription.price_id) : null;

  const handleSubscribe = async () => {
    setLoading(true);
    setError('');

    try {
      const { url } = await createCheckoutSession({
        priceId: product.priceId,
        mode: product.mode,
        successUrl: `${window.location.origin}/subscription/success`,
        cancelUrl: `${window.location.origin}/subscription`,
      });

      if (url) {
        window.location.href = url;
      }
    } catch (err: any) {
      setError(err.message || 'Erro ao processar pagamento');
    } finally {
      setLoading(false);
    }
  };

  if (subscriptionLoading) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 rounded w-1/3 mb-4"></div>
          <div className="h-4 bg-gray-200 rounded w-2/3 mb-2"></div>
          <div className="h-4 bg-gray-200 rounded w-1/2"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden">
      <div className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center">
            <Crown className="h-6 w-6 text-yellow-500 mr-2" />
            <h3 className="text-lg font-semibold text-gray-900">{product.name}</h3>
          </div>
          {isActive && (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
              Ativo
            </span>
          )}
        </div>

        <p className="text-gray-600 mb-4">{product.description}</p>

        <div className="mb-6">
          <div className="flex items-baseline">
            <span className="text-3xl font-bold text-gray-900">
              R$ {product.price.toFixed(2).replace('.', ',')}
            </span>
            <span className="text-gray-500 ml-1">/mês</span>
          </div>
        </div>

        {isActive && currentProduct && (
          <div className="mb-6 p-4 bg-green-50 rounded-lg">
            <div className="flex items-center mb-2">
              <CreditCard className="h-4 w-4 text-green-600 mr-2" />
              <span className="text-sm font-medium text-green-800">
                Assinatura Ativa: {currentProduct.name}
              </span>
            </div>
            {subscription?.current_period_end && (
              <div className="flex items-center text-sm text-green-700">
                <Calendar className="h-4 w-4 mr-2" />
                <span>
                  Próxima cobrança: {new Date(subscription.current_period_end * 1000).toLocaleDateString('pt-BR')}
                </span>
              </div>
            )}
          </div>
        )}

        {error && (
          <div className="mb-4 p-4 bg-red-50 rounded-lg">
            <div className="flex items-center">
              <AlertCircle className="h-4 w-4 text-red-600 mr-2" />
              <span className="text-sm text-red-700">{error}</span>
            </div>
          </div>
        )}

        {!isActive && (
          <button
            onClick={handleSubscribe}
            disabled={loading}
            className="w-full bg-indigo-600 text-white py-2 px-4 rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? 'Processando...' : 'Assinar Agora'}
          </button>
        )}

        <div className="mt-4 text-xs text-gray-500 text-center">
          Pagamento seguro processado pelo Stripe
        </div>
      </div>
    </div>
  );
}