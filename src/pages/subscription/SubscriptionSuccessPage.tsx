import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle, ArrowRight, Crown, Calendar, CreditCard, Sparkles } from 'lucide-react';
import { useAccessControl } from '../../hooks/useAccessControl';
import { supabase } from '../../lib/supabase';

interface ProfileData {
  nome: string;
  email: string;
  has_active_subscription: boolean;
  subscription_expires_at: string | null;
}

export function SubscriptionSuccessPage() {
  const { refetch } = useAccessControl();
  const [profileData, setProfileData] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Refetch subscription data after successful payment
    const timer = setTimeout(() => {
      refetch();
      fetchProfileData();
    }, 2000);

    return () => clearTimeout(timer);
  }, [refetch]);

  const fetchProfileData = async () => {
    try {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();

      if (user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('nome, email, has_active_subscription, subscription_expires_at')
          .eq('id', user.id)
          .single();

        if (profile) {
          setProfileData(profile);
        }
      }
    } catch (error) {
      console.error('Erro ao buscar dados do perfil:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'Indeterminado';
    return new Date(dateString).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-indigo-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl w-full space-y-6">
        <div className="text-center">
          <div className="mx-auto h-20 w-20 flex items-center justify-center rounded-full bg-gradient-to-br from-green-400 to-green-600 shadow-lg animate-pulse">
            <CheckCircle className="h-12 w-12 text-white" />
          </div>
          <h2 className="mt-6 text-4xl font-extrabold text-gray-900">
            Pagamento Confirmado!
          </h2>
          <p className="mt-2 text-lg text-gray-600">
            Sua assinatura foi ativada com sucesso
          </p>
        </div>

        {loading ? (
          <div className="bg-white rounded-2xl shadow-xl p-8 flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <span className="ml-3 text-gray-600">Carregando informações da conta...</span>
          </div>
        ) : (
          <>
            <div className="bg-white rounded-2xl shadow-xl p-8 space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-gray-200">
                <div className="flex items-center space-x-3">
                  <div className="h-12 w-12 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-xl flex items-center justify-center">
                    <Crown className="h-7 w-7 text-white" />
                  </div>
                  <div className="text-left">
                    <h3 className="text-xl font-bold text-gray-900">Obra Gestor Premium</h3>
                    <p className="text-sm text-green-600 font-medium">Assinatura Ativa</p>
                  </div>
                </div>
                <div className="px-4 py-2 bg-green-100 rounded-full">
                  <span className="text-sm font-bold text-green-700">ATIVO</span>
                </div>
              </div>

              <div className="space-y-4">
                <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-4">
                  <h4 className="text-sm font-semibold text-gray-700 mb-3 flex items-center">
                    <Sparkles className="h-4 w-4 mr-2 text-blue-600" />
                    Status da Conta
                  </h4>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Titular</span>
                      <span className="text-sm font-semibold text-gray-900">{profileData?.nome || 'Carregando...'}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Email</span>
                      <span className="text-sm font-medium text-gray-900">{profileData?.email || 'Carregando...'}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Plano</span>
                      <span className="text-sm font-semibold text-gray-900">Mensal - R$ 29,90</span>
                    </div>
                    <div className="flex items-center justify-between pt-2 border-t border-blue-200">
                      <span className="text-sm text-gray-600 flex items-center">
                        <Calendar className="h-4 w-4 mr-1" />
                        Válido até
                      </span>
                      <span className="text-sm font-semibold text-gray-900">
                        {formatDate(profileData?.subscription_expires_at || null)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-4">
                  <h4 className="text-sm font-semibold text-gray-700 mb-3">Recursos Liberados</h4>
                  <ul className="space-y-2">
                    <li className="flex items-center text-sm text-gray-700">
                      <CheckCircle className="h-4 w-4 text-green-600 mr-2 flex-shrink-0" />
                      Gestão ilimitada de obras
                    </li>
                    <li className="flex items-center text-sm text-gray-700">
                      <CheckCircle className="h-4 w-4 text-green-600 mr-2 flex-shrink-0" />
                      Controle financeiro completo
                    </li>
                    <li className="flex items-center text-sm text-gray-700">
                      <CheckCircle className="h-4 w-4 text-green-600 mr-2 flex-shrink-0" />
                      Relatórios e análises avançadas
                    </li>
                    <li className="flex items-center text-sm text-gray-700">
                      <CheckCircle className="h-4 w-4 text-green-600 mr-2 flex-shrink-0" />
                      Upload ilimitado de documentos e fotos
                    </li>
                    <li className="flex items-center text-sm text-gray-700">
                      <CheckCircle className="h-4 w-4 text-green-600 mr-2 flex-shrink-0" />
                      Suporte prioritário
                    </li>
                  </ul>
                </div>
              </div>

              <div className="bg-blue-50 rounded-xl p-4 border border-blue-100">
                <p className="text-sm text-blue-800 text-center">
                  <CreditCard className="h-4 w-4 inline mr-1" />
                  Você receberá um email de confirmação com todos os detalhes da sua assinatura.
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
              <Link
                to="/"
                className="flex-1 flex justify-center items-center py-4 px-6 border border-transparent rounded-xl shadow-lg text-base font-semibold text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all"
              >
                Ir para o Dashboard
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>

              <Link
                to="/perfil"
                className="flex-1 flex justify-center items-center py-4 px-6 border-2 border-gray-300 rounded-xl shadow-sm text-base font-semibold text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all"
              >
                Ver Meu Perfil
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}