import React from 'react';
import { Link } from 'react-router-dom';
import { Building2, DollarSign, TrendingUp, Calendar } from 'lucide-react';
import { useAppContext } from '../../context/AppContext';
import { useCalculations } from '../../hooks/useCalculations';
import Card from '../../components/UI/Card';
import Button from '../../components/UI/Button';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

const Dashboard: React.FC = () => {
  const { state } = useAppContext();
  const {
    faturamentoTotal,
    obrasAtivas,
    margemLucro,
    gastosTotais
  } = useCalculations();

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  console.log('[Dashboard] Renderizando com:', {
    isLoggedIn: state.isLoggedIn,
    userId: state.usuario.id,
    obrasCount: state.obras.length,
    obrasAtivasCount: obrasAtivas.length
  });

  if (state.isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Carregando dados...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-bolt-blue-600">Dashboard</h1>
          <p className="text-gray-600">Visão geral dos seus projetos e finanças</p>
        </div>
        <Link to="/obras">
          <Button>Nova Obra</Button>
        </Link>
      </div>

      {/* Cards KPI */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="p-6" hover>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Faturamento Total</p>
              <p className="text-2xl font-bold text-gray-900">{formatCurrency(faturamentoTotal)}</p>
            </div>
            <div className="h-12 w-12 bg-green-100 rounded-lg flex items-center justify-center">
              <DollarSign className="h-6 w-6 text-green-600" />
            </div>
          </div>
        </Card>

        <Card className="p-6" hover>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Obras Ativas</p>
              <p className="text-2xl font-bold text-gray-900">{obrasAtivas.length}</p>
            </div>
            <div className="h-12 w-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <Building2 className="h-6 w-6 text-blue-600" />
            </div>
          </div>
        </Card>

        <Card className="p-6" hover>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Margem de Lucro</p>
              <p className="text-2xl font-bold text-gray-900">{margemLucro.toFixed(1)}%</p>
            </div>
            <div className="h-12 w-12 bg-bolt-blue-100 rounded-lg flex items-center justify-center">
              <TrendingUp className="h-6 w-6 text-purple-600" />
            </div>
          </div>
        </Card>

        <Card className="p-6" hover>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Gastos Totais</p>
              <p className="text-2xl font-bold text-gray-900">{formatCurrency(gastosTotais)}</p>
            </div>
            <div className="h-12 w-12 bg-red-100 rounded-lg flex items-center justify-center">
              <Calendar className="h-6 w-6 text-red-600" />
            </div>
          </div>
        </Card>
      </div>

      {/* Lista de Obras */}
      <Card className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">Obras Ativas</h2>
          <Link to="/obras">
            <Button variant="secondary" size="sm">Ver todas</Button>
          </Link>
        </div>

        <div className="space-y-4">
          {obrasAtivas.length === 0 ? (
            <p className="text-gray-500 text-center py-8">Nenhuma obra ativa</p>
          ) : (
            obrasAtivas.map((obra) => {
              const gastoTotal = obra.gastos.reduce((acc, gasto) => acc + gasto.valorTotal, 0);
              const progresso = (gastoTotal / obra.orcamento) * 100;

              return (
                <Link key={obra.id} to={`/obra/${obra.id}`}>
                  <div className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-medium text-gray-900">{obra.nome}</h3>
                      <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">
                        Ativa
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 mb-2">{obra.endereco}</p>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600">
                        Orçamento: {formatCurrency(obra.orcamento)}
                      </span>
                      <span className="text-gray-900 font-medium">
                        {progresso.toFixed(0)}% executado
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })
          )}
        </div>
      </Card>
    </div>
  );
};

export default Dashboard;