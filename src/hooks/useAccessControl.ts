import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

interface AccessStatus {
  id: string;
  trial_start_date: string | null;
  trial_end_date: string | null;
  has_active_subscription: boolean;
  subscription_expires_at: string | null;
  access_status: 'trial' | 'subscribed' | 'expired';
  has_access: boolean;
  subscription_status: string | null;
  current_period_end: number | null;
}

export function useAccessControl() {
  const [accessStatus, setAccessStatus] = useState<AccessStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    fetchAccessStatus();
  }, []);

  const fetchAccessStatus = async () => {
    try {
      setLoading(true);
      setError(null);

      // Verificar se o usuário é admin
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('is_admin')
          .eq('id', user.id)
          .maybeSingle();

        if (profile?.is_admin) {
          setIsAdmin(true);
          // Administradores têm acesso total sem restrições
          setAccessStatus({
            id: user.id,
            trial_start_date: null,
            trial_end_date: null,
            has_active_subscription: true,
            subscription_expires_at: null,
            access_status: 'subscribed',
            has_access: true,
            subscription_status: 'active',
            current_period_end: null
          });
          setLoading(false);
          return;
        }
      }

      const { data, error: fetchError } = await supabase
        .from('user_access_status')
        .select('*')
        .maybeSingle();

      if (fetchError) {
        throw fetchError;
      }

      setAccessStatus(data);
    } catch (err: any) {
      setError(err.message);
      console.error('[AccessControl] Error fetching access status:', err);
    } finally {
      setLoading(false);
    }
  };

  const getDaysRemaining = (): number | null => {
    if (!accessStatus) return null;

    if (accessStatus.access_status === 'trial' && accessStatus.trial_end_date) {
      const endDate = new Date(accessStatus.trial_end_date);
      const now = new Date();
      const diffTime = endDate.getTime() - now.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return Math.max(0, diffDays);
    }

    if (accessStatus.access_status === 'subscribed' && accessStatus.current_period_end) {
      const endDate = new Date(accessStatus.current_period_end * 1000);
      const now = new Date();
      const diffTime = endDate.getTime() - now.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return Math.max(0, diffDays);
    }

    return null;
  };

  return {
    accessStatus,
    loading,
    error,
    hasAccess: isAdmin || accessStatus?.has_access || false,
    isOnTrial: !isAdmin && accessStatus?.access_status === 'trial',
    isSubscribed: isAdmin || accessStatus?.access_status === 'subscribed',
    isExpired: !isAdmin && accessStatus?.access_status === 'expired',
    daysRemaining: isAdmin ? null : getDaysRemaining(),
    refetch: fetchAccessStatus,
    isAdmin,
  };
}
