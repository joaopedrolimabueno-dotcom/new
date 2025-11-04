import React from 'react';
import { Crown, AlertCircle, Shield } from 'lucide-react';
import { useSubscription } from '../../hooks/useSubscription';
import { getProductByPriceId } from '../../stripe-config';
import { useAppContext } from '../../context/AppContext';

export function SubscriptionStatus() {
  const { subscription, loading } = useSubscription();
  const { checkIsAdmin } = useAppContext();
  const isAdmin = checkIsAdmin();

  // Administradores não precisam de assinatura
  if (isAdmin) {
    return (
      <div className="flex items-center space-x-2">
        <Shield className="h-4 w-4 text-blue-600" />
        <span className="text-sm text-blue-600 font-medium">Administrador</span>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center space-x-2">
        <div className="animate-pulse">
          <div className="h-4 bg-gray-200 rounded w-20"></div>
        </div>
      </div>
    );
  }

  if (!subscription || subscription.subscription_status === 'not_started') {
    return (
      <div className="flex items-center space-x-2 text-gray-500">
        <AlertCircle className="h-4 w-4" />
        <span className="text-sm">Sem assinatura</span>
      </div>
    );
  }

  const product = subscription.price_id ? getProductByPriceId(subscription.price_id) : null;
  const isActive = subscription.subscription_status === 'active';

  return (
    <div className="flex items-center space-x-2">
      <Crown className={`h-4 w-4 ${isActive ? 'text-yellow-500' : 'text-gray-400'}`} />
      <span className={`text-sm ${isActive ? 'text-green-600' : 'text-gray-500'}`}>
        {product?.name || 'Plano Desconhecido'}
      </span>
      {!isActive && (
        <span className="text-xs text-red-500 capitalize">
          ({subscription.subscription_status})
        </span>
      )}
    </div>
  );
}