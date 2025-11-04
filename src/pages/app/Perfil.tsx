import React, { useState, useEffect } from 'react';
import { User, Building, Mail, Phone, Camera, AlertCircle, CheckCircle, CreditCard, Crown, Clock, XCircle } from 'lucide-react';
import { useAppContext } from '../../context/AppContext';
import Card from '../../components/UI/Card';
import Button from '../../components/UI/Button';
import PhotoUploadModal from '../../components/UI/PhotoUploadModal';
import { uploadProfilePhoto } from '../../lib/photoUpload';
import { createCheckoutSession, cancelSubscription } from '../../lib/stripe';
import { STRIPE_PRODUCTS } from '../../stripe-config';
import { useSubscription } from '../../hooks/useSubscription';
import { useAccessControl } from '../../hooks/useAccessControl';
import { supabase } from '../../lib/supabase';

const Perfil: React.FC = () => {
  const { state, dispatch, updateProfilePhoto, updateUserProfile, checkIsAdmin } = useAppContext();
  const { subscription, loading: subscriptionLoading } = useSubscription();
  const { isOnTrial, daysRemaining, accessStatus, isAdmin } = useAccessControl();
  const userIsAdmin = checkIsAdmin();
  const [isEditing, setIsEditing] = useState(false);
  const [isPhotoModalOpen, setIsPhotoModalOpen] = useState(false);
  const [uploadError, setUploadError] = useState<string>('');
  const [isSaving, setIsSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string>('');
  const [isLoadingCheckout, setIsLoadingCheckout] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);
  const [formData, setFormData] = useState({
    nome: state.usuario.nome,
    email: state.usuario.email,
    empresa: state.usuario.empresa,
    telefone: state.usuario.telefone
  });

  const [hasActiveSubscription, setHasActiveSubscription] = useState(false);
  const [subscriptionExpiresAt, setSubscriptionExpiresAt] = useState<string | null>(null);

  useEffect(() => {
    const fetchSubscriptionStatus = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: profile } = await supabase
        .from('profiles')
        .select('has_active_subscription, subscription_expires_at')
        .eq('id', user.id)
        .single();

      if (profile) {
        setHasActiveSubscription(profile.has_active_subscription || false);
        setSubscriptionExpiresAt(profile.subscription_expires_at);
      }
    };

    fetchSubscriptionStatus();
  }, []);

  const isSubscriptionActive = hasActiveSubscription;
  const subscriptionEndDate = subscriptionExpiresAt
    ? new Date(subscriptionExpiresAt).toLocaleDateString('pt-BR')
    : null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setUploadError('');
    setSuccessMessage('');
    setIsSaving(true);

    try {
      const result = await updateUserProfile(formData);

      if (result.success) {
        setSuccessMessage('Perfil atualizado com sucesso!');
        setIsEditing(false);
        setTimeout(() => setSuccessMessage(''), 5000);
      } else {
        setUploadError(result.error || 'Erro ao atualizar perfil');
      }
    } catch (error) {
      console.error('Erro ao atualizar perfil:', error);
      setUploadError('Erro inesperado ao atualizar perfil');
    } finally {
      setIsSaving(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handlePhotoUpload = async (file: File) => {
    setUploadError('');

    try {
      console.log('[Perfil] Iniciando upload de foto para usuário:', state.usuario.id);

      const result = await uploadProfilePhoto(state.usuario.id, file);

      if (result.error) {
        console.error('[Perfil] Erro no upload:', result.error);
        setUploadError(result.error);
        throw new Error(result.error);
      }

      console.log('[Perfil] Upload bem-sucedido, URL:', result.url);
      console.log('[Perfil] Atualizando perfil no banco de dados...');

      const success = await updateProfilePhoto(result.url);

      if (!success) {
        console.error('[Perfil] Falha ao atualizar perfil no banco');
        setUploadError('Erro ao salvar foto no perfil. Tente novamente.');
        throw new Error('Failed to update profile photo in database');
      }

      console.log('[Perfil] Foto de perfil atualizada com sucesso!');
    } catch (error) {
      console.error('[Perfil] Erro ao fazer upload:', error);
      throw error;
    }
  };

  const handleSubscribeClick = async () => {
    setIsLoadingCheckout(true);
    setUploadError('');

    try {
      const product = STRIPE_PRODUCTS[0];
      const { url } = await createCheckoutSession({
        priceId: product.priceId,
        mode: product.mode,
        successUrl: `${window.location.origin}/subscription/success`,
        cancelUrl: `${window.location.origin}/perfil`,
      });

      window.location.href = url;
    } catch (error) {
      console.error('Erro ao criar sessão de checkout:', error);
      setUploadError('Erro ao iniciar checkout. Tente novamente.');
      setIsLoadingCheckout(false);
    }
  };

  const handleCancelSubscription = async () => {
    setIsCancelling(true);
    setUploadError('');
    setSuccessMessage('');

    try {
      const result = await cancelSubscription();

      if (result.success) {
        setSuccessMessage('Sua assinatura foi cancelada com sucesso');
        setShowCancelConfirm(false);
        setHasActiveSubscription(false);
        setSubscriptionExpiresAt(new Date().toISOString());

        setTimeout(() => {
          window.location.href = '/renew-subscription';
        }, 2000);
      } else {
        throw new Error(result.error || 'Erro ao cancelar assinatura');
      }
    } catch (error) {
      console.error('Erro ao cancelar assinatura:', error);
      setUploadError(error instanceof Error ? error.message : 'Erro ao encerrar assinatura. Tente novamente.');
    } finally {
      setIsCancelling(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-bolt-blue-600">Perfil</h1>
          <p className="text-gray-600">Gerencie suas informações pessoais e da empresa</p>
        </div>
        <Button
          onClick={() => setIsEditing(!isEditing)}
          variant={isEditing ? 'secondary' : 'primary'}
        >
          {isEditing ? 'Cancelar' : 'Editar Perfil'}
        </Button>
      </div>

      {!userIsAdmin && isOnTrial && daysRemaining !== null && !isSubscriptionActive && (
        <div className="bg-gradient-to-r from-orange-50 to-amber-50 border-2 border-orange-200 rounded-lg p-4">
          <div className="flex items-start space-x-3">
            <div className="flex-shrink-0">
              <Clock className="h-6 w-6 text-orange-600" />
            </div>
            <div className="flex-1">
              <h3 className="text-sm font-semibold text-orange-900 mb-1">
                Período de Teste
              </h3>
              <p className="text-sm text-orange-700">
                Você tem <span className="font-bold">{daysRemaining} {daysRemaining === 1 ? 'dia' : 'dias'}</span> restantes
                no seu período de teste gratuito. Assine agora para continuar usando o Obra Gestor após o término do teste.
              </p>
            </div>
          </div>
        </div>
      )}

      {uploadError && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start space-x-3">
          <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <h3 className="text-sm font-semibold text-red-800 mb-1">
              Erro
            </h3>
            <p className="text-sm text-red-700">{uploadError}</p>
          </div>
          <button
            onClick={() => setUploadError('')}
            className="text-red-400 hover:text-red-600"
          >
            ×
          </button>
        </div>
      )}

      {successMessage && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex items-start space-x-3">
          <CheckCircle className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <h3 className="text-sm font-semibold text-green-800 mb-1">
              Sucesso
            </h3>
            <p className="text-sm text-green-700">{successMessage}</p>
          </div>
          <button
            onClick={() => setSuccessMessage('')}
            className="text-green-400 hover:text-green-600"
          >
            ×
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Avatar e Informações Básicas */}
        <Card className="p-6">
          <div className="text-center">
            <div className="relative inline-block mb-4">
              {state.usuario.avatarUrl ? (
                <img
                  src={state.usuario.avatarUrl}
                  alt={state.usuario.nome}
                  className="h-24 w-24 rounded-full object-cover mx-auto border-2 border-gray-200"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                    e.currentTarget.nextElementSibling?.classList.remove('hidden');
                  }}
                />
              ) : null}
              <div className={`h-24 w-24 rounded-full bg-bolt-blue-600 flex items-center justify-center mx-auto ${state.usuario.avatarUrl ? 'hidden' : ''}`}>
                <span className="text-2xl font-bold text-white">
                  {state.usuario.nome.charAt(0)}
                </span>
              </div>
              <button
                onClick={() => setIsPhotoModalOpen(true)}
                className="absolute bottom-0 right-0 h-8 w-8 bg-white rounded-full shadow-md flex items-center justify-center border-2 border-gray-200 hover:bg-gray-50 transition-colors"
              >
                <Camera className="h-4 w-4 text-gray-600" />
              </button>
            </div>
            
            <h2 className="text-xl font-semibold text-gray-900 mb-1">
              {state.usuario.nome}
            </h2>
            <p className="text-gray-600 mb-2">{state.usuario.empresa}</p>
            <p className="text-sm text-gray-500">{state.usuario.email}</p>
          </div>
        </Card>

        {/* Formulário de Edição */}
        <Card className="p-6 lg:col-span-2">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Informações Pessoais</h3>
          
          {isEditing ? (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="nome" className="block text-sm font-medium text-gray-700 mb-2">
                    Nome Completo
                  </label>
                  <input
                    type="text"
                    id="nome"
                    name="nome"
                    value={formData.nome}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-bolt-blue-500 focus:border-transparent"
                    required
                  />
                </div>

                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                    Email
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-bolt-blue-500 focus:border-transparent"
                    required
                  />
                </div>

                <div>
                  <label htmlFor="empresa" className="block text-sm font-medium text-gray-700 mb-2">
                    Nome da Empresa
                  </label>
                  <input
                    type="text"
                    id="empresa"
                    name="empresa"
                    value={formData.empresa}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-bolt-blue-500 focus:border-transparent"
                    required
                  />
                </div>

                <div>
                  <label htmlFor="telefone" className="block text-sm font-medium text-gray-700 mb-2">
                    Telefone
                  </label>
                  <input
                    type="tel"
                    id="telefone"
                    name="telefone"
                    value={formData.telefone}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-bolt-blue-500 focus:border-transparent"
                    required
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-3">
                <Button
                  variant="secondary"
                  type="button"
                  onClick={() => {
                    setIsEditing(false);
                    setUploadError('');
                    setFormData({
                      nome: state.usuario.nome,
                      email: state.usuario.email,
                      empresa: state.usuario.empresa,
                      telefone: state.usuario.telefone
                    });
                  }}
                  disabled={isSaving}
                >
                  Cancelar
                </Button>
                <Button type="submit" disabled={isSaving}>
                  {isSaving ? 'Salvando...' : 'Salvar Alterações'}
                </Button>
              </div>
            </form>
          ) : (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="flex items-center space-x-3">
                  <div className="h-10 w-10 bg-blue-100 rounded-lg flex items-center justify-center">
                    <User className="h-5 w-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Nome Completo</p>
                    <p className="font-medium text-gray-900">{state.usuario.nome}</p>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <div className="h-10 w-10 bg-green-100 rounded-lg flex items-center justify-center">
                    <Mail className="h-5 w-5 text-green-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Email</p>
                    <p className="font-medium text-gray-900">{state.usuario.email}</p>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <div className="h-10 w-10 bg-bolt-blue-100 rounded-lg flex items-center justify-center">
                    <Building className="h-5 w-5 text-bolt-blue-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Empresa</p>
                    <p className="font-medium text-gray-900">{state.usuario.empresa}</p>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <div className="h-10 w-10 bg-orange-100 rounded-lg flex items-center justify-center">
                    <Phone className="h-5 w-5 text-orange-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Telefone</p>
                    <p className="font-medium text-gray-900">{state.usuario.telefone}</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </Card>
      </div>

      {/* Estatísticas do Usuário */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Estatísticas</h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center">
            <div className="text-2xl font-bold text-bolt-blue-600 mb-1">
              {state.obras.length}
            </div>
            <p className="text-sm text-gray-600">Total de Obras</p>
          </div>

          <div className="text-center">
            <div className="text-2xl font-bold text-green-600 mb-1">
              {state.obras.filter(obra => obra.status === 'ativa').length}
            </div>
            <p className="text-sm text-gray-600">Obras Ativas</p>
          </div>

          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600 mb-1">
              {state.obras.filter(obra => obra.status === 'concluida').length}
            </div>
            <p className="text-sm text-gray-600">Obras Concluídas</p>
          </div>
        </div>
      </Card>

      {/* Assinatura - Não mostrar para administradores */}
      {!userIsAdmin && (
      <Card className="p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Assinatura Premium</h3>
            <p className="text-sm text-gray-600">
              {isSubscriptionActive
                ? 'Você tem acesso a todos os recursos premium'
                : 'Tenha acesso a todos os recursos do Obra Gestor'
              }
            </p>
          </div>
          {isSubscriptionActive ? (
            <Crown className="h-8 w-8 text-yellow-500" />
          ) : (
            <CreditCard className="h-8 w-8 text-bolt-blue-600" />
          )}
        </div>

        {subscriptionLoading ? (
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-bolt-blue-600"></div>
          </div>
        ) : isSubscriptionActive ? (
          <div className="space-y-4">
            <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg p-4 border-2 border-green-200">
              <div className="flex items-center mb-4">
                <div className="flex-shrink-0 w-12 h-12 bg-green-500 rounded-full flex items-center justify-center">
                  <CheckCircle className="w-6 h-6 text-white" />
                </div>
                <div className="ml-4">
                  <h4 className="text-lg font-semibold text-gray-900">Assinatura Ativa</h4>
                  <p className="text-sm text-gray-600">
                    Status: <span className="font-medium text-green-600 capitalize">Ativa</span>
                  </p>
                </div>
              </div>

              <div className="space-y-3 mb-4">
                <div className="flex items-center justify-between py-2 border-t border-green-200">
                  <span className="text-sm text-gray-600">Plano</span>
                  <span className="text-sm font-medium text-gray-900">Obra Gestor Premium</span>
                </div>
                <div className="flex items-center justify-between py-2 border-t border-green-200">
                  <span className="text-sm text-gray-600">Valor</span>
                  <span className="text-sm font-medium text-gray-900">R$ 29,90/mês</span>
                </div>
                {subscriptionEndDate && (
                  <div className="flex items-center justify-between py-2 border-t border-green-200">
                    <span className="text-sm text-gray-600">Válido até</span>
                    <span className="text-sm font-medium text-gray-900">{subscriptionEndDate}</span>
                  </div>
                )}
              </div>

              <div className="bg-white rounded-lg p-3 mb-4">
                <p className="text-xs text-gray-500 mb-2 font-medium">Recursos inclusos:</p>
                <ul className="space-y-1">
                  <li className="flex items-center text-xs text-gray-600">
                    <div className="w-3 h-3 rounded-full bg-green-500 flex items-center justify-center mr-2">
                      <div className="w-1.5 h-1.5 bg-white rounded-full"></div>
                    </div>
                    Gestão ilimitada de obras
                  </li>
                  <li className="flex items-center text-xs text-gray-600">
                    <div className="w-3 h-3 rounded-full bg-green-500 flex items-center justify-center mr-2">
                      <div className="w-1.5 h-1.5 bg-white rounded-full"></div>
                    </div>
                    Controle financeiro completo
                  </li>
                  <li className="flex items-center text-xs text-gray-600">
                    <div className="w-3 h-3 rounded-full bg-green-500 flex items-center justify-center mr-2">
                      <div className="w-1.5 h-1.5 bg-white rounded-full"></div>
                    </div>
                    Relatórios e análises avançadas
                  </li>
                </ul>
              </div>

              <button
                onClick={() => setShowCancelConfirm(true)}
                className="w-full flex items-center justify-center space-x-2 py-2.5 px-4 bg-red-50 hover:bg-red-100 text-red-700 font-medium rounded-lg transition-colors border border-red-200"
              >
                <XCircle className="w-4 h-4" />
                <span>Encerrar Assinatura</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="bg-gradient-to-r from-bolt-blue-50 to-blue-50 rounded-lg p-4">
              <div className="flex items-baseline mb-2">
                <span className="text-3xl font-bold text-bolt-blue-600">R$ 29,90</span>
                <span className="text-gray-600 ml-2">/mês</span>
              </div>
              <p className="text-sm text-gray-600 mb-4">
                Cancele quando quiser, sem compromisso
              </p>

              <ul className="space-y-2 mb-4">
                <li className="flex items-center text-sm text-gray-700">
                  <div className="w-4 h-4 rounded-full bg-green-500 flex items-center justify-center mr-2">
                    <CheckCircle className="w-3 h-3 text-white" />
                  </div>
                  Gestão ilimitada de obras
                </li>
                <li className="flex items-center text-sm text-gray-700">
                  <div className="w-4 h-4 rounded-full bg-green-500 flex items-center justify-center mr-2">
                    <CheckCircle className="w-3 h-3 text-white" />
                  </div>
                  Controle financeiro completo
                </li>
                <li className="flex items-center text-sm text-gray-700">
                  <div className="w-4 h-4 rounded-full bg-green-500 flex items-center justify-center mr-2">
                    <CheckCircle className="w-3 h-3 text-white" />
                  </div>
                  Relatórios e dashboards
                </li>
                <li className="flex items-center text-sm text-gray-700">
                  <div className="w-4 h-4 rounded-full bg-green-500 flex items-center justify-center mr-2">
                    <CheckCircle className="w-3 h-3 text-white" />
                  </div>
                  Suporte prioritário
                </li>
              </ul>

              <Button
                onClick={handleSubscribeClick}
                disabled={isLoadingCheckout}
                className="w-full"
              >
                {isLoadingCheckout ? 'Carregando...' : 'Assinar Agora'}
              </Button>
            </div>
          </div>
        )}
      </Card>
      )}

      <PhotoUploadModal
        isOpen={isPhotoModalOpen}
        onClose={() => {
          setIsPhotoModalOpen(false);
          setUploadError('');
        }}
        onUpload={handlePhotoUpload}
        currentPhotoUrl={state.usuario.avatarUrl}
      />

      {showCancelConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center flex-shrink-0">
                <XCircle className="w-6 h-6 text-red-600" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-gray-900">Encerrar Assinatura</h3>
                <p className="text-sm text-gray-600">Esta ação não pode ser desfeita</p>
              </div>
            </div>

            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <p className="text-sm text-red-800">
                Ao encerrar sua assinatura, você perderá o acesso aos seguintes recursos:
              </p>
              <ul className="mt-3 space-y-2">
                <li className="flex items-center text-sm text-red-700">
                  <div className="w-1.5 h-1.5 bg-red-600 rounded-full mr-2"></div>
                  Gestão ilimitada de obras
                </li>
                <li className="flex items-center text-sm text-red-700">
                  <div className="w-1.5 h-1.5 bg-red-600 rounded-full mr-2"></div>
                  Controle financeiro completo
                </li>
                <li className="flex items-center text-sm text-red-700">
                  <div className="w-1.5 h-1.5 bg-red-600 rounded-full mr-2"></div>
                  Relatórios e análises avançadas
                </li>
              </ul>
            </div>

            <p className="text-sm text-gray-700">
              Tem certeza que deseja encerrar sua assinatura? Sua conta permanecerá ativa até o fim do período atual.
            </p>

            <div className="flex space-x-3 pt-2">
              <button
                onClick={() => setShowCancelConfirm(false)}
                disabled={isCancelling}
                className="flex-1 py-2.5 px-4 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Manter Assinatura
              </button>
              <button
                onClick={handleCancelSubscription}
                disabled={isCancelling}
                className="flex-1 py-2.5 px-4 bg-red-600 hover:bg-red-700 text-white font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
              >
                {isCancelling ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    <span>Encerrando...</span>
                  </>
                ) : (
                  <>
                    <XCircle className="w-4 h-4" />
                    <span>Confirmar Encerramento</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Perfil;