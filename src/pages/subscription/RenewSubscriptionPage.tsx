import React, { useState, useEffect } from 'react';
import { AlertCircle, CreditCard, CheckCircle, Clock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAccessControl } from '../../hooks/useAccessControl';
import { createCheckoutSession } from '../../lib/stripe';
import { STRIPE_PRODUCTS } from '../../stripe-config';
import Card from '../../components/UI/Card';
import Button from '../../components/UI/Button';

export function RenewSubscriptionPage() {
  const navigate = useNavigate();
  const { accessStatus, isOnTrial, daysRemaining, isAdmin } = useAccessControl();
  const [isLoadingCheckout, setIsLoadingCheckout] = useState(false);

  // Administradores não precisam renovar assinatura
  useEffect(() => {
    if (isAdmin) {
      navigate('/dashboard', { replace: true });
    }
  }, [isAdmin, navigate]);

  const handleSubscribeClick = async () => {
    try {
      setIsLoadingCheckout(true);
      const product = STRIPE_PRODUCTS[0];

      const { url } = await createCheckoutSession({
        priceId: product.priceId,
        mode: product.mode,
        successUrl: `${window.location.origin}/subscription/success`,
        cancelUrl: `${window.location.origin}/renew-subscription`,
      });

      if (url) {
        window.location.href = url;
      }
    } catch (error) {
      console.error('Erro ao criar checkout:', error);
      alert('Erro ao iniciar checkout. Tente novamente.');
    } finally {
      setIsLoadingCheckout(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full">
        <Card className="p-8">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-red-100 rounded-full mb-4">
              <AlertCircle className="w-8 h-8 text-red-600" />
            </div>

            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              {isOnTrial ? 'Período de Teste Expirado' : 'Acesso Expirado'}
            </h1>

            <p className="text-gray-600 mb-6">
              {isOnTrial
                ? 'Seu período de teste de 7 dias terminou. Assine agora para continuar usando o Obra Gestor.'
                : 'Sua assinatura expirou. Renove agora para continuar gerenciando suas obras.'}
            </p>

            {daysRemaining !== null && daysRemaining > 0 && (
              <div className="inline-flex items-center gap-2 bg-orange-50 text-orange-700 px-4 py-2 rounded-lg border border-orange-200">
                <Clock className="w-4 h-4" />
                <span className="text-sm font-medium">
                  {daysRemaining} {daysRemaining === 1 ? 'dia restante' : 'dias restantes'}
                </span>
              </div>
            )}
          </div>

          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-6 mb-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-xl font-bold text-gray-900">Obra Gestor Premium</h3>
                <p className="text-sm text-gray-600">Plano Mensal</p>
              </div>
              <div className="text-right">
                <div className="flex items-baseline">
                  <span className="text-3xl font-bold text-blue-600">R$ 29,90</span>
                  <span className="text-gray-600 ml-1">/mês</span>
                </div>
                <p className="text-xs text-gray-500">Cancele quando quiser</p>
              </div>
            </div>

            <div className="border-t border-blue-200 pt-4 mb-4">
              <p className="text-sm font-medium text-gray-900 mb-3">Recursos inclusos:</p>
              <ul className="space-y-2">
                <li className="flex items-center text-sm text-gray-700">
                  <div className="w-5 h-5 rounded-full bg-green-500 flex items-center justify-center mr-3">
                    <CheckCircle className="w-3 h-3 text-white" />
                  </div>
                  Gestão ilimitada de obras e projetos
                </li>
                <li className="flex items-center text-sm text-gray-700">
                  <div className="w-5 h-5 rounded-full bg-green-500 flex items-center justify-center mr-3">
                    <CheckCircle className="w-3 h-3 text-white" />
                  </div>
                  Controle financeiro completo com relatórios
                </li>
                <li className="flex items-center text-sm text-gray-700">
                  <div className="w-5 h-5 rounded-full bg-green-500 flex items-center justify-center mr-3">
                    <CheckCircle className="w-3 h-3 text-white" />
                  </div>
                  Upload e gerenciamento de documentos
                </li>
                <li className="flex items-center text-sm text-gray-700">
                  <div className="w-5 h-5 rounded-full bg-green-500 flex items-center justify-center mr-3">
                    <CheckCircle className="w-3 h-3 text-white" />
                  </div>
                  Dashboard com análises e gráficos
                </li>
                <li className="flex items-center text-sm text-gray-700">
                  <div className="w-5 h-5 rounded-full bg-green-500 flex items-center justify-center mr-3">
                    <CheckCircle className="w-3 h-3 text-white" />
                  </div>
                  Geração de relatórios em PDF
                </li>
                <li className="flex items-center text-sm text-gray-700">
                  <div className="w-5 h-5 rounded-full bg-green-500 flex items-center justify-center mr-3">
                    <CheckCircle className="w-3 h-3 text-white" />
                  </div>
                  Suporte prioritário
                </li>
              </ul>
            </div>

            <Button
              onClick={handleSubscribeClick}
              disabled={isLoadingCheckout}
              className="w-full py-3"
            >
              <CreditCard className="w-5 h-5 mr-2" />
              {isLoadingCheckout ? 'Carregando...' : 'Assinar Agora'}
            </Button>
          </div>

          <div className="text-center">
            <p className="text-sm text-gray-500 mb-4">
              Pagamento seguro processado pelo Stripe
            </p>
            <button
              onClick={() => navigate('/perfil')}
              className="text-sm text-blue-600 hover:text-blue-700 font-medium"
            >
              Ver detalhes da conta
            </button>
          </div>
        </Card>
      </div>
    </div>
  );
}
