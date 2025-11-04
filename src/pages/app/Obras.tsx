import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Building2, Calendar, DollarSign } from 'lucide-react';
import { useAppContext } from '../../context/AppContext';
import Card from '../../components/UI/Card';
import Button from '../../components/UI/Button';
import Modal from '../../components/UI/Modal';
import NovaObraForm from '../../components/Forms/NovaObraForm';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

const Obras: React.FC = () => {
  const { state } = useAppContext();
  const [showModal, setShowModal] = useState(false);

  const obrasAtivas = state.obras.filter(obra => obra.status === 'ativa');

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  console.log('[Obras] Renderizando com:', {
    isLoggedIn: state.isLoggedIn,
    userId: state.usuario.id,
    totalObras: state.obras.length,
    obrasAtivas: obrasAtivas.length
  });

  if (state.isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Carregando obras...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-bolt-blue-600">Obras Ativas</h1>
          <p className="text-gray-600">Gerencie seus projetos em andamento</p>
        </div>
        <Button onClick={() => setShowModal(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Nova Obra
        </Button>
      </div>

      {/* Lista de Obras */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {obrasAtivas.map((obra) => {
          const gastoTotal = obra.gastos.reduce((acc, gasto) => acc + gasto.valorTotal, 0);
          const valorRestante = obra.orcamento - gastoTotal;
          const progresso = (gastoTotal / obra.orcamento) * 100;

          return (
            <Link key={obra.id} to={`/obra/${obra.id}`}>
              <Card className="p-6" hover>
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900 text-lg mb-1">{obra.nome}</h3>
                    <p className="text-gray-600 text-sm">{obra.endereco}</p>
                  </div>
                  <span className={`px-3 py-1 text-xs font-medium rounded-full ${
                    obra.status === 'ativa' ? 'bg-green-100 text-green-800' :
                    obra.status === 'concluida' ? 'bg-blue-100 text-blue-800' :
                    'bg-yellow-100 text-yellow-800'
                  }`}>
                    {obra.status === 'ativa' ? 'Ativa' : 
                     obra.status === 'concluida' ? 'Concluída' : 'Pausada'}
                  </span>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center text-gray-600">
                      <DollarSign className="h-4 w-4 mr-2" />
                      <span className="text-sm">Orçamento</span>
                    </div>
                    <span className="font-medium text-gray-900">
                      {formatCurrency(obra.orcamento)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center text-gray-600">
                      <Building2 className="h-4 w-4 mr-2" />
                      <span className="text-sm">Gasto</span>
                    </div>
                    <span className="font-medium text-gray-900">
                      {formatCurrency(gastoTotal)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center text-gray-600">
                      <Calendar className="h-4 w-4 mr-2" />
                      <span className="text-sm">Restante</span>
                    </div>
                    <span className={`font-medium ${
                      valorRestante >= 0 ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {formatCurrency(valorRestante)}
                    </span>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm text-gray-600">Progresso</span>
                      <span className="text-sm font-medium text-gray-900">
                        {progresso.toFixed(0)}%
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className="h-2 rounded-full transition-all duration-300 bg-bolt-blue-600"
                        style={{ width: `${Math.min(progresso, 100)}%` }}
                      />
                    </div>
                  </div>

                  <div className="pt-2 border-t border-gray-100">
                    <span className="text-xs text-gray-500">
                      Iniciado em {format(obra.dataInicio, 'dd/MM/yyyy', { locale: ptBR })}
                      {obra.dataFim && ` • Concluído em ${format(obra.dataFim, 'dd/MM/yyyy', { locale: ptBR })}`}
                    </span>
                  </div>
                </div>
              </Card>
            </Link>
          );
        })}
      </div>

      {obrasAtivas.length === 0 && (
        <div className="text-center py-12">
          <Building2 className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            Nenhuma obra ativa
          </h3>
          <p className="text-gray-600 mb-4">
            Comece criando sua primeira obra
          </p>
          <Button onClick={() => setShowModal(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Nova Obra
          </Button>
        </div>
      )}

      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title="Nova Obra"
        size="xl"
      >
        <NovaObraForm onClose={() => setShowModal(false)} />
      </Modal>
    </div>
  );
};

export default Obras;