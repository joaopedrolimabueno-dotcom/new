import React, { useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { useAccessControl } from '../../hooks/useAccessControl';
import { LoadingSpinner } from '../UI/LoadingSpinner';

interface AccessControlProps {
  children: React.ReactNode;
}

export function AccessControl({ children }: AccessControlProps) {
  const { hasAccess, loading, isExpired, accessStatus } = useAccessControl();

  useEffect(() => {
    if (!loading && accessStatus) {
      console.log('[AccessControl] Status:', {
        hasAccess,
        isExpired,
        accessStatus: accessStatus.access_status,
        trialEndDate: accessStatus.trial_end_date,
        subscriptionStatus: accessStatus.subscription_status
      });
    }
  }, [loading, hasAccess, isExpired, accessStatus]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  if (!hasAccess || isExpired) {
    console.log('[AccessControl] Acesso negado, redirecionando para /renew-subscription');
    return <Navigate to="/renew-subscription" replace />;
  }

  return <>{children}</>;
}
