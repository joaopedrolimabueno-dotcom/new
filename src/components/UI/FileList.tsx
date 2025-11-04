import React, { useState } from 'react';
import {
  FileText,
  Image as ImageIcon,
  Download,
  Trash2,
  Eye,
  FileSpreadsheet,
  Table,
  File
} from 'lucide-react';
import { ObraArquivo } from '../../types/types';
import { formatFileSize, getCategoryLabel } from '../../lib/fileUpload';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import Modal from './Modal';

interface FileListProps {
  files: ObraArquivo[];
  onDelete?: (arquivo: ObraArquivo) => Promise<void>;
  isLoading?: boolean;
  readOnly?: boolean;
}

const FileList: React.FC<FileListProps> = ({ files, onDelete, isLoading, readOnly = false }) => {
  const [selectedFile, setSelectedFile] = useState<ObraArquivo | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [filterCategory, setFilterCategory] = useState<string>('all');

  const getFileIcon = (fileType: string) => {
    if (fileType.startsWith('image/')) {
      return <ImageIcon className="h-5 w-5" />;
    }
    if (fileType === 'application/pdf' || fileType.includes('word') || fileType.includes('doc')) {
      return <FileText className="h-5 w-5" />;
    }
    if (fileType.includes('excel') || fileType.includes('sheet')) {
      return <FileSpreadsheet className="h-5 w-5" />;
    }
    if (fileType.includes('csv')) {
      return <Table className="h-5 w-5" />;
    }
    return <File className="h-5 w-5" />;
  };

  const handlePreview = (arquivo: ObraArquivo) => {
    setSelectedFile(arquivo);
    setPreviewOpen(true);
  };

  const canPreview = (fileType: string) => {
    return fileType.startsWith('image/') || fileType === 'application/pdf';
  };

  const handleDownload = (arquivo: ObraArquivo) => {
    const link = document.createElement('a');
    link.href = arquivo.fileUrl;
    link.download = arquivo.fileName;
    link.target = '_blank';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDelete = async (arquivo: ObraArquivo) => {
    if (onDelete && window.confirm(`Tem certeza que deseja excluir "${arquivo.fileName}"?`)) {
      await onDelete(arquivo);
    }
  };

  const categories = [
    { value: 'all', label: 'Todos' },
    { value: 'photos', label: 'Fotos' },
    { value: 'documents', label: 'Documentos' },
    { value: 'contracts', label: 'Contratos' },
    { value: 'invoices', label: 'Notas Fiscais' },
    { value: 'blueprints', label: 'Projetos' }
  ];

  const filteredFiles =
    filterCategory === 'all' ? files : files.filter((f) => f.fileCategory === filterCategory);

  const filesByCategory = files.reduce((acc, file) => {
    acc[file.fileCategory] = (acc[file.fileCategory] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  if (isLoading) {
    return (
      <div className="text-center py-8">
        <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-blue-600 border-r-transparent"></div>
        <p className="text-sm text-gray-600 mt-2">Carregando arquivos...</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <label htmlFor="category-filter" className="text-sm font-medium text-gray-700">
            Filtrar:
          </label>
          <select
            id="category-filter"
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="px-3 py-1.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
          >
            {categories.map((cat) => (
              <option key={cat.value} value={cat.value}>
                {cat.label}
                {cat.value !== 'all' && filesByCategory[cat.value]
                  ? ` (${filesByCategory[cat.value]})`
                  : ''}
              </option>
            ))}
          </select>
        </div>

        <span className="text-sm text-gray-600">
          {filteredFiles.length} {filteredFiles.length === 1 ? 'arquivo' : 'arquivos'}
        </span>
      </div>

      {filteredFiles.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-lg">
          <FileText className="h-12 w-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-600">
            {filterCategory === 'all'
              ? 'Nenhum arquivo enviado ainda'
              : `Nenhum arquivo na categoria ${categories.find((c) => c.value === filterCategory)?.label}`}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3">
          {filteredFiles.map((arquivo) => (
            <div
              key={arquivo.id}
              className="flex items-center space-x-3 bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
            >
              {arquivo.fileType.startsWith('image/') ? (
                <img
                  src={arquivo.fileUrl}
                  alt={arquivo.fileName}
                  className="h-16 w-16 object-cover rounded flex-shrink-0 cursor-pointer hover:opacity-80 transition-opacity"
                  onClick={() => handlePreview(arquivo)}
                />
              ) : (
                <div className="h-16 w-16 bg-gray-100 rounded flex items-center justify-center flex-shrink-0 text-gray-500">
                  {getFileIcon(arquivo.fileType)}
                </div>
              )}

              <div className="flex-1 min-w-0">
                <div className="flex items-center space-x-2 mb-1">
                  <h4 className="text-sm font-medium text-gray-900 truncate">
                    {arquivo.fileName}
                  </h4>
                  <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800 flex-shrink-0">
                    {getCategoryLabel(arquivo.fileCategory)}
                  </span>
                </div>
                <div className="flex items-center space-x-3 text-xs text-gray-500">
                  <span>{formatFileSize(arquivo.fileSize)}</span>
                  <span>•</span>
                  <span>{format(arquivo.createdAt, "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })}</span>
                </div>
              </div>

              <div className="flex items-center space-x-1 flex-shrink-0">
                {canPreview(arquivo.fileType) && (
                  <button
                    onClick={() => handlePreview(arquivo)}
                    className="p-2 text-blue-600 hover:bg-blue-50 rounded transition-colors"
                    title="Visualizar"
                  >
                    <Eye className="h-4 w-4" />
                  </button>
                )}
                <button
                  onClick={() => handleDownload(arquivo)}
                  className="p-2 text-green-600 hover:bg-green-50 rounded transition-colors"
                  title="Baixar"
                >
                  <Download className="h-4 w-4" />
                </button>
                {!readOnly && (
                  <button
                    onClick={() => handleDelete(arquivo)}
                    className="p-2 text-red-600 hover:bg-red-50 rounded transition-colors"
                    title="Excluir"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        isOpen={previewOpen}
        onClose={() => {
          setPreviewOpen(false);
          setSelectedFile(null);
        }}
        title={selectedFile?.fileName || 'Visualização'}
        size={selectedFile?.fileType === 'application/pdf' ? 'xl' : 'lg'}
      >
        {selectedFile && (
          <div className="space-y-4">
            {selectedFile.fileType.startsWith('image/') ? (
              <img
                src={selectedFile.fileUrl}
                alt={selectedFile.fileName}
                className="w-full rounded-lg"
              />
            ) : selectedFile.fileType === 'application/pdf' ? (
              <div className="w-full h-[600px] border border-gray-200 rounded-lg overflow-hidden">
                <iframe
                  src={selectedFile.fileUrl}
                  className="w-full h-full"
                  title="Preview PDF"
                />
              </div>
            ) : null}
            <div className="flex justify-between items-center pt-4 border-t">
              <div className="text-sm text-gray-600">
                <p className="font-medium">{selectedFile.fileName}</p>
                <p className="text-xs">{formatFileSize(selectedFile.fileSize)}</p>
              </div>
              <button
                onClick={() => handleDownload(selectedFile)}
                className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <Download className="h-4 w-4 mr-2" />
                Baixar
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default FileList;
