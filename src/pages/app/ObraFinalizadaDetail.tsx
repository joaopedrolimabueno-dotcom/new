import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  DollarSign,
  TrendingUp,
  FileText,
  Download,
  Calendar,
  Users,
  Building2
} from 'lucide-react';
import { useAppContext } from '../../context/AppContext';
import Card from '../../components/UI/Card';
import Button from '../../components/UI/Button';
import FileList from '../../components/UI/FileList';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { format, differenceInDays } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { CATEGORY_COLORS } from '../../lib/categoryColors';
import { generateObraFinalizadaPDF } from '../../lib/pdfGenerator';

const ObraFinalizadaDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { state } = useAppContext();
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);

  const obra = state.obrasFinalizadas.find(o => o.id === id);

  if (!obra) {
    return (
      <div className="text-center py-12">
        <h2 className="text-xl font-semibold text-gray-900 mb-2">Obra finalizada não encontrada</h2>
        <Button onClick={() => navigate('/financeiro')}>Voltar para Financeiro</Button>
      </div>
    );
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const categorias = obra.gastosSnapshot.reduce((acc: any, gasto) => {
    acc[gasto.categoria] = (acc[gasto.categoria] || 0) + gasto.valorTotal;
    return acc;
  }, {});

  const chartData = Object.entries(categorias).map(([categoria, valor]) => ({
    name: categoria,
    value: valor as number
  }));

  const duracaoObra = differenceInDays(obra.dataFinalizacao, obra.dataInicio);
  const duracaoVenda = obra.dataVenda
    ? differenceInDays(obra.dataVenda, obra.dataFinalizacao)
    : null;

  const handleExportPDF = async () => {
    try {
      setIsGeneratingPDF(true);
      await generateObraFinalizadaPDF(obra);
    } catch (error) {
      console.error('Erro ao gerar PDF:', error);
      alert('Erro ao gerar o relatório PDF. Tente novamente.');
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="mb-2">
        <button
          onClick={() => navigate('/financeiro')}
          className="inline-flex items-center px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-medium rounded-lg shadow-md transition-all duration-200 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Voltar
        </button>
      </div>

      <div className="bg-gradient-to-br from-green-50 to-green-100 p-8 rounded-xl shadow-lg mb-6">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center mb-2">
              <h1 className="text-3xl font-bold text-gray-900 tracking-tight">{obra.nome}</h1>
              <span className="ml-4 px-3 py-1 bg-green-600 text-white text-sm font-semibold rounded-full">
                Finalizada
              </span>
            </div>
            <p className="text-gray-700 text-base mb-6">{obra.endereco}</p>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 bg-green-200/30 rounded-lg p-5 backdrop-blur-sm">
              <div className="flex flex-col">
                <span className="text-xs font-semibold text-green-700 uppercase tracking-wider mb-1">Tipo</span>
                <span className="text-sm text-gray-900 font-medium">{obra.tipoObra}</span>
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-semibold text-green-700 uppercase tracking-wider mb-1">Subtipo</span>
                <span className="text-sm text-gray-900 font-medium">{obra.subtipoObra}</span>
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-semibold text-green-700 uppercase tracking-wider mb-1">Responsável</span>
                <span className="text-sm text-gray-900 font-medium">{obra.responsavel}</span>
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-semibold text-green-700 uppercase tracking-wider mb-1">Duração</span>
                <span className="text-sm text-gray-900 font-medium">{duracaoObra} dias</span>
              </div>
            </div>
          </div>

          <Button onClick={handleExportPDF} disabled={isGeneratingPDF} className="ml-6">
            {isGeneratingPDF ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Gerando...
              </>
            ) : (
              <>
                <Download className="h-4 w-4 mr-2" />
                Baixar PDF
              </>
            )}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Custo Total</p>
              <p className="text-2xl font-bold text-gray-900">{formatCurrency(obra.custoTotal)}</p>
            </div>
            <div className="h-12 w-12 bg-red-100 rounded-lg flex items-center justify-center">
              <DollarSign className="h-6 w-6 text-red-600" />
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Valor de Venda</p>
              <p className="text-2xl font-bold text-gray-900">{formatCurrency(obra.valorVenda)}</p>
            </div>
            <div className="h-12 w-12 bg-green-100 rounded-lg flex items-center justify-center">
              <DollarSign className="h-6 w-6 text-green-600" />
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Lucro Líquido</p>
              <p
                className={`text-2xl font-bold ${
                  obra.lucroLiquido >= 0 ? 'text-green-600' : 'text-red-600'
                }`}
              >
                {formatCurrency(obra.lucroLiquido)}
              </p>
            </div>
            <div className={`h-12 w-12 rounded-lg flex items-center justify-center ${
              obra.lucroLiquido >= 0 ? 'bg-green-100' : 'bg-red-100'
            }`}>
              <TrendingUp className={`h-6 w-6 ${
                obra.lucroLiquido >= 0 ? 'text-green-600' : 'text-red-600'
              }`} />
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">ROI</p>
              <p
                className={`text-2xl font-bold ${
                  obra.roi >= 20
                    ? 'text-green-600'
                    : obra.roi >= 0
                    ? 'text-yellow-600'
                    : 'text-red-600'
                }`}
              >
                {obra.roi.toFixed(1)}%
              </p>
            </div>
            <div className={`h-12 w-12 rounded-lg flex items-center justify-center ${
              obra.roi >= 20
                ? 'bg-green-100'
                : obra.roi >= 0
                ? 'bg-yellow-100'
                : 'bg-red-100'
            }`}>
              <TrendingUp className={`h-6 w-6 ${
                obra.roi >= 20
                  ? 'text-green-600'
                  : obra.roi >= 0
                  ? 'text-yellow-600'
                  : 'text-red-600'
              }`} />
            </div>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <Calendar className="h-5 w-5 mr-2 text-blue-600" />
            Informações Temporais
          </h2>
          <div className="space-y-4">
            <div className="flex justify-between items-center pb-3 border-b border-gray-200">
              <span className="text-sm text-gray-600">Data de Início</span>
              <span className="text-sm font-medium text-gray-900">
                {format(obra.dataInicio, 'dd/MM/yyyy', { locale: ptBR })}
              </span>
            </div>
            <div className="flex justify-between items-center pb-3 border-b border-gray-200">
              <span className="text-sm text-gray-600">Data de Finalização</span>
              <span className="text-sm font-medium text-gray-900">
                {format(obra.dataFinalizacao, 'dd/MM/yyyy', { locale: ptBR })}
              </span>
            </div>
            {obra.dataVenda && (
              <>
                <div className="flex justify-between items-center pb-3 border-b border-gray-200">
                  <span className="text-sm text-gray-600">Data de Venda</span>
                  <span className="text-sm font-medium text-gray-900">
                    {format(obra.dataVenda, 'dd/MM/yyyy', { locale: ptBR })}
                  </span>
                </div>
                <div className="flex justify-between items-center pb-3 border-b border-gray-200">
                  <span className="text-sm text-gray-600">Tempo até Venda</span>
                  <span className="text-sm font-medium text-gray-900">{duracaoVenda} dias</span>
                </div>
              </>
            )}
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Duração Total da Obra</span>
              <span className="text-sm font-medium text-gray-900">{duracaoObra} dias</span>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <Users className="h-5 w-5 mr-2 text-blue-600" />
            Informações de Venda
          </h2>
          <div className="space-y-4">
            <div className="flex justify-between items-center pb-3 border-b border-gray-200">
              <span className="text-sm text-gray-600">Comprador</span>
              <span className="text-sm font-medium text-gray-900">{obra.nomeComprador}</span>
            </div>
            <div className="flex justify-between items-center pb-3 border-b border-gray-200">
              <span className="text-sm text-gray-600">Meio de Pagamento</span>
              <span className="text-sm font-medium text-gray-900">{obra.meioPagamento}</span>
            </div>
            <div className="flex justify-between items-center pb-3 border-b border-gray-200">
              <span className="text-sm text-gray-600">Margem de Lucro</span>
              <span
                className={`text-sm font-medium ${
                  obra.margemLucro >= 0 ? 'text-green-600' : 'text-red-600'
                }`}
              >
                {obra.margemLucro.toFixed(1)}%
              </span>
            </div>
            {obra.tamanhoTerreno && (
              <div className="flex justify-between items-center pb-3 border-b border-gray-200">
                <span className="text-sm text-gray-600">Tamanho do Terreno</span>
                <span className="text-sm font-medium text-gray-900">{obra.tamanhoTerreno} m²</span>
              </div>
            )}
            {obra.areaConstruida && (
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Área Construída</span>
                <span className="text-sm font-medium text-gray-900">{obra.areaConstruida} m²</span>
              </div>
            )}
          </div>
        </Card>
      </div>

      <Card className="p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
          <Building2 className="h-5 w-5 mr-2 text-blue-600" />
          Análise Orçamentária
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-4 bg-blue-50 rounded-lg">
            <p className="text-sm text-gray-600 mb-1">Orçamento Estimado</p>
            <p className="text-2xl font-bold text-gray-900">{formatCurrency(obra.orcamentoEstimado)}</p>
          </div>
          <div className="p-4 bg-red-50 rounded-lg">
            <p className="text-sm text-gray-600 mb-1">Orçamento Realizado</p>
            <p className="text-2xl font-bold text-gray-900">{formatCurrency(obra.orcamentoRealizado)}</p>
          </div>
          <div className="p-4 bg-yellow-50 rounded-lg">
            <p className="text-sm text-gray-600 mb-1">Variação</p>
            <p
              className={`text-2xl font-bold ${
                obra.orcamentoRealizado <= obra.orcamentoEstimado ? 'text-green-600' : 'text-red-600'
              }`}
            >
              {formatCurrency(obra.orcamentoRealizado - obra.orcamentoEstimado)}
            </p>
            <p
              className={`text-sm ${
                obra.orcamentoRealizado <= obra.orcamentoEstimado ? 'text-green-600' : 'text-red-600'
              }`}
            >
              {(((obra.orcamentoRealizado - obra.orcamentoEstimado) / obra.orcamentoEstimado) * 100).toFixed(1)}%
            </p>
          </div>
        </div>
      </Card>

      <Card className="p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-6">Lista de Gastos</h2>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Descrição
                </th>
                <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Categoria
                </th>
                <th className="px-3 py-2 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Valor Total
                </th>
                <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Data
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {obra.gastosSnapshot.map((gasto, index) => (
                <tr key={index} className="hover:bg-gray-50">
                  <td className="px-3 py-3 text-sm text-gray-900">{gasto.descricao}</td>
                  <td className="px-3 py-3 text-sm text-gray-500">
                    <div className="flex items-center space-x-1.5">
                      <span
                        className="inline-block w-2.5 h-2.5 rounded-full flex-shrink-0"
                        style={{ backgroundColor: CATEGORY_COLORS[gasto.categoria]?.chart || '#6B7280' }}
                      />
                      <span className="text-xs font-medium">{gasto.categoria}</span>
                    </div>
                  </td>
                  <td className="px-3 py-3 text-sm font-semibold text-gray-900 text-right">
                    {formatCurrency(gasto.valorTotal)}
                  </td>
                  <td className="px-3 py-3 text-xs text-gray-500">
                    {format(new Date(gasto.data), 'dd/MM/yy', { locale: ptBR })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-4 pt-4 border-t border-gray-200 flex justify-between items-center">
          <span className="text-sm font-semibold text-gray-700">Total de Gastos:</span>
          <span className="text-lg font-bold text-gray-900">{formatCurrency(obra.custoTotal)}</span>
        </div>
      </Card>

      <Card className="p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-6">Distribuição de Gastos</h2>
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
                    label={({ name, percent }) => `${(percent * 100).toFixed(0)}%`}
                  >
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={CATEGORY_COLORS[entry.name]?.chart || '#6B7280'} />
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
                  const percentage = ((item.value / obra.custoTotal) * 100).toFixed(1);
                  return (
                    <div
                      key={item.name}
                      className="group relative bg-gradient-to-r from-gray-50 to-white border border-gray-200 rounded-lg p-3 hover:shadow-md transition-all duration-200"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-start gap-2 flex-1 min-w-0">
                          <div
                            className="w-3 h-3 rounded-full mt-1 flex-shrink-0 ring-2 ring-white shadow-sm"
                            style={{ backgroundColor: CATEGORY_COLORS[item.name]?.chart || '#6B7280' }}
                          />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold text-gray-900 truncate">{item.name}</p>
                            <p className="text-xs text-gray-500 mt-0.5">{formatCurrency(item.value)}</p>
                          </div>
                        </div>
                        <div className="text-right flex-shrink-0">
                          <p className="text-lg font-bold text-gray-900">{percentage}%</p>
                        </div>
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

      <Card className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900 flex items-center">
            <FileText className="h-5 w-5 mr-2 text-blue-600" />
            Documentos Arquivados
          </h2>
          <span className="text-sm text-gray-600">{obra.arquivosSnapshot.length} arquivos</span>
        </div>

        {obra.arquivosSnapshot.length > 0 ? (
          <FileList files={obra.arquivosSnapshot} isLoading={false} readOnly />
        ) : (
          <div className="text-center py-12">
            <FileText className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-600">Nenhum documento foi arquivado para esta obra</p>
          </div>
        )}
      </Card>
    </div>
  );
};

export default ObraFinalizadaDetail;
