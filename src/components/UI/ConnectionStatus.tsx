import React, { useState } from 'react';
import { Wifi, WifiOff, RefreshCw } from 'lucide-react';
import { performFullHealthCheck, HealthCheckResult } from '../../lib/connectionHealthCheck';

const ConnectionStatus: React.FC = () => {
  const [isChecking, setIsChecking] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [healthStatus, setHealthStatus] = useState<{
    auth: HealthCheckResult;
    database: HealthCheckResult;
    overall: boolean;
  } | null>(null);

  const checkConnection = async () => {
    setIsChecking(true);
    try {
      const result = await performFullHealthCheck();
      setHealthStatus(result);
      setShowDetails(true);
    } catch (error) {
      console.error('Error checking connection:', error);
    } finally {
      setIsChecking(false);
    }
  };

  return (
    <div className="fixed bottom-4 right-4 z-50">
      <button
        onClick={checkConnection}
        disabled={isChecking}
        className="bg-white shadow-lg rounded-full p-3 hover:shadow-xl transition-all duration-200 border border-gray-200"
        title="Verificar conexão com Supabase"
      >
        {isChecking ? (
          <RefreshCw className="h-5 w-5 text-bolt-blue-600 animate-spin" />
        ) : healthStatus?.overall ? (
          <Wifi className="h-5 w-5 text-green-600" />
        ) : (
          <WifiOff className="h-5 w-5 text-gray-400" />
        )}
      </button>

      {showDetails && healthStatus && (
        <div className="absolute bottom-16 right-0 bg-white shadow-xl rounded-lg p-4 w-80 border border-gray-200">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-gray-900">Status da Conexão</h3>
            <button
              onClick={() => setShowDetails(false)}
              className="text-gray-400 hover:text-gray-600"
            >
              ×
            </button>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between p-2 bg-gray-50 rounded">
              <span className="text-sm text-gray-600">Autenticação</span>
              <div className="flex items-center space-x-2">
                <span className="text-xs text-gray-500">
                  {healthStatus.auth.latency.toFixed(0)}ms
                </span>
                {healthStatus.auth.isHealthy ? (
                  <span className="text-green-600 text-sm font-medium">OK</span>
                ) : (
                  <span className="text-red-600 text-sm font-medium">Falha</span>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between p-2 bg-gray-50 rounded">
              <span className="text-sm text-gray-600">Banco de Dados</span>
              <div className="flex items-center space-x-2">
                <span className="text-xs text-gray-500">
                  {healthStatus.database.latency.toFixed(0)}ms
                </span>
                {healthStatus.database.isHealthy ? (
                  <span className="text-green-600 text-sm font-medium">OK</span>
                ) : (
                  <span className="text-red-600 text-sm font-medium">Falha</span>
                )}
              </div>
            </div>

            {(!healthStatus.auth.isHealthy || !healthStatus.database.isHealthy) && (
              <div className="mt-3 p-2 bg-red-50 border border-red-200 rounded">
                <p className="text-xs text-red-800">
                  {healthStatus.auth.error || healthStatus.database.error}
                </p>
              </div>
            )}

            <div className="mt-3 pt-3 border-t border-gray-200">
              <p className="text-xs text-gray-500">
                Última verificação: {healthStatus.auth.timestamp.toLocaleTimeString()}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ConnectionStatus;
