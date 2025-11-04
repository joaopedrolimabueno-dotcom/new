import { supabase } from './supabase';

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ALLOWED_FILE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'];
const MAX_DIMENSION = 1024;

export interface PhotoValidationResult {
  isValid: boolean;
  error?: string;
}

export const validatePhoto = (file: File): PhotoValidationResult => {
  if (!ALLOWED_FILE_TYPES.includes(file.type)) {
    return {
      isValid: false,
      error: 'Formato de arquivo não suportado. Use JPG, PNG ou WEBP.'
    };
  }

  if (file.size > MAX_FILE_SIZE) {
    return {
      isValid: false,
      error: `Arquivo muito grande. Tamanho máximo: ${MAX_FILE_SIZE / 1024 / 1024}MB.`
    };
  }

  return { isValid: true };
};

export const compressImage = (file: File): Promise<Blob> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      const img = new Image();

      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > MAX_DIMENSION) {
            height = (height * MAX_DIMENSION) / width;
            width = MAX_DIMENSION;
          }
        } else {
          if (height > MAX_DIMENSION) {
            width = (width * MAX_DIMENSION) / height;
            height = MAX_DIMENSION;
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

export const uploadProfilePhoto = async (
  userId: string,
  file: File
): Promise<{ url: string; error?: string }> => {
  try {
    const validation = validatePhoto(file);
    if (!validation.isValid) {
      return { url: '', error: validation.error };
    }

    const compressedBlob = await compressImage(file);

    const fileExt = file.name.split('.').pop();
    const fileName = `${userId}-${Date.now()}.${fileExt}`;
    const filePath = `avatars/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from('profile-photos')
      .upload(filePath, compressedBlob, {
        cacheControl: '3600',
        upsert: false
      });

    if (uploadError) {
      console.error('Erro ao fazer upload:', uploadError);
      console.error('Detalhes do erro:', {
        message: uploadError.message,
        statusCode: uploadError.statusCode,
        error: uploadError.error
      });

      if (uploadError.message?.includes('Bucket not found')) {
        return {
          url: '',
          error: 'O armazenamento de fotos não está configurado. Entre em contato com o suporte.'
        };
      }

      if (uploadError.message?.includes('new row violates row-level security policy') ||
          uploadError.statusCode === '42501') {
        return {
          url: '',
          error: 'Você não tem permissão para fazer upload. Faça login novamente.'
        };
      }

      if (uploadError.statusCode === '413' || uploadError.message?.includes('payload too large')) {
        return {
          url: '',
          error: 'A imagem é muito grande. Reduza o tamanho e tente novamente.'
        };
      }

      return {
        url: '',
        error: `Erro ao fazer upload: ${uploadError.message || 'Tente novamente.'}`
      };
    }

    const { data: publicUrlData } = supabase.storage
      .from('profile-photos')
      .getPublicUrl(filePath);

    return { url: publicUrlData.publicUrl };
  } catch (error) {
    console.error('Erro ao processar upload:', error);

    if (error instanceof Error) {
      console.error('Mensagem do erro:', error.message);
      console.error('Stack trace:', error.stack);

      if (error.message?.includes('Failed to fetch') || error.message?.includes('NetworkError')) {
        return {
          url: '',
          error: 'Erro de conexão. Verifique sua internet e tente novamente.'
        };
      }

      return {
        url: '',
        error: `Erro ao processar foto: ${error.message}`
      };
    }

    return { url: '', error: 'Erro inesperado ao processar foto. Tente novamente.' };
  }
};

export const deleteProfilePhoto = async (photoUrl: string): Promise<boolean> => {
  try {
    const urlParts = photoUrl.split('/');
    const fileName = urlParts[urlParts.length - 1];
    const filePath = `avatars/${fileName}`;

    const { error } = await supabase.storage
      .from('profile-photos')
      .remove([filePath]);

    if (error) {
      console.error('Erro ao deletar foto:', error);
      return false;
    }

    return true;
  } catch (error) {
    console.error('Erro ao deletar foto:', error);
    return false;
  }
};

export const getPhotoPreview = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      resolve(e.target?.result as string);
    };

    reader.onerror = () => reject(new Error('Erro ao ler arquivo'));
    reader.readAsDataURL(file);
  });
};
