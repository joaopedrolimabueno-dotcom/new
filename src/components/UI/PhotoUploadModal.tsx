import React, { useState, useRef } from 'react';
import { Camera, Upload, X, Loader2, AlertCircle } from 'lucide-react';
import Modal from './Modal';
import Button from './Button';
import { getPhotoPreview } from '../../lib/photoUpload';

interface PhotoUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUpload: (file: File) => Promise<void>;
  currentPhotoUrl?: string;
}

const PhotoUploadModal: React.FC<PhotoUploadModalProps> = ({
  isOpen,
  onClose,
  onUpload,
  currentPhotoUrl
}) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (file: File) => {
    setError('');

    if (!file.type.startsWith('image/')) {
      setError('Por favor, selecione uma imagem válida.');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('A imagem deve ter no máximo 5MB.');
      return;
    }

    try {
      const preview = await getPhotoPreview(file);
      setSelectedFile(file);
      setPreviewUrl(preview);
    } catch (err) {
      setError('Erro ao carregar prévia da imagem.');
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const file = e.dataTransfer.files[0];
    if (file) {
      handleFileSelect(file);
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
    const file = e.target.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) return;

    setIsUploading(true);
    setError('');

    try {
      await onUpload(selectedFile);
      handleClose();
    } catch (err) {
      console.error('Erro no upload do modal:', err);

      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Erro ao fazer upload da foto. Tente novamente.');
      }
    } finally {
      setIsUploading(false);
    }
  };

  const handleClose = () => {
    setSelectedFile(null);
    setPreviewUrl('');
    setError('');
    setIsUploading(false);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Alterar Foto de Perfil">
      <div className="space-y-4">
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-3 flex items-start space-x-2">
            <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-red-800">{error}</p>
          </div>
        )}

        {!selectedFile ? (
          <div
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
              isDragging
                ? 'border-bolt-blue-500 bg-bolt-blue-50'
                : 'border-gray-300 hover:border-gray-400'
            }`}
          >
            <div className="flex flex-col items-center space-y-4">
              <div className="h-16 w-16 bg-gray-100 rounded-full flex items-center justify-center">
                <Upload className="h-8 w-8 text-gray-400" />
              </div>

              <div>
                <p className="text-base font-medium text-gray-700 mb-1">
                  Arraste uma imagem ou clique para selecionar
                </p>
                <p className="text-sm text-gray-500">
                  JPG, PNG ou WEBP (máx. 5MB)
                </p>
              </div>

              <Button
                onClick={() => fileInputRef.current?.click()}
                variant="secondary"
                type="button"
              >
                <Camera className="h-4 w-4 mr-2" />
                Escolher Foto
              </Button>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/jpg"
                onChange={handleFileInputChange}
                className="hidden"
              />
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="relative">
              <img
                src={previewUrl}
                alt="Prévia"
                className="w-full h-64 object-cover rounded-lg"
              />
              <button
                onClick={() => {
                  setSelectedFile(null);
                  setPreviewUrl('');
                }}
                className="absolute top-2 right-2 h-8 w-8 bg-white rounded-full shadow-md flex items-center justify-center hover:bg-gray-100"
                disabled={isUploading}
              >
                <X className="h-4 w-4 text-gray-600" />
              </button>
            </div>

            <div className="bg-gray-50 rounded-lg p-3">
              <p className="text-sm text-gray-600">
                <span className="font-medium">Arquivo:</span> {selectedFile.name}
              </p>
              <p className="text-sm text-gray-600">
                <span className="font-medium">Tamanho:</span>{' '}
                {(selectedFile.size / 1024).toFixed(0)} KB
              </p>
            </div>
          </div>
        )}

        {currentPhotoUrl && !selectedFile && (
          <div className="border-t pt-4">
            <p className="text-sm text-gray-600 mb-3">Foto atual:</p>
            <img
              src={currentPhotoUrl}
              alt="Foto atual"
              className="h-24 w-24 rounded-full object-cover"
            />
          </div>
        )}

        <div className="flex justify-end space-x-3 pt-4 border-t">
          <Button variant="secondary" onClick={handleClose} disabled={isUploading}>
            Cancelar
          </Button>
          <Button
            onClick={handleUpload}
            disabled={!selectedFile || isUploading}
          >
            {isUploading ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Enviando...
              </>
            ) : (
              'Salvar Foto'
            )}
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default PhotoUploadModal;
