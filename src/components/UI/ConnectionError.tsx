import { AlertCircle, RefreshCw } from 'lucide-react';
import { Button } from './Button';

interface ConnectionErrorProps {
  onRetry?: () => void;
}

export const ConnectionError: React.FC<ConnectionErrorProps> = ({ onRetry }) => {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-lg p-8 max-w-md w-full text-center">
        <div className="flex justify-center mb-4">
          <div className="bg-red-100 rounded-full p-3">
            <AlertCircle className="w-8 h-8 text-red-600" />
          </div>
        </div>

        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Problema de Conexão
        </h2>

        <p className="text-gray-600 mb-6">
          Não foi possível conectar ao servidor. Verifique sua conexão com a internet e as configurações do Supabase.
        </p>

        <div className="bg-gray-50 rounded-lg p-4 mb-6 text-left">
          <p className="text-sm font-semibold text-gray-700 mb-2">Possíveis causas:</p>
          <ul className="text-sm text-gray-600 space-y-1 list-disc list-inside">
            <li>Projeto Supabase inativo ou excluído</li>
            <li>Configurações incorretas no arquivo .env</li>
            <li>Problemas de rede ou firewall</li>
            <li>Supabase em manutenção</li>
          </ul>
        </div>

        {onRetry && (
          <Button
            onClick={onRetry}
            className="w-full flex items-center justify-center gap-2"
          >
            <RefreshCw className="w-4 h-4" />
            Tentar Novamente
          </Button>
        )}

        <p className="text-xs text-gray-500 mt-4">
          Se o problema persistir, entre em contato com o suporte técnico
        </p>
      </div>
    </div>
  );
};
