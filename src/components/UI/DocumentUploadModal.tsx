import React, { useState, useRef } from 'react';
import { Upload, X, Loader2, AlertCircle, FileText, Image as ImageIcon } from 'lucide-react';
import Modal from './Modal';
import Button from './Button';
import { ObraArquivo } from '../../types/types';
import { getFilePreview, formatFileSize, getCategoryLabel } from '../../lib/fileUpload';

interface DocumentUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUpload: (files: File[], category: ObraArquivo['fileCategory']) => Promise<void>;
}

interface FileWithPreview {
  file: File;
  preview?: string;
}

const DocumentUploadModal: React.FC<DocumentUploadModalProps> = ({
  isOpen,
  onClose,
  onUpload
}) => {
  const [selectedFiles, setSelectedFiles] = useState<FileWithPreview[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<ObraArquivo['fileCategory']>('documents');
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const categories: { value: ObraArquivo['fileCategory']; label: string }[] = [
    { value: 'photos', label: 'Fotos' },
    { value: 'documents', label: 'Documentos' },
    { value: 'contracts', label: 'Contratos' },
    { value: 'invoices', label: 'Notas Fiscais' },
    { value: 'blueprints', label: 'Projetos' }
  ];

  const handleFilesSelect = async (files: FileList | File[]) => {
    setError('');
    const filesArray = Array.from(files);

    const filesWithPreview: FileWithPreview[] = await Promise.all(
      filesArray.map(async (file) => {
        if (file.type.startsWith('image/')) {
          try {
            const preview = await getFilePreview(file);
            return { file, preview };
          } catch {
            return { file };
          }
        }
        return { file };
      })
    );

    setSelectedFiles((prev) => [...prev, ...filesWithPreview]);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const files = e.dataTransfer.files;
    if (files.length > 0) {
      handleFilesSelect(files);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFilesSelect(files);
    }
  };

  const removeFile = (index: number) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleUpload = async () => {
    if (selectedFiles.length === 0) return;

    setIsUploading(true);
    setError('');

    try {
      console.log('[DocumentUploadModal] Starting upload of', selectedFiles.length, 'files');
      const files = selectedFiles.map((f) => f.file);
      await onUpload(files, selectedCategory);
      console.log('[DocumentUploadModal] Upload completed successfully');
      handleClose();
    } catch (err) {
      console.error('[DocumentUploadModal] Upload failed:', err);
      if (err instanceof Error) {
        setError(`Erro ao fazer upload dos arquivos: ${err.message}`);
      } else {
        setError('Erro ao fazer upload dos arquivos. Tente novamente.');
      }
    } finally {
      setIsUploading(false);
    }
  };

  const handleClose = () => {
    setSelectedFiles([]);
    setSelectedCategory('documents');
    setError('');
    setIsUploading(false);
    onClose();
  };

  const totalSize = selectedFiles.reduce((acc, f) => acc + f.file.size, 0);

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Upload de Arquivos" size="lg">
      <div className="space-y-4">
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-3 flex items-start space-x-2">
            <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-red-800">{error}</p>
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Categoria dos Arquivos
          </label>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value as ObraArquivo['fileCategory'])}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            disabled={isUploading}
          >
            {categories.map((cat) => (
              <option key={cat.value} value={cat.value}>
                {cat.label}
              </option>
            ))}
          </select>
          <p className="text-xs text-gray-500 mt-1">
            {selectedCategory === 'photos'
              ? 'Apenas imagens (JPG, PNG, WEBP) - máx. 5MB cada'
              : 'Imagens e documentos (PDF, Word, Excel) - máx. 10MB cada'}
          </p>
        </div>

        <div
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
            isDragging
              ? 'border-blue-500 bg-blue-50'
              : 'border-gray-300 hover:border-gray-400'
          }`}
        >
          <div className="flex flex-col items-center space-y-4">
            <div className="h-16 w-16 bg-gray-100 rounded-full flex items-center justify-center">
              <Upload className="h-8 w-8 text-gray-400" />
            </div>

            <div>
              <p className="text-base font-medium text-gray-700 mb-1">
                Arraste arquivos aqui ou clique para selecionar
              </p>
              <p className="text-sm text-gray-500">
                Você pode selecionar múltiplos arquivos
              </p>
            </div>

            <Button
              onClick={() => fileInputRef.current?.click()}
              variant="secondary"
              type="button"
              disabled={isUploading}
            >
              <FileText className="h-4 w-4 mr-2" />
              Escolher Arquivos
            </Button>

            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept={
                selectedCategory === 'photos'
                  ? 'image/jpeg,image/png,image/webp,image/jpg'
                  : 'image/*,application/pdf,.doc,.docx,.xls,.xlsx,.csv,.txt'
              }
              onChange={handleFileInputChange}
              className="hidden"
            />
          </div>
        </div>

        {selectedFiles.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-medium text-gray-700">
                Arquivos Selecionados ({selectedFiles.length})
              </h4>
              <span className="text-xs text-gray-500">
                Total: {formatFileSize(totalSize)}
              </span>
            </div>

            <div className="max-h-64 overflow-y-auto space-y-2">
              {selectedFiles.map((fileWithPreview, index) => (
                <div
                  key={index}
                  className="flex items-center space-x-3 bg-gray-50 rounded-lg p-3 hover:bg-gray-100 transition-colors"
                >
                  {fileWithPreview.preview ? (
                    <img
                      src={fileWithPreview.preview}
                      alt={fileWithPreview.file.name}
                      className="h-12 w-12 object-cover rounded flex-shrink-0"
                    />
                  ) : (
                    <div className="h-12 w-12 bg-gray-200 rounded flex items-center justify-center flex-shrink-0">
                      {fileWithPreview.file.type.startsWith('image/') ? (
                        <ImageIcon className="h-6 w-6 text-gray-400" />
                      ) : (
                        <FileText className="h-6 w-6 text-gray-400" />
                      )}
                    </div>
                  )}

                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {fileWithPreview.file.name}
                    </p>
                    <p className="text-xs text-gray-500">
                      {formatFileSize(fileWithPreview.file.size)}
                    </p>
                  </div>

                  <button
                    onClick={() => removeFile(index)}
                    className="h-8 w-8 flex items-center justify-center text-gray-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors flex-shrink-0"
                    disabled={isUploading}
                    title="Remover"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex justify-end space-x-3 pt-4 border-t">
          <Button variant="secondary" onClick={handleClose} disabled={isUploading}>
            Cancelar
          </Button>
          <Button
            onClick={handleUpload}
            disabled={selectedFiles.length === 0 || isUploading}
          >
            {isUploading ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Enviando {selectedFiles.length} {selectedFiles.length === 1 ? 'arquivo' : 'arquivos'}...
              </>
            ) : (
              <>
                <Upload className="h-4 w-4 mr-2" />
                Fazer Upload
              </>
            )}
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default DocumentUploadModal;
