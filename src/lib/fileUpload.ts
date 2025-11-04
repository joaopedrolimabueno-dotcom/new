import { supabase } from './supabase';
import { ObraArquivo } from '../types/types';

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const MAX_DOCUMENT_SIZE = 10 * 1024 * 1024;

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg', 'image/heic', 'image/heif'];
const ALLOWED_DOCUMENT_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'text/plain',
  'text/csv'
];

const ALL_ALLOWED_TYPES = [...ALLOWED_IMAGE_TYPES, ...ALLOWED_DOCUMENT_TYPES];

export interface FileValidationResult {
  isValid: boolean;
  error?: string;
}

export const getFileCategoryFromType = (fileType: string): ObraArquivo['fileCategory'] => {
  if (ALLOWED_IMAGE_TYPES.includes(fileType)) {
    return 'photos';
  }
  if (fileType === 'application/pdf') {
    return 'documents';
  }
  if (fileType.includes('word') || fileType.includes('doc')) {
    return 'contracts';
  }
  if (fileType.includes('excel') || fileType.includes('sheet') || fileType.includes('csv')) {
    return 'invoices';
  }
  return 'documents';
};

export const validateFile = (file: File, category?: ObraArquivo['fileCategory']): FileValidationResult => {
  if (!ALL_ALLOWED_TYPES.includes(file.type)) {
    return {
      isValid: false,
      error: 'Formato de arquivo não suportado. Use imagens (JPG, PNG, WEBP), PDFs ou documentos do Office.'
    };
  }

  const isImage = ALLOWED_IMAGE_TYPES.includes(file.type);
  const maxSize = isImage ? MAX_IMAGE_SIZE : MAX_DOCUMENT_SIZE;
  const maxSizeMB = maxSize / 1024 / 1024;

  if (file.size > maxSize) {
    return {
      isValid: false,
      error: `Arquivo muito grande. Tamanho máximo: ${maxSizeMB}MB.`
    };
  }

  if (category === 'photos' && !isImage) {
    return {
      isValid: false,
      error: 'Para a categoria "Fotos", apenas imagens são permitidas.'
    };
  }

  return { isValid: true };
};

export const compressImage = (file: File, maxDimension: number = 1920): Promise<Blob> => {
  return new Promise((resolve, reject) => {
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      console.log('[FileUpload] Skipping compression for non-image file:', file.type);
      resolve(file);
      return;
    }

    const reader = new FileReader();

    reader.onload = (e) => {
      const img = new Image();

      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > maxDimension) {
            height = (height * maxDimension) / width;
            width = maxDimension;
          }
        } else {
          if (height > maxDimension) {
            width = (width * maxDimension) / height;
            height = maxDimension;
          }
        }

        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Não foi possível obter contexto do canvas'));
          return;
        }

        ctx.drawImage(img, 0, 0, width, height);

        canvas.toBlob(
          (blob) => {
            if (blob) {
              resolve(blob);
            } else {
              reject(new Error('Erro ao comprimir imagem'));
            }
          },
          'image/jpeg',
          0.85
        );
      };

      img.onerror = () => reject(new Error('Erro ao carregar imagem'));
      img.src = e.target?.result as string;
    };

    reader.onerror = () => reject(new Error('Erro ao ler arquivo'));
    reader.readAsDataURL(file);
  });
};

export const uploadObraFile = async (
  obraId: string,
  userId: string,
  file: File,
  category?: ObraArquivo['fileCategory']
): Promise<{ arquivo: ObraArquivo | null; error?: string }> => {
  try {
    console.log('[FileUpload] Starting upload for file:', file.name, 'Type:', file.type, 'Size:', file.size);

    const fileCategory = category || getFileCategoryFromType(file.type);
    console.log('[FileUpload] File category:', fileCategory);

    const validation = validateFile(file, fileCategory);

    if (!validation.isValid) {
      console.error('[FileUpload] Validation failed:', validation.error);
      return { arquivo: null, error: validation.error };
    }

    const isImage = ALLOWED_IMAGE_TYPES.includes(file.type);
    let fileToUpload: Blob = file;

    if (isImage) {
      console.log('[FileUpload] Compressing image...');
      try {
        fileToUpload = await compressImage(file);
        console.log('[FileUpload] Image compressed successfully. Original size:', file.size, 'New size:', fileToUpload.size);
      } catch (compressionError) {
        console.warn('[FileUpload] Image compression failed, using original file:', compressionError);
        fileToUpload = file;
      }
    } else {
      console.log('[FileUpload] Skipping compression for non-image file');
    }

    const fileExt = file.name.split('.').pop();
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
    const filePath = `${obraId}/${fileCategory}/${fileName}`;

    console.log('[FileUpload] Uploading to storage. Path:', filePath);

    const { error: uploadError } = await supabase.storage
      .from('obra-documents')
      .upload(filePath, fileToUpload, {
        cacheControl: '3600',
        upsert: false,
        contentType: file.type
      });

    if (uploadError) {
      console.error('[FileUpload] Storage upload error:', uploadError);
      return { arquivo: null, error: `Erro ao fazer upload do arquivo: ${uploadError.message}` };
    }

    console.log('[FileUpload] File uploaded to storage successfully');

    const { data: publicUrlData } = supabase.storage
      .from('obra-documents')
      .getPublicUrl(filePath);

    console.log('[FileUpload] Got public URL:', publicUrlData.publicUrl);
    console.log('[FileUpload] Inserting file metadata into database...');

    const { data: arquivo, error: dbError } = await supabase
      .from('obra_arquivos')
      .insert({
        obra_id: obraId,
        user_id: userId,
        file_name: file.name,
        file_path: filePath,
        file_url: publicUrlData.publicUrl,
        file_type: file.type,
        file_size: file.size,
        file_category: fileCategory
      })
      .select()
      .maybeSingle();

    if (dbError || !arquivo) {
      console.error('[FileUpload] Database insert error:', dbError);
      console.log('[FileUpload] Cleaning up storage file...');
      await supabase.storage.from('obra-documents').remove([filePath]);
      return { arquivo: null, error: `Erro ao registrar arquivo no banco de dados: ${dbError?.message || 'Desconhecido'}` };
    }

    console.log('[FileUpload] File metadata saved to database successfully');

    console.log('[FileUpload] Upload completed successfully!');

    return {
      arquivo: {
        id: arquivo.id,
        obraId: arquivo.obra_id,
        userId: arquivo.user_id,
        fileName: arquivo.file_name,
        filePath: arquivo.file_path,
        fileUrl: arquivo.file_url,
        fileType: arquivo.file_type,
        fileSize: arquivo.file_size,
        fileCategory: arquivo.file_category as ObraArquivo['fileCategory'],
        createdAt: new Date(arquivo.created_at),
        updatedAt: new Date(arquivo.updated_at)
      }
    };
  } catch (error) {
    console.error('[FileUpload] Unexpected error during upload:', error);
    if (error instanceof Error) {
      return { arquivo: null, error: `Erro ao processar arquivo: ${error.message}` };
    }
    return { arquivo: null, error: 'Erro inesperado ao processar arquivo. Tente novamente.' };
  }
};

export const deleteObraFile = async (arquivo: ObraArquivo): Promise<boolean> => {
  try {
    const { error: storageError } = await supabase.storage
      .from('obra-documents')
      .remove([arquivo.filePath]);

    if (storageError) {
      console.error('Erro ao deletar do storage:', storageError);
    }

    const { error: dbError } = await supabase
      .from('obra_arquivos')
      .delete()
      .eq('id', arquivo.id);

    if (dbError) {
      console.error('Erro ao deletar do banco:', dbError);
      return false;
    }

    return true;
  } catch (error) {
    console.error('Erro ao deletar arquivo:', error);
    return false;
  }
};

export const fetchObraFiles = async (obraId: string): Promise<ObraArquivo[]> => {
  try {
    const { data, error } = await supabase
      .from('obra_arquivos')
      .select('*')
      .eq('obra_id', obraId)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Erro ao buscar arquivos:', error);
      return [];
    }

    return data.map((arquivo) => ({
      id: arquivo.id,
      obraId: arquivo.obra_id,
      userId: arquivo.user_id,
      fileName: arquivo.file_name,
      filePath: arquivo.file_path,
      fileUrl: arquivo.file_url,
      fileType: arquivo.file_type,
      fileSize: arquivo.file_size,
      fileCategory: arquivo.file_category as ObraArquivo['fileCategory'],
      createdAt: new Date(arquivo.created_at),
      updatedAt: new Date(arquivo.updated_at)
    }));
  } catch (error) {
    console.error('Erro ao buscar arquivos:', error);
    return [];
  }
};

export const getFilePreview = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      resolve(e.target?.result as string);
    };

    reader.onerror = () => reject(new Error('Erro ao ler arquivo'));
    reader.readAsDataURL(file);
  });
};

export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
};

export const getFileIcon = (fileType: string): string => {
  if (ALLOWED_IMAGE_TYPES.includes(fileType)) return 'image';
  if (fileType === 'application/pdf') return 'file-text';
  if (fileType.includes('word') || fileType.includes('doc')) return 'file-text';
  if (fileType.includes('excel') || fileType.includes('sheet')) return 'file-spreadsheet';
  if (fileType.includes('csv')) return 'table';
  return 'file';
};

export const getCategoryLabel = (category: ObraArquivo['fileCategory']): string => {
  const labels = {
    photos: 'Fotos',
    contracts: 'Contratos',
    invoices: 'Notas Fiscais',
    blueprints: 'Projetos',
    documents: 'Documentos'
  };
  return labels[category] || 'Documentos';
};
