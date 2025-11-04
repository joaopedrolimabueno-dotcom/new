import { createClient } from '@supabase/supabase-js';
import { storageAdapter } from './storageAdapter';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('[Supabase] Missing environment variables');
  console.error('[Supabase] VITE_SUPABASE_URL:', supabaseUrl ? 'Present' : 'Missing');
  console.error('[Supabase] VITE_SUPABASE_ANON_KEY:', supabaseAnonKey ? 'Present' : 'Missing');
  throw new Error('Missing Supabase environment variables. Check your .env file.');
}

const isBoltEnvironment = () => {
  try {
    return window.location.hostname.includes('bolt.new') ||
           window.location.hostname.includes('stackblitz');
  } catch {
    return false;
  }
};

const BOLT_MODE = isBoltEnvironment();

if (BOLT_MODE) {
  console.log('[Supabase] Running in Bolt/StackBlitz environment');
  console.log('[Supabase] Using adaptive storage with fallback mechanism');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true,
    storageKey: 'obra-gestor-auth',
    storage: {
      getItem: (key: string) => storageAdapter.getItem(key),
      setItem: (key: string, value: string) => storageAdapter.setItem(key, value),
      removeItem: (key: string) => storageAdapter.removeItem(key)
    },
    flowType: 'pkce'
  },
  global: {
    headers: {
      'x-client-info': 'obra-gestor-web',
      'apikey': supabaseAnonKey
    },
    fetch: (url, options = {}) => {
      const controller = new AbortController();
      const timeout = BOLT_MODE ? 10000 : 15000;
      const timeoutId = setTimeout(() => {
        console.warn('[Supabase] Request timeout after', timeout, 'ms');
        controller.abort();
      }, timeout);

      return fetch(url, {
        ...options,
        signal: controller.signal,
        credentials: 'omit'
      }).finally(() => clearTimeout(timeoutId));
    }
  },
  db: {
    schema: 'public'
  },
  realtime: {
    params: {
      eventsPerSecond: 10
    }
  }
});

console.log('[Supabase] Client initialized successfully');
console.log('[Supabase] URL:', supabaseUrl);
console.log('[Supabase] Storage type:', storageAdapter.getStorageType());
console.log('[Supabase] Persistent storage:', storageAdapter.isPersistent());

// Types for database
export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          nome: string;
          email: string;
          empresa: string;
          telefone: string;
          is_admin: boolean;
          avatar_url: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          nome: string;
          email: string;
          empresa: string;
          telefone: string;
          is_admin?: boolean;
          avatar_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          nome?: string;
          email?: string;
          empresa?: string;
          telefone?: string;
          is_admin?: boolean;
          avatar_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      obras: {
        Row: {
          id: string;
          user_id: string;
          nome: string;
          tipo_obra: string;
          subtipo_obra: string;
          endereco: string;
          tamanho_terreno: number | null;
          area_construida: number | null;
          orcamento: number;
          data_inicio: string;
          previsao_conclusao: string;
          data_fim: string | null;
          status: 'ativa' | 'pausada' | 'concluida';
          responsavel: string;
          descricao: string | null;
          gastos: any[];
          arquivos: string[];
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          nome: string;
          tipo_obra: string;
          subtipo_obra: string;
          endereco: string;
          tamanho_terreno?: number | null;
          area_construida?: number | null;
          orcamento: number;
          data_inicio: string;
          previsao_conclusao: string;
          data_fim?: string | null;
          status: 'ativa' | 'pausada' | 'concluida';
          responsavel: string;
          descricao?: string | null;
          gastos?: any[];
          arquivos?: string[];
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          nome?: string;
          tipo_obra?: string;
          subtipo_obra?: string;
          endereco?: string;
          tamanho_terreno?: number | null;
          area_construida?: number | null;
          orcamento?: number;
          data_inicio?: string;
          previsao_conclusao?: string;
          data_fim?: string | null;
          status?: 'ativa' | 'pausada' | 'concluida';
          responsavel?: string;
          descricao?: string | null;
          gastos?: any[];
          arquivos?: string[];
          created_at?: string;
          updated_at?: string;
        };
      };
      gastos_obra: {
        Row: {
          id: string;
          obra_id: string;
          descricao: string;
          categoria: string;
          cor_categoria: string | null;
          valor_total: number;
          quantidade: number | null;
          unidade: string | null;
          valor_unitario: number;
          tipo_mao_de_obra: string | null;
          data: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          obra_id: string;
          descricao: string;
          categoria: string;
          cor_categoria?: string | null;
          valor_total: number;
          quantidade?: number | null;
          unidade?: string | null;
          valor_unitario: number;
          tipo_mao_de_obra?: string | null;
          data?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          obra_id?: string;
          descricao?: string;
          categoria?: string;
          cor_categoria?: string | null;
          valor_total?: number;
          quantidade?: number | null;
          unidade?: string | null;
          valor_unitario?: number;
          tipo_mao_de_obra?: string | null;
          data?: string;
          created_at?: string;
          updated_at?: string;
        };
      };
    };
  };
}