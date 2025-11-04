import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  DollarSign,
  Plus,
  FileText,
  Upload,
  Download,
  Trash2,
  CheckCircle,
  Pencil
} from 'lucide-react';
import { useAppContext } from '../../context/AppContext';
import Card from '../../components/UI/Card';
import Button from '../../components/UI/Button';
import Modal from '../../components/UI/Modal';
import NovoGastoForm from '../../components/Forms/NovoGastoForm';
import EditarGastoForm from '../../components/Forms/EditarGastoForm';
import DocumentUploadModal from '../../components/UI/DocumentUploadModal';
import FinalizarObraModal from '../../components/UI/FinalizarObraModal';
import FileList from '../../components/UI/FileList';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { generateObraPDF } from '../../lib/pdfGenerator';
import { CATEGORY_COLORS } from '../../lib/categoryColors';
import { Gasto, ObraArquivo, FinalizacaoData } from '../../types/types';

const ObraDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { state, updateObra, deleteObra, deleteGasto, refreshObras, uploadFiles, deleteFile, finalizarObra } = useAppContext();
  const [showGastoModal, setShowGastoModal] = useState(false);
  const [showEditGastoModal, setShowEditGastoModal] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showFinalizarModal, setShowFinalizarModal] = useState(false);
  const [selectedGasto, setSelectedGasto] = useState<Gasto | null>(null);
  const [isLoadingGastos, setIsLoadingGastos] = useState(false);
  const [isLoadingFiles, setIsLoadingFiles] = useState(false);
  const [categoriaFiltro, setCategoriaFiltro] = useState<string>('Todos');
  
  const obra = state.obras.find(o => o.id === id);
  
  if (!obra) {
    return (
      <div className="text-center py-12">
        <h2 className="text-xl font-semibold text-gray-900 mb-2">Obra não encontrada</h2>
        <Button onClick={() => navigate('/obras')}>Voltar para Obras</Button>
      </div>
    );
  }

  const gastoTotal = obra.gastos.reduce((acc, gasto) => acc + gasto.valorTotal, 0);
  const valorRestante = obra.orcamento - gastoTotal;
  const progresso = (gastoTotal / obra.orcamento) * 100;

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  // Dados para o gráfico de pizza
  const categorias = obra.gastos.reduce((acc: any, gasto) => {
    acc[gasto.categoria] = (acc[gasto.categoria] || 0) + gasto.valorTotal;
    return acc;
  }, {});

  const chartData = Object.entries(categorias).map(([categoria, valor]) => ({
    name: categoria,
    value: valor as number
  }));

  // Obter categorias únicas dos gastos
  const categoriasUnicas = Array.from(new Set(obra.gastos.map(g => g.categoria)));

  // Filtrar gastos por categoria
  const gastosFiltrados = categoriaFiltro === 'Todos'
    ? obra.gastos
    : obra.gastos.filter(g => g.categoria === categoriaFiltro);

  const handleFinalizarObra = async (finalizacaoData: FinalizacaoData) => {
    const result = await finalizarObra(obra.id, finalizacaoData);

    if (result.success) {
      setShowFinalizarModal(false);
      alert('Obra finalizada com sucesso!');
      navigate('/financeiro');
    } else {
      alert(result.error || 'Erro ao finalizar obra. Tente novamente.');
    }
  };

  const handleExcluirObra = async () => {
    if (window.confirm('Tem certeza que deseja excluir esta obra? Esta ação não pode ser desfeita.')) {
      const success = await deleteObra(obra.id);
      if (success) {
        navigate('/obras');
      } else {
        alert('Erro ao excluir obra. Tente novamente.');
      }
    }
  };

  const handleExportPDF = async () => {
    try {
      await generateObraPDF(obra);
    } catch (error) {
      console.error('Erro ao gerar PDF:', error);
      alert('Erro ao gerar o relatório PDF. Tente novamente.');
    }
  };

  const handleGastoAdded = async () => {
    setShowGastoModal(false);
    setIsLoadingGastos(true);
    await refreshObras();
    setIsLoadingGastos(false);
  };

  const handleEditGasto = (gasto: Gasto) => {
    setSelectedGasto(gasto);
    setShowEditGastoModal(true);
  };

  const handleGastoUpdated = async () => {
    setShowEditGastoModal(false);
    setSelectedGasto(null);
    setIsLoadingGastos(true);
    await refreshObras();
    setIsLoadingGastos(false);
  };

  const handleDeleteGasto = async (gastoId: string) => {
    if (window.confirm('Tem certeza que deseja excluir este gasto? Esta ação não pode ser desfeita.')) {
      const success = await deleteGasto(gastoId, obra.id);
      if (success) {
        setIsLoadingGastos(true);
        await refreshObras();
        setIsLoadingGastos(false);
      } else {
        alert('Erro ao excluir gasto. Tente novamente.');
      }
    }
  };

  const handleUploadFiles = async (files: File[], category: ObraArquivo['fileCategory']) => {
    if (!obra) return;

    console.log('[ObraDetail] Starting file upload for', files.length, 'files');
    setIsLoadingFiles(true);
    const result = await uploadFiles(obra.id, files, category);
    setIsLoadingFiles(false);

    if (!result.success) {
      console.error('[ObraDetail] Upload failed:', result.error);
      alert(result.error || 'Erro ao fazer upload dos arquivos.');
    } else {
      console.log('[ObraDetail] Upload successful');
      setShowUploadModal(false);
    }
  };

  const handleDeleteFile = async (arquivo: ObraArquivo) => {
    if (!obra) return;

    setIsLoadingFiles(true);
    const success = await deleteFile(arquivo, obra.id);
    setIsLoadingFiles(false);

    if (!success) {
      alert('Erro ao excluir arquivo. Tente novamente.');
    }
  };

  useEffect(() => {
    if (id) {
      setIsLoadingGastos(true);
      refreshObras().finally(() => setIsLoadingGastos(false));
    }
  }, [id]);

  return (
    <div className="space-y-6">
      {/* Back Button - Positioned at Top */}
      <div className="mb-2">
        <button
          onClick={() => navigate('/obras')}
          className="inline-flex items-center px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-medium rounded-lg shadow-md transition-all duration-200 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Voltar
        </button>
      </div>

      {/* Header Section with Light Blue Theme */}
      <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-8 rounded-xl shadow-lg mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2 tracking-tight">{obra.nome}</h1>
          <p className="text-gray-700 text-base mb-6">{obra.endereco}</p>

          {/* Informações Detalhadas */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-x-8 gap-y-4 bg-blue-200/30 rounded-lg p-5 backdrop-blur-sm">
            <div className="flex flex-col">
              <span className="text-xs font-semibold text-blue-700 uppercase tracking-wider mb-1">Tipo</span>
              <span className="text-sm text-gray-900 font-medium">{obra.tipoObra}</span>
            </div>

            <div className="flex flex-col">
              <span className="text-xs font-semibold text-blue-700 uppercase tracking-wider mb-1">Subtipo</span>
              <span className="text-sm text-gray-900 font-medium">{obra.subtipoObra}</span>
            </div>

            <div className="flex flex-col">
              <span className="text-xs font-semibold text-blue-700 uppercase tracking-wider mb-1">Responsável</span>
              <span className="text-sm text-gray-900 font-medium">{obra.responsavel}</span>
            </div>

            {obra.tamanhoTerreno && (
              <div className="flex flex-col">
                <span className="text-xs font-semibold text-blue-700 uppercase tracking-wider mb-1">Terreno</span>
                <span className="text-sm text-gray-900 font-medium">{obra.tamanhoTerreno} m²</span>
              </div>
            )}

            {obra.areaConstruida && (
              <div className="flex flex-col">
                <span className="text-xs font-semibold text-blue-700 uppercase tracking-wider mb-1">Área Construída</span>
                <span className="text-sm text-gray-900 font-medium">{obra.areaConstruida} m²</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Cards de Resumo */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Orçamento Estimado</p>
              <p className="text-2xl font-bold text-gray-900">{formatCurrency(obra.orcamento)}</p>
            </div>
            <div className="h-12 w-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <DollarSign className="h-6 w-6 text-blue-600" />
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Valor Gasto</p>
              <p className="text-2xl font-bold text-gray-900">{formatCurrency(gastoTotal)}</p>
            </div>
            <div className="h-12 w-12 bg-red-100 rounded-lg flex items-center justify-center">
              <DollarSign className="h-6 w-6 text-red-600" />
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Valor Restante</p>
              <p className={`text-2xl font-bold ${
                valorRestante >= 0 ? 'text-green-600' : 'text-red-600'
              }`}>
                {formatCurrency(valorRestante)}
              </p>
            </div>
            <div className={`h-12 w-12 rounded-lg flex items-center justify-center ${
              valorRestante >= 0 ? 'bg-green-100' : 'bg-red-100'
            }`}>
              <DollarSign className={`h-6 w-6 ${
                valorRestante >= 0 ? 'text-green-600' : 'text-red-600'
              }`} />
            </div>
          </div>
        </Card>
      </div>

      {/* Lista de Gastos */}
      <Card className="p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-gray-900">Lista de Gastos</h2>
          <div className="flex space-x-3">
            <Button variant="secondary" size="sm" onClick={handleExportPDF}>
              <Download className="h-4 w-4 mr-2" />
              Baixar PDF
            </Button>
            <Button onClick={() => setShowGastoModal(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Adicionar Gasto
            </Button>
          </div>
        </div>

        {/* Filtro de Categoria */}
        <div className="mb-4 flex items-center gap-3">
          <label htmlFor="categoria-filtro" className="text-sm font-medium text-gray-700">
            Filtrar por categoria:
          </label>
          <select
            id="categoria-filtro"
            value={categoriaFiltro}
            onChange={(e) => setCategoriaFiltro(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
          >
            <option value="Todos">Todos</option>
            {categoriasUnicas.map(categoria => (
              <option key={categoria} value={categoria}>
                {categoria}
              </option>
            ))}
          </select>
          {categoriaFiltro !== 'Todos' && (
            <span className="text-sm text-gray-600">
              {gastosFiltrados.length} {gastosFiltrados.length === 1 ? 'gasto' : 'gastos'}
            </span>
          )}
        </div>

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
                <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Qtd/Unid.
                </th>
                <th className="px-3 py-2 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Valor Unit.
                </th>
                <th className="px-3 py-2 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Total
                </th>
                <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Data
                </th>
                <th className="px-3 py-2 text-center text-xs font-medium text-gray-500 uppercase tracking-wider w-20">
                  Ações
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {gastosFiltrados.map((gasto) => (
                <tr key={gasto.id} className="hover:bg-gray-50">
                  <td className="px-3 py-3 text-sm text-gray-900">
                    <div className="max-w-xs">
                      <div className="font-medium truncate" title={gasto.descricao}>
                        {gasto.descricao}
                      </div>
                      {gasto.categoria === 'Mão de obra' && gasto.tipoMaoDeObra && (
                        <div className="text-xs text-blue-600 mt-1">
                          {gasto.tipoMaoDeObra}
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="px-3 py-3 text-sm text-gray-500">
                    <div className="flex items-center space-x-1.5">
                      <span
                        className="inline-block w-2.5 h-2.5 rounded-full flex-shrink-0"
                        style={{ backgroundColor: CATEGORY_COLORS[gasto.categoria]?.chart || '#6B7280' }}
                      />
                      <span className="text-xs font-medium truncate max-w-[100px]" title={gasto.categoria}>
                        {gasto.categoria}
                      </span>
                    </div>
                  </td>
                  <td className="px-3 py-3 text-sm text-gray-500">
                    {gasto.quantidade && gasto.unidade ? (
                      <span className="whitespace-nowrap">{gasto.quantidade} {gasto.unidade}</span>
                    ) : (
                      <span className="text-gray-400">-</span>
                    )}
                  </td>
                  <td className="px-3 py-3 text-sm text-gray-500 text-right whitespace-nowrap">
                    {gasto.valorUnitario ? formatCurrency(gasto.valorUnitario) : '-'}
                  </td>
                  <td className="px-3 py-3 text-sm font-semibold text-gray-900 text-right whitespace-nowrap">
                    {formatCurrency(gasto.valorTotal)}
                  </td>
                  <td className="px-3 py-3 text-xs text-gray-500 whitespace-nowrap">
                    {format(gasto.data, 'dd/MM/yy', { locale: ptBR })}
                  </td>
                  <td className="px-3 py-3 text-center">
                    <div className="flex items-center justify-center space-x-1">
                      <button
                        onClick={() => handleEditGasto(gasto)}
                        className="inline-flex items-center p-1.5 text-blue-600 hover:text-blue-900 hover:bg-blue-50 rounded transition-colors duration-150"
                        title="Editar"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => handleDeleteGasto(gasto.id)}
                        className="inline-flex items-center p-1.5 text-red-600 hover:text-red-900 hover:bg-red-50 rounded transition-colors duration-150"
                        title="Excluir"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {obra.gastos.length === 0 && (
            <div className="text-center py-12">
              <FileText className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Nenhum gasto registrado
              </h3>
              <p className="text-gray-600 mb-4">
                Comece adicionando os gastos desta obra
              </p>
              <Button onClick={() => setShowGastoModal(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Adicionar Primeiro Gasto
              </Button>
            </div>
          )}

          {obra.gastos.length > 0 && gastosFiltrados.length === 0 && (
            <div className="text-center py-12">
              <FileText className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Nenhum gasto encontrado
              </h3>
              <p className="text-gray-600 mb-4">
                Não há gastos na categoria selecionada
              </p>
              <Button onClick={() => setCategoriaFiltro('Todos')} variant="secondary">
                Ver todos os gastos
              </Button>
            </div>
          )}
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Gráfico de Gastos com Lista Lateral */}
        <Card className="p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-6">Distribuição de Gastos</h2>
          {chartData.length > 0 ? (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Gráfico de Pizza */}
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

              {/* Lista Lateral Moderna */}
              <div className="space-y-3">
                {chartData
                  .sort((a, b) => b.value - a.value)
                  .map((item) => {
                    const percentage = ((item.value / gastoTotal) * 100).toFixed(1);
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
              <p>Nenhum gasto registrado ainda</p>
            </div>
          )}
        </Card>

        {/* Upload de Arquivos */}
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Documentos</h2>
            <Button size="sm" onClick={() => setShowUploadModal(true)}>
              <Upload className="h-4 w-4 mr-2" />
              Upload
            </Button>
          </div>

          <FileList
            files={obra.arquivos}
            onDelete={handleDeleteFile}
            isLoading={isLoadingFiles}
          />
        </Card>
      </div>

      <Modal
        isOpen={showGastoModal}
        onClose={() => setShowGastoModal(false)}
        title="Novo Gasto"
        size="md"
      >
        <NovoGastoForm
          obraId={obra.id}
          onClose={handleGastoAdded}
        />
      </Modal>

      <Modal
        isOpen={showEditGastoModal}
        onClose={() => {
          setShowEditGastoModal(false);
          setSelectedGasto(null);
        }}
        title="Editar Gasto"
        size="md"
      >
        {selectedGasto && (
          <EditarGastoForm
            gasto={selectedGasto}
            onClose={handleGastoUpdated}
          />
        )}
      </Modal>

      <DocumentUploadModal
        isOpen={showUploadModal}
        onClose={() => setShowUploadModal(false)}
        onUpload={handleUploadFiles}
      />

      {/* Botões de Ação no Final da Página */}
      <div className="flex justify-end space-x-3 mt-6 pt-6 border-t border-gray-200">
        {obra.status === 'ativa' && (
          <Button
            variant="success"
            onClick={() => setShowFinalizarModal(true)}
          >
            <CheckCircle className="h-4 w-4 mr-2" />
            Finalizar Obra
          </Button>
        )}
        <Button
          variant="danger"
          onClick={handleExcluirObra}
        >
          <Trash2 className="h-4 w-4 mr-2" />
          Excluir Obra
        </Button>
      </div>

      <FinalizarObraModal
        isOpen={showFinalizarModal}
        onClose={() => setShowFinalizarModal(false)}
        onConfirm={handleFinalizarObra}
        obraNome={obra.nome}
      />
    </div>
  );
};

export default ObraDetail;