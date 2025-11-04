import React, { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { useAppContext } from '../../context/AppContext';
import { ShieldOff } from 'lucide-react';

interface AdminProtectedRouteProps {
  children: React.ReactNode;
}

const AdminProtectedRoute: React.FC<AdminProtectedRouteProps> = ({ children }) => {
  const { state, checkIsAdmin } = useAppContext();
  const [showTimeout, setShowTimeout] = useState(false);

  useEffect(() => {
    if (state.isLoading) {
      const timeoutId = setTimeout(() => {
        setShowTimeout(true);
      }, 8000);

      return () => clearTimeout(timeoutId);
    } else {
      setShowTimeout(false);
    }
  }, [state.isLoading]);

  if (state.isLoading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="text-center max-w-md px-4">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-amber-500 mx-auto mb-6"></div>
          <div className="space-y-2">
            <p className="text-lg font-medium text-white">Verificando Permissões</p>
            <p className="text-slate-400">Validando acesso administrativo...</p>
          </div>

          {showTimeout && (
            <div className="mt-6 p-4 bg-yellow-900/30 border border-yellow-600/50 rounded-lg">
              <p className="text-sm text-yellow-200 mb-3">
                A verificação está demorando mais que o esperado.
              </p>
              <button
                onClick={() => window.location.href = '/admin/login'}
                className="px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition-colors text-sm font-medium"
              >
                Ir para Login Admin
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (!state.isLoggedIn) {
    return <Navigate to="/admin/login" replace />;
  }

  if (!checkIsAdmin()) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
        <div className="max-w-md w-full">
          <div className="bg-slate-800 border border-slate-700 rounded-lg p-8 text-center">
            <div className="flex justify-center mb-4">
              <div className="h-16 w-16 bg-red-500/20 rounded-full flex items-center justify-center">
                <ShieldOff className="h-8 w-8 text-red-500" />
              </div>
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">Acesso Negado</h2>
            <p className="text-slate-400 mb-6">
              Você não possui permissões de administrador para acessar esta área.
            </p>
            <div className="space-y-3">
              <button
                onClick={() => window.location.href = '/'}
                className="w-full px-4 py-3 bg-bolt-blue-600 text-white rounded-lg hover:bg-bolt-blue-700 transition-colors font-medium"
              >
                Ir para Página Inicial
              </button>
              <button
                onClick={() => window.location.href = '/admin/login'}
                className="w-full px-4 py-3 bg-slate-700 text-slate-200 rounded-lg hover:bg-slate-600 transition-colors font-medium"
              >
                Login Administrativo
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};

export default AdminProtectedRoute;
