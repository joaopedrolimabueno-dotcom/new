import React, { useState } from 'react';
import { TrendingUp, Building2, Calculator, DollarSign, CheckCircle, Eye, HelpCircle, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../../context/AppContext';
import { useCalculations } from '../../hooks/useCalculations';
import Card from '../../components/UI/Card';
import Button from '../../components/UI/Button';
import { InfoTooltip } from '../../components/UI/InfoTooltip';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { InvestmentCalculation } from '../../types/types';
import { CATEGORY_COLORS } from '../../lib/categoryColors';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

const Financeiro: React.FC = () => {
  const navigate = useNavigate();
  const { state } = useAppContext();
  const {
    obrasAtivas,
    obrasConcluidas,
    roiMedio,
    gastosTotais,
    faturamentoTotal,
    calcularROI
  } = useCalculations();

  console.log('[Financeiro] Renderizando com:', {
    isLoggedIn: state.isLoggedIn,
    userId: state.usuario.id,
    obrasAtivas: obrasAtivas.length,
    obrasConcluidas: obrasConcluidas.length,
    obrasFinalizadas: state.obrasFinalizadas.length
  });

  const [investmentData, setInvestmentData] = useState({
    investimentoTotal: '',
    valorVenda: '',
    anosInvestidos: '',
    mesesInvestidos: '',
    taxaJuros: '10.5'
  });
  const [investmentResult, setInvestmentResult] = useState<InvestmentCalculation | null>(null);
  const [showTooltip, setShowTooltip] = useState(false);
  const [showModal, setShowModal] = useState(false);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  // Dados para gráfico de gastos
  const categoriasGastos = obrasAtivas.reduce((acc: any, obra) => {
    obra.gastos.forEach(gasto => {
      acc[gasto.categoria] = (acc[gasto.categoria] || 0) + gasto.valorTotal;
    });
    return acc;
  }, {});

  const chartData = Object.entries(categoriasGastos).map(([categoria, valor]) => ({
    name: categoria,
    value: valor as number
  }));

  // Dados para gráfico de ROI por obra
  const roiData = state.obrasFinalizadas.map(obra => ({
    nome: obra.nome.length > 15 ? obra.nome.substring(0, 15) + '...' : obra.nome,
    roi: obra.roi
  }));

  if (state.isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Carregando dados financeiros...</p>
        </div>
      </div>
    );
  }

  const calcularInvestimento = () => {
    const investimento = Number(investmentData.investimentoTotal);
    const valorVenda = Number(investmentData.valorVenda);
    const anos = Number(investmentData.anosInvestidos) || 0;
    const meses = Number(investmentData.mesesInvestidos) || 0;

    let tempo = 0;
    if (anos && meses) {
      tempo = anos + (meses / 12);
    } else if (anos) {
      tempo = anos;
    } else if (meses) {
      tempo = meses / 12;
    }

    const taxa = Number(investmentData.taxaJuros) / 100;

    const custoOportunidade = investimento * Math.pow(1 + taxa, tempo);
    const valorizacao = valorVenda - investimento;
    const valorizacaoPercentual = (valorizacao / investimento) * 100;
    const retornoAnualizado = (Math.pow(valorVenda / investimento, 1 / tempo) - 1) * 100;

    let status: 'lucrativo' | 'neutro' | 'negativo';
    if (valorVenda > custoOportunidade) status = 'lucrativo';
    else if (Math.abs(valorVenda - custoOportunidade) < investimento * 0.05) status = 'neutro';
    else status = 'negativo';

    const result: InvestmentCalculation = {
      investimentoTotal: investimento,
      valorVenda,
      tempoInvestido: tempo,
      taxaJuros: taxa,
      custoOportunidade,
      valorizacao,
      valorizacaoPercentual,
      retornoAnualizado,
      status
    };

    setInvestmentResult(result);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-bolt-blue-600">Financeiro</h1>
          <p className="text-gray-600">Análise financeira e ROI dos seus projetos</p>
        </div>
      </div>

      {/* Cards de KPI */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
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
              <p className="text-sm font-medium text-gray-600">Obras Concluídas</p>
              <p className="text-2xl font-bold text-gray-900">{obrasConcluidas.length}</p>
            </div>
            <div className="h-12 w-12 bg-green-100 rounded-lg flex items-center justify-center">
              <Building2 className="h-6 w-6 text-green-600" />
            </div>
          </div>
        </Card>

        <Card className="p-6" hover>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">ROI Médio</p>
              <p className="text-2xl font-bold text-gray-900">{roiMedio.toFixed(1)}%</p>
            </div>
            <div className="h-12 w-12 bg-purple-100 rounded-lg flex items-center justify-center">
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
              <DollarSign className="h-6 w-6 text-red-600" />
            </div>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Gráfico de Pizza - Gastos */}
        <Card className="p-6">
          <div className="mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Distribuição de Gastos</h2>
            <p className="text-sm text-gray-600 mt-1">Obras ativas</p>
          </div>
          
          {chartData.length > 0 ? (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={chartData}
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                      label={({ percent }) => `${(percent * 100).toFixed(0)}%`}
                    >
                      {chartData.map((entry) => (
                        <Cell key={`cell-${entry.name}`} fill={CATEGORY_COLORS[entry.name]?.chart || '#6B7280'} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value: number) => formatCurrency(value)} />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="space-y-3">
                {chartData
                  .sort((a, b) => b.value - a.value)
                  .map((item) => {
                    const totalGastos = chartData.reduce((sum, cat) => sum + cat.value, 0);
                    const percentage = ((item.value / totalGastos) * 100).toFixed(1);
                    return (
                      <div
                        key={item.name}
                        className="group relative bg-gradient-to-r from-gray-50 to-white border border-gray-200 rounded-lg p-3 hover:shadow-md transition-all duration-200 hover:border-gray-300"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-start gap-2 flex-1 min-w-0">
                            <div
                              className="w-3 h-3 rounded-full mt-1 flex-shrink-0 ring-2 ring-white shadow-sm"
                              style={{ backgroundColor: CATEGORY_COLORS[item.name]?.chart || '#6B7280' }}
                            />
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-semibold text-gray-900 truncate">
                                {item.name}
                              </p>
                              <p className="text-xs text-gray-500 mt-0.5">
                                {formatCurrency(item.value)}
                              </p>
                            </div>
                          </div>
                          <div className="text-right flex-shrink-0">
                            <p className="text-lg font-bold text-gray-900">
                              {percentage}%
                            </p>
                          </div>
                        </div>
                        <div className="absolute bottom-0 left-0 right-0 h-1 bg-gray-100 rounded-b-lg overflow-hidden">
                          <div
                            className="h-full transition-all duration-300 group-hover:opacity-100 opacity-80"
                            style={{
                              width: `${percentage}%`,
                              backgroundColor: CATEGORY_COLORS[item.name]?.chart || '#6B7280'
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>
          ) : (
            <div className="text-center text-gray-500 py-12">
              <p>Nenhum gasto registrado</p>
            </div>
          )}
        </Card>

        {/* Gráfico de Barras - ROI por Obra */}
        <Card className="p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">ROI por Obra Concluída</h2>

          {state.obrasFinalizadas.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={roiData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="nome" />
                <YAxis />
                <Tooltip formatter={(value: number) => `${value.toFixed(1)}%`} />
                <Bar dataKey="roi" fill="#3A8DFF" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="text-center text-gray-500 py-12">
              <p>Nenhuma obra finalizada ainda</p>
            </div>
          )}
        </Card>
      </div>

      {/* Calculadora de Investimento Imobiliário */}
      <Card className="p-6">
        <div className="flex items-center mb-6">
          <Calculator className="h-6 w-6 text-bolt-blue-600 mr-3" />
          <h2 className="text-lg font-semibold text-gray-900">Cálculo de Valorização do Imóvel</h2>
          <div className="relative ml-2">
            <button
              onMouseEnter={() => setShowTooltip(true)}
              onMouseLeave={() => setShowTooltip(false)}
              onClick={() => setShowTooltip(!showTooltip)}
              className="text-blue-500 hover:text-blue-700 transition-colors focus:outline-none"
              aria-label="Informações sobre o cálculo"
            >
              <HelpCircle className="h-5 w-5" />
            </button>

            {showTooltip && (
              <div className="absolute left-0 top-8 z-50 w-80 bg-white rounded-lg shadow-xl border border-gray-200 p-4">
                <div className="text-sm text-gray-700 space-y-3">
                  <p className="font-semibold text-gray-900">Para que serve este cálculo:</p>
                  <p>
                    Este cálculo mostra quanto o seu imóvel se valorizou ao longo do tempo, considerando o investimento total realizado (terreno, materiais, mão de obra, impostos e custos financeiros) e o valor atual ou de venda do imóvel.
                  </p>
                  <p>
                    Ele também compara esse resultado com o rendimento médio de um investimento financeiro (como CDI ou Tesouro Direto), indicando se o investimento imobiliário teve uma rentabilidade superior ou inferior à renda fixa.
                  </p>
                  <button
                    onClick={() => {
                      setShowModal(true);
                      setShowTooltip(false);
                    }}
                    className="text-blue-600 hover:text-blue-800 font-medium text-sm underline"
                  >
                    Saiba mais
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="space-y-6">
            <div>
              <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                Investimento Total (R$)
                <InfoTooltip
                  label="Investimento Total"
                  content="Valor total aplicado no imóvel, incluindo terreno, materiais, mão de obra, impostos e custos financeiros. Use o total gasto do início ao fim da obra."
                  position="right"
                />
              </label>
              <input
                type="number"
                value={investmentData.investimentoTotal}
                onChange={(e) => setInvestmentData(prev => ({ ...prev, investimentoTotal: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-bolt-blue-500 focus:border-transparent"
                placeholder="500000"
              />
            </div>

            <div>
              <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                Valor de Venda / Mercado Atual (R$)
                <InfoTooltip
                  label="Valor de Venda / Mercado Atual"
                  content="Preço atual de venda ou valor de mercado do imóvel concluído. Serve para comparar com o investimento total e calcular a valorização."
                  position="right"
                />
              </label>
              <input
                type="number"
                value={investmentData.valorVenda}
                onChange={(e) => setInvestmentData(prev => ({ ...prev, valorVenda: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-bolt-blue-500 focus:border-transparent"
                placeholder="750000"
              />
            </div>

            <div>
              <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                Tempo Investido
                <InfoTooltip
                  label="Tempo Investido"
                  content="Tempo total desde o início da obra até a venda ou avaliação atual. Informe em anos e/ou meses para calcular o retorno anualizado."
                  position="right"
                />
              </label>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <input
                    type="number"
                    value={investmentData.anosInvestidos}
                    onChange={(e) => setInvestmentData(prev => ({ ...prev, anosInvestidos: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-bolt-blue-500 focus:border-transparent"
                    placeholder="Ex: 2"
                    min="0"
                    step="1"
                  />
                  <p className="text-xs text-gray-500 mt-1">Anos Investidos</p>
                </div>
                <div>
                  <input
                    type="number"
                    value={investmentData.mesesInvestidos}
                    onChange={(e) => {
                      const value = Number(e.target.value);
                      if (value >= 0 && value <= 12) {
                        setInvestmentData(prev => ({ ...prev, mesesInvestidos: e.target.value }));
                      }
                    }}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-bolt-blue-500 focus:border-transparent"
                    placeholder="Ex: 6"
                    min="0"
                    max="12"
                    step="1"
                  />
                  <p className="text-xs text-gray-500 mt-1">Meses Investidos</p>
                </div>
              </div>
            </div>

            <div>
              <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                Taxa de Juros Anual (%)
                <InfoTooltip
                  label="Taxa de Juros Anual"
                  content="Representa o custo de oportunidade do capital — quanto renderia se o dinheiro estivesse aplicado (ex: CDI, Tesouro Direto). Serve para comparar se a obra foi mais rentável que outros investimentos."
                  position="right"
                />
              </label>
              <input
                type="number"
                value={investmentData.taxaJuros}
                onChange={(e) => setInvestmentData(prev => ({ ...prev, taxaJuros: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-bolt-blue-500 focus:border-transparent"
                placeholder="10.5"
                step="0.1"
              />
            </div>

            <Button onClick={calcularInvestimento} className="w-full">
              <Calculator className="h-4 w-4 mr-2" />
              Calcular Valorização
            </Button>
          </div>

          {investmentResult && (
            <div className="space-y-4">
              <div className={`p-4 rounded-lg ${
                investmentResult.status === 'lucrativo' ? 'bg-green-50 border border-green-200' :
                investmentResult.status === 'neutro' ? 'bg-yellow-50 border border-yellow-200' :
                'bg-red-50 border border-red-200'
              }`}>
                <div className="flex items-center mb-2">
                  <TrendingUp className={`h-5 w-5 mr-2 ${
                    investmentResult.status === 'lucrativo' ? 'text-green-600' :
                    investmentResult.status === 'neutro' ? 'text-yellow-600' :
                    'text-red-600'
                  }`} />
                  <span className={`font-semibold ${
                    investmentResult.status === 'lucrativo' ? 'text-green-800' :
                    investmentResult.status === 'neutro' ? 'text-yellow-800' :
                    'text-red-800'
                  }`}>
                    {investmentResult.status === 'lucrativo' ? 'Investimento Lucrativo' : 'Prejuízo'}
                  </span>
                  <InfoTooltip
                    label="Status do Investimento"
                    content='Indica se o investimento foi vantajoso. "Investimento Lucrativo" → lucro; "Prejuízo" → valor de venda menor que o investimento total.'
                    position="right"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4">
                <div className="p-4 bg-gray-50 rounded-lg">
                  <p className="flex items-center text-sm text-gray-600">
                    Custo de Oportunidade (R$)
                    <InfoTooltip
                      label="Custo de Oportunidade"
                      content="Mostra quanto você teria ao final do período se aplicasse o mesmo valor investido na taxa de juros informada. Indica o rendimento alternativo do capital."
                      position="right"
                    />
                  </p>
                  <p className="text-lg font-semibold text-gray-900">
                    {formatCurrency(investmentResult.custoOportunidade)}
                  </p>
                </div>

                <div className="p-4 bg-gray-50 rounded-lg">
                  <p className="flex items-center text-sm text-gray-600">
                    Valorização Absoluta
                    <InfoTooltip
                      label="Valorização Absoluta"
                      content="Diferença entre o valor de venda e o total investido. Mostra o lucro em reais obtido com a obra."
                      position="right"
                    />
                  </p>
                  <p className={`text-lg font-semibold ${
                    investmentResult.valorizacao >= 0 ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {formatCurrency(investmentResult.valorizacao)}
                  </p>
                </div>

                <div className="p-4 bg-gray-50 rounded-lg">
                  <p className="flex items-center text-sm text-gray-600">
                    Valorização Percentual
                    <InfoTooltip
                      label="Valorização Percentual"
                      content="Lucro percentual em relação ao total investido. Indica quanto o imóvel valorizou em proporção ao investimento inicial."
                      position="right"
                    />
                  </p>
                  <p className={`text-lg font-semibold ${
                    investmentResult.valorizacaoPercentual >= 0 ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {investmentResult.valorizacaoPercentual.toFixed(1)}%
                  </p>
                </div>

                <div className="p-4 bg-gray-50 rounded-lg">
                  <p className="flex items-center text-sm text-gray-600">
                    Retorno Anualizado
                    <InfoTooltip
                      label="Retorno Anualizado"
                      content="Rentabilidade média ao ano, considerando o tempo investido. Facilita a comparação com outros tipos de investimento (como renda fixa)."
                      position="right"
                    />
                  </p>
                  <p className={`text-lg font-semibold ${
                    investmentResult.retornoAnualizado >= 0 ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {investmentResult.retornoAnualizado.toFixed(1)}%
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </Card>

      {/* Obras Finalizadas */}
      <Card className="p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-lg font-semibold text-gray-900 flex items-center">
              <CheckCircle className="h-5 w-5 text-green-600 mr-2" />
              Obras Finalizadas
            </h2>
            <p className="text-sm text-gray-600 mt-1">
              Histórico completo de projetos concluídos com análise financeira real
            </p>
          </div>
          <div className="text-right">
            <p className="text-3xl font-bold text-gray-900">{state.obrasFinalizadas.length}</p>
            <p className="text-sm text-gray-600">Projetos</p>
          </div>
        </div>

        {state.obrasFinalizadas.length > 0 ? (
          <div className="grid grid-cols-1 gap-4">
            {state.obrasFinalizadas.map((obra) => (
              <div
                key={obra.id}
                className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-all duration-200 hover:border-gray-300 bg-gradient-to-r from-white to-gray-50"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center mb-2">
                      <h3 className="text-lg font-semibold text-gray-900">{obra.nome}</h3>
                      <span
                        className={`ml-3 px-2 py-1 text-xs font-semibold rounded-full ${
                          obra.roi >= 20
                            ? 'bg-green-100 text-green-800'
                            : obra.roi >= 0
                            ? 'bg-yellow-100 text-yellow-800'
                            : 'bg-red-100 text-red-800'
                        }`}
                      >
                        ROI: {obra.roi.toFixed(1)}%
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 mb-3">{obra.endereco}</p>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div>
                        <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Finalização</p>
                        <p className="text-sm font-medium text-gray-900">
                          {format(obra.dataFinalizacao, 'dd/MM/yyyy', { locale: ptBR })}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Custo Total</p>
                        <p className="text-sm font-medium text-gray-900">{formatCurrency(obra.custoTotal)}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Valor de Venda</p>
                        <p className="text-sm font-medium text-green-600">{formatCurrency(obra.valorVenda)}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Lucro Líquido</p>
                        <p
                          className={`text-sm font-medium ${
                            obra.lucroLiquido >= 0 ? 'text-green-600' : 'text-red-600'
                          }`}
                        >
                          {formatCurrency(obra.lucroLiquido)}
                        </p>
                      </div>
                    </div>
                  </div>

                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => navigate(`/obras-finalizadas/${obra.id}`)}
                    className="ml-4"
                  >
                    <Eye className="h-4 w-4 mr-2" />
                    Ver Detalhes
                  </Button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <CheckCircle className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Nenhuma obra finalizada ainda</h3>
            <p className="text-gray-600 mb-4">
              Quando você finalizar uma obra, ela aparecerá aqui com todas as informações financeiras
            </p>
            <Button onClick={() => navigate('/obras')} variant="secondary">
              Ver Obras Ativas
            </Button>
          </div>
        )}
      </Card>

      {/* Modal explicativo */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50">
          <div className="bg-white rounded-lg shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
              <h3 className="text-xl font-bold text-gray-900">Entendendo o Cálculo de Valorização do Imóvel</h3>
              <button
                onClick={() => setShowModal(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
                aria-label="Fechar"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            <div className="px-6 py-6 space-y-6">
              <div>
                <p className="text-gray-700 leading-relaxed">
                  A valorização do imóvel representa o retorno financeiro sobre o investimento realizado.
                </p>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="font-semibold text-gray-900 mb-2">Fórmula usada:</p>
                <div className="bg-white rounded p-3 font-mono text-sm">
                  <p className="text-center text-gray-800">
                    ROI = [(Valor de Venda - Investimento Total) ÷ Investimento Total] × 100
                  </p>
                </div>
              </div>

              <div>
                <p className="text-gray-700 leading-relaxed">
                  Esse resultado mostra o percentual de ganho em relação ao valor investido.
                </p>
                <p className="text-gray-700 leading-relaxed mt-3">
                  Também é possível comparar com o rendimento médio de um investimento financeiro, considerando a taxa de juros anual informada.
                </p>
              </div>

              <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                <p className="font-semibold text-gray-900 mb-3">Exemplo:</p>
                <ul className="space-y-2 text-gray-700">
                  <li className="flex items-start">
                    <span className="font-medium mr-2">•</span>
                    <span>Investimento total: R$ 500.000</span>
                  </li>
                  <li className="flex items-start">
                    <span className="font-medium mr-2">•</span>
                    <span>Valor de venda: R$ 750.000</span>
                  </li>
                  <li className="flex items-start">
                    <span className="font-medium mr-2">•</span>
                    <span>Tempo investido: 3 anos</span>
                  </li>
                </ul>

                <div className="mt-4 pt-4 border-t border-gray-300">
                  <p className="font-semibold text-gray-900 mb-2">Resultado:</p>
                  <p className="text-gray-700 leading-relaxed">
                    Retorno total de <span className="font-bold text-green-600">50%</span> em 3 anos, equivalente a aproximadamente <span className="font-bold text-green-600">14,5% ao ano</span> — superior à média de rendimentos da renda fixa.
                  </p>
                </div>
              </div>

              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <p className="text-sm text-gray-700 leading-relaxed">
                  <span className="font-semibold">Dica:</span> Use este cálculo para comparar a rentabilidade real do seu investimento imobiliário com outras opções de investimento disponíveis no mercado, considerando o custo de oportunidade do capital investido.
                </p>
              </div>
            </div>

            <div className="sticky bottom-0 bg-gray-50 border-t border-gray-200 px-6 py-4">
              <button
                onClick={() => setShowModal(false)}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors"
              >
                Entendi
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Financeiro;