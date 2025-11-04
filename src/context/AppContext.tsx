import React, { createContext, useContext, useReducer, ReactNode } from 'react';
import { useEffect } from 'react';
import { AppState, AppAction, Obra, Gasto, Usuario, ObraArquivo, ObraFinalizada, FinalizacaoData } from '../types/types';
import { supabase } from '../lib/supabase';
import { authStorage } from '../lib/authStorage';
import { uploadObraFile, deleteObraFile, fetchObraFiles } from '../lib/fileUpload';
import type { User } from '@supabase/supabase-js';

const defaultState: AppState = {
  isLoggedIn: false,
  isLoading: true,
  usuario: {
    id: '',
    nome: '',
    email: '',
    empresa: '',
    telefone: '',
    isAdmin: false
  },
  obras: [],
  obrasFinalizadas: [],
  isAdmin: false
};

// Função para buscar gastos de uma obra específica
const fetchGastosForObra = async (obraId: string): Promise<Gasto[]> => {
  try {
    const { data, error } = await supabase
      .from('gastos_obra')
      .select('*')
      .eq('obra_id', obraId)
      .order('data', { ascending: false });

    if (error) {
      console.error('[fetchGastosForObra] Erro ao buscar gastos:', error);
      return [];
    }

    console.log(`[fetchGastosForObra] Gastos encontrados para obra ${obraId}:`, data?.length || 0);

    return data.map((gasto: any) => ({
      id: gasto.id,
      descricao: gasto.descricao,
      valorTotal: gasto.valor_total,
      quantidade: gasto.quantidade,
      unidade: gasto.unidade,
      valorUnitario: gasto.valor_unitario,
      categoria: gasto.categoria,
      corCategoria: gasto.cor_categoria,
      tipoMaoDeObra: gasto.tipo_mao_de_obra,
      data: new Date(gasto.data),
      obraId: gasto.obra_id,
      createdAt: new Date(gasto.created_at),
      updatedAt: new Date(gasto.updated_at)
    }));
  } catch (error) {
    console.error('[fetchGastosForObra] Erro ao buscar gastos:', error);
    return [];
  }
};

// Função para buscar obras do usuário
const fetchObras = async (userId: string): Promise<Obra[]> => {
  try {
    console.log('[fetchObras] Buscando obras para usuário:', userId);

    const { data, error } = await supabase
      .from('obras')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('[fetchObras] Erro ao buscar obras:', error);
      return [];
    }

    console.log('[fetchObras] Obras encontradas:', data?.length || 0);

    if (!data || data.length === 0) {
      console.log('[fetchObras] Nenhuma obra encontrada para o usuário');
      return [];
    }

    // Buscar gastos e arquivos para cada obra
    const obrasComGastos = await Promise.all(
      data.map(async (obra: any) => {
        console.log(`[fetchObras] Processando obra: ${obra.nome} (${obra.id})`);
        const gastos = await fetchGastosForObra(obra.id);
        const arquivos = await fetchObraFiles(obra.id);
        console.log(`[fetchObras] Obra ${obra.nome}: ${gastos.length} gastos, ${arquivos.length} arquivos`);

        return {
          id: obra.id,
          userId: obra.user_id,
          nome: obra.nome,
          tipoObra: obra.tipo_obra,
          subtipoObra: obra.subtipo_obra,
          endereco: obra.endereco,
          tamanhoTerreno: obra.tamanho_terreno,
          areaConstruida: obra.area_construida,
          orcamento: obra.orcamento,
          dataInicio: new Date(obra.data_inicio),
          previsaoConclusao: new Date(obra.previsao_conclusao),
          dataFim: obra.data_fim ? new Date(obra.data_fim) : null,
          status: obra.status,
          responsavel: obra.responsavel,
          descricao: obra.descricao,
          gastos: gastos,
          arquivos: arquivos
        };
      })
    );

    console.log('[fetchObras] Total de obras processadas:', obrasComGastos.length);
    return obrasComGastos;
  } catch (error) {
    console.error('[fetchObras] Erro ao buscar obras:', error);
    return [];
  }
};

function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'SET_LOADING':
      return {
        ...state,
        isLoading: action.payload
      };
    
    case 'SET_SESSION':
      return {
        ...state,
        isLoggedIn: action.payload.isLoggedIn,
        usuario: action.payload.user || defaultState.usuario
      };
    
    case 'SET_OBRAS':
      return {
        ...state,
        obras: action.payload
      };
    
    case 'LOGIN':
      return {
        ...state,
        isLoggedIn: true,
        usuario: action.payload
      };
    
    case 'LOGOUT':
      return {
        ...state,
        isLoggedIn: false,
        usuario: defaultState.usuario,
        obras: []
      };
    
    case 'ADD_OBRA':
      return {
        ...state,
        obras: [...state.obras, action.payload]
      };
    
    case 'UPDATE_OBRA':
      return {
        ...state,
        obras: state.obras.map(obra =>
          obra.id === action.payload.id ? { ...obra, ...action.payload } : obra
        )
      };
    
    case 'DELETE_OBRA':
      return {
        ...state,
        obras: state.obras.filter(obra => obra.id !== action.payload)
      };
    
    case 'ADD_GASTO':
      return {
        ...state,
        obras: state.obras.map(obra =>
          obra.id === action.payload.obraId
            ? { ...obra, gastos: [...obra.gastos, action.payload] }
            : obra
        )
      };

    case 'UPDATE_GASTO':
      return {
        ...state,
        obras: state.obras.map(obra =>
          obra.id === action.payload.obraId
            ? {
                ...obra,
                gastos: obra.gastos.map(gasto =>
                  gasto.id === action.payload.id ? action.payload : gasto
                )
              }
            : obra
        )
      };

    case 'UPDATE_USUARIO':
      return {
        ...state,
        usuario: { ...state.usuario, ...action.payload }
      };

    case 'SET_OBRAS_FINALIZADAS':
      return {
        ...state,
        obrasFinalizadas: action.payload
      };

    case 'ADD_OBRA_FINALIZADA':
      return {
        ...state,
        obrasFinalizadas: [...state.obrasFinalizadas, action.payload]
      };

    default:
      return state;
  }
}

// Função para buscar perfil do usuário
const fetchUserProfile = async (userId: string): Promise<Usuario | null> => {
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle();

    if (error) {
      console.error('Erro ao buscar perfil:', error);
      return null;
    }

    if (!data) {
      console.log('Perfil não encontrado para o usuário:', userId);
      return null;
    }

    const profile = {
      id: data.id,
      nome: data.nome,
      email: data.email,
      empresa: data.empresa,
      telefone: data.telefone,
      isAdmin: data.is_admin || false,
      avatarUrl: data.avatar_url || undefined
    };

    console.log('[Auth] Perfil carregado:', profile);
    console.log('[Auth] is_admin do banco:', data.is_admin);
    console.log('[Auth] isAdmin convertido:', profile.isAdmin);

    return profile;
  } catch (error) {
    console.error('Erro ao buscar perfil:', error);
    return null;
  }
};

const AppContext = createContext<{
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
  login: (email: string, password: string) => Promise<boolean>;
  adminLogin: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  addObra: (obra: Omit<Obra, 'id' | 'userId'>) => Promise<boolean>;
  updateObra: (id: string, updates: Partial<Obra>) => Promise<boolean>;
  deleteObra: (id: string) => Promise<boolean>;
  addGasto: (gasto: Gasto) => Promise<boolean>;
  updateGasto: (gasto: Gasto) => Promise<boolean>;
  deleteGasto: (gastoId: string, obraId: string) => Promise<boolean>;
  refreshObras: () => Promise<void>;
  checkIsAdmin: () => boolean;
  updateUserProfile: (updates: Partial<Pick<Usuario, 'nome' | 'email' | 'empresa' | 'telefone'>>) => Promise<{ success: boolean; error?: string }>;
  updateProfilePhoto: (photoUrl: string) => Promise<boolean>;
  uploadFiles: (obraId: string, files: File[], category: ObraArquivo['fileCategory']) => Promise<{ success: boolean; error?: string }>;
  deleteFile: (arquivo: ObraArquivo, obraId: string) => Promise<boolean>;
  fetchFiles: (obraId: string) => Promise<ObraArquivo[]>;
  finalizarObra: (obraId: string, finalizacaoData: FinalizacaoData) => Promise<{ success: boolean; error?: string }>;
  fetchObrasFinalizadas: () => Promise<void>;
} | null>(null);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const cachedUser = authStorage.getUser();
  const initialState: AppState = cachedUser
    ? {
        ...defaultState,
        isLoggedIn: true,
        usuario: cachedUser,
        isAdmin: cachedUser.isAdmin || false,
        isLoading: true
      }
    : {
        ...defaultState,
        obras: defaultState.obras
      };

  const [state, dispatch] = useReducer(appReducer, initialState);

  // Função de login
  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        console.error('Erro no login:', error);
        return false;
      }

      if (data.user) {
        const profile = await fetchUserProfile(data.user.id);
        if (profile) {
          authStorage.saveUser(profile);
          dispatch({
            type: 'SET_SESSION',
            payload: {
              user: profile,
              isLoggedIn: true
            }
          });

          const obras = await fetchObras(data.user.id);
          dispatch({ type: 'SET_OBRAS', payload: obras });

          return true;
        }
      }
      
      return false;
    } catch (error) {
      console.error('Erro inesperado no login:', error);
      return false;
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  // Função de login admin
  const adminLogin = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });

      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        console.error('Erro no login admin:', error);
        return { success: false, error: 'Credenciais inválidas' };
      }

      if (data.user) {
        const profile = await fetchUserProfile(data.user.id);

        console.log('[AdminLogin] Perfil recuperado:', profile);

        if (!profile) {
          await supabase.auth.signOut();
          return { success: false, error: 'Perfil não encontrado' };
        }

        console.log('[AdminLogin] Verificando isAdmin:', profile.isAdmin);

        if (!profile.isAdmin) {
          console.log('[AdminLogin] Acesso negado - usuário não é admin');
          await supabase.auth.signOut();
          return { success: false, error: 'Acesso negado. Esta área é restrita a administradores.' };
        }

        console.log('[AdminLogin] Acesso permitido - usuário é admin');

        authStorage.saveUser(profile);
        dispatch({
          type: 'SET_SESSION',
          payload: {
            user: profile,
            isLoggedIn: true
          }
        });

        const obras = await fetchObras(data.user.id);
        dispatch({ type: 'SET_OBRAS', payload: obras });

        return { success: true };
      }

      return { success: false, error: 'Erro ao processar login' };
    } catch (error) {
      console.error('Erro inesperado no login admin:', error);
      return { success: false, error: 'Erro inesperado. Tente novamente.' };
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  // Função de logout
  const logout = async (): Promise<void> => {
    try {
      console.log('[Auth] Iniciando logout explícito do usuário');
      dispatch({ type: 'SET_LOADING', payload: true });

      console.log('[Auth] Limpando storage local...');
      authStorage.clearUser();

      console.log('[Auth] Limpando estado da aplicação...');
      dispatch({ type: 'LOGOUT' });

      console.log('[Auth] Fazendo logout no Supabase...');
      const { error } = await supabase.auth.signOut();
      if (error) {
        console.error('[Auth] Erro no logout do Supabase:', error);
      } else {
        console.log('[Auth] Logout do Supabase bem-sucedido');
      }

      console.log('[Auth] Logout completo');

    } catch (error) {
      console.error('[Auth] Erro inesperado no logout:', error);
      authStorage.clearUser();
      dispatch({ type: 'LOGOUT' });
      throw error;
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  // Função para adicionar obra
  const addObra = async (obraData: Omit<Obra, 'id' | 'userId'>): Promise<boolean> => {
    try {
      if (!state.usuario.id) return false;

      const { data, error } = await supabase
        .from('obras')
        .insert({
          user_id: state.usuario.id,
          nome: obraData.nome,
          tipo_obra: obraData.tipoObra,
          subtipo_obra: obraData.subtipoObra,
          endereco: obraData.endereco,
          tamanho_terreno: obraData.tamanhoTerreno,
          area_construida: obraData.areaConstruida,
          orcamento: obraData.orcamento,
          data_inicio: obraData.dataInicio.toISOString().split('T')[0],
          previsao_conclusao: obraData.previsaoConclusao.toISOString().split('T')[0],
          data_fim: obraData.dataFim ? obraData.dataFim.toISOString().split('T')[0] : null,
          status: obraData.status,
          responsavel: obraData.responsavel,
          descricao: obraData.descricao,
          arquivos: obraData.arquivos || []
        })
        .select()
        .single();

      if (error) {
        console.error('Erro ao adicionar obra:', error);
        return false;
      }

      // Converter dados do Supabase para o formato da aplicação
      const novaObra: Obra = {
        id: data.id,
        userId: data.user_id,
        nome: data.nome,
        tipoObra: data.tipo_obra,
        subtipoObra: data.subtipo_obra,
        endereco: data.endereco,
        tamanhoTerreno: data.tamanho_terreno,
        areaConstruida: data.area_construida,
        orcamento: data.orcamento,
        dataInicio: new Date(data.data_inicio),
        previsaoConclusao: new Date(data.previsao_conclusao),
        dataFim: data.data_fim ? new Date(data.data_fim) : null,
        status: data.status,
        responsavel: data.responsavel,
        descricao: data.descricao,
        gastos: [],
        arquivos: data.arquivos || []
      };

      dispatch({ type: 'ADD_OBRA', payload: novaObra });
      return true;
    } catch (error) {
      console.error('Erro ao adicionar obra:', error);
      return false;
    }
  };

  // Função para atualizar obra
  const updateObra = async (id: string, updates: Partial<Obra>): Promise<boolean> => {
    try {
      const updateData: any = {};
      
      if (updates.nome) updateData.nome = updates.nome;
      if (updates.tipoObra) updateData.tipo_obra = updates.tipoObra;
      if (updates.subtipoObra) updateData.subtipo_obra = updates.subtipoObra;
      if (updates.endereco) updateData.endereco = updates.endereco;
      if (updates.tamanhoTerreno !== undefined) updateData.tamanho_terreno = updates.tamanhoTerreno;
      if (updates.areaConstruida !== undefined) updateData.area_construida = updates.areaConstruida;
      if (updates.orcamento) updateData.orcamento = updates.orcamento;
      if (updates.dataInicio) updateData.data_inicio = updates.dataInicio.toISOString().split('T')[0];
      if (updates.previsaoConclusao) updateData.previsao_conclusao = updates.previsaoConclusao.toISOString().split('T')[0];
      if (updates.dataFim !== undefined) updateData.data_fim = updates.dataFim ? updates.dataFim.toISOString().split('T')[0] : null;
      if (updates.status) updateData.status = updates.status;
      if (updates.responsavel) updateData.responsavel = updates.responsavel;
      if (updates.descricao !== undefined) updateData.descricao = updates.descricao;
      if (updates.arquivos) updateData.arquivos = updates.arquivos;

      const { error } = await supabase
        .from('obras')
        .update(updateData)
        .eq('id', id);

      if (error) {
        console.error('Erro ao atualizar obra:', error);
        return false;
      }

      dispatch({ type: 'UPDATE_OBRA', payload: { id, ...updates } });
      return true;
    } catch (error) {
      console.error('Erro ao atualizar obra:', error);
      return false;
    }
  };

  // Função para excluir obra
  const deleteObra = async (id: string): Promise<boolean> => {
    try {
      const { error } = await supabase
        .from('obras')
        .delete()
        .eq('id', id);

      if (error) {
        console.error('Erro ao excluir obra:', error);
        return false;
      }

      dispatch({ type: 'DELETE_OBRA', payload: id });
      return true;
    } catch (error) {
      console.error('Erro ao excluir obra:', error);
      return false;
    }
  };

  // Função para adicionar gasto
  const addGasto = async (gasto: Gasto): Promise<boolean> => {
    try {
      // Verificar se a obra existe
      const obra = state.obras.find(o => o.id === gasto.obraId);
      if (!obra) {
        console.error('Obra não encontrada');
        return false;
      }

      // Inserir gasto na tabela gastos_obra
      const { data, error } = await supabase
        .from('gastos_obra')
        .insert({
          obra_id: gasto.obraId,
          descricao: gasto.descricao,
          categoria: gasto.categoria,
          cor_categoria: gasto.corCategoria,
          valor_total: gasto.valorTotal,
          quantidade: gasto.quantidade,
          unidade: gasto.unidade,
          valor_unitario: gasto.valorUnitario,
          tipo_mao_de_obra: gasto.tipoMaoDeObra,
          data: gasto.data.toISOString().split('T')[0]
        })
        .select()
        .single();

      if (error) {
        console.error('Erro ao adicionar gasto:', error);
        return false;
      }

      // Criar objeto Gasto com dados do banco
      const novoGasto: Gasto = {
        id: data.id,
        descricao: data.descricao,
        valorTotal: data.valor_total,
        quantidade: data.quantidade,
        unidade: data.unidade,
        valorUnitario: data.valor_unitario,
        categoria: data.categoria,
        corCategoria: data.cor_categoria,
        tipoMaoDeObra: data.tipo_mao_de_obra,
        data: new Date(data.data),
        obraId: data.obra_id,
        createdAt: new Date(data.created_at),
        updatedAt: new Date(data.updated_at)
      };

      dispatch({ type: 'ADD_GASTO', payload: novoGasto });
      return true;
    } catch (error) {
      console.error('Erro ao adicionar gasto:', error);
      return false;
    }
  };

  // Função para atualizar gasto
  const updateGasto = async (gasto: Gasto): Promise<boolean> => {
    try {
      const { data, error } = await supabase
        .from('gastos_obra')
        .update({
          descricao: gasto.descricao,
          categoria: gasto.categoria,
          cor_categoria: gasto.corCategoria,
          valor_total: gasto.valorTotal,
          quantidade: gasto.quantidade,
          unidade: gasto.unidade,
          valor_unitario: gasto.valorUnitario,
          tipo_mao_de_obra: gasto.tipoMaoDeObra,
          data: gasto.data.toISOString().split('T')[0]
        })
        .eq('id', gasto.id)
        .select()
        .single();

      if (error) {
        console.error('Erro ao atualizar gasto:', error);
        return false;
      }

      // Criar objeto Gasto atualizado com dados do banco
      const gastoAtualizado: Gasto = {
        id: data.id,
        descricao: data.descricao,
        valorTotal: data.valor_total,
        quantidade: data.quantidade,
        unidade: data.unidade,
        valorUnitario: data.valor_unitario,
        categoria: data.categoria,
        corCategoria: data.cor_categoria,
        tipoMaoDeObra: data.tipo_mao_de_obra,
        data: new Date(data.data),
        obraId: data.obra_id,
        createdAt: new Date(data.created_at),
        updatedAt: new Date(data.updated_at)
      };

      dispatch({ type: 'UPDATE_GASTO', payload: gastoAtualizado });
      return true;
    } catch (error) {
      console.error('Erro ao atualizar gasto:', error);
      return false;
    }
  };

  // 🔹 Verificação inicial de sessão
  useEffect(() => {
    let timeoutId: NodeJS.Timeout;
    let isMounted = true;

    const checkSession = async () => {
      const startTime = performance.now();
      try {
        console.log('[Auth] Iniciando verificação de sessão...');

        const sessionStart = performance.now();
        const { data, error } = await supabase.auth.getSession();
        const sessionDuration = performance.now() - sessionStart;
        console.log(`[Auth] getSession completou em ${sessionDuration.toFixed(0)}ms`);

        if (!isMounted) return;

        if (error) {
          console.error('[Auth] Erro ao verificar sessão:', error);
          console.error('[Auth] Tipo do erro:', error.name);
          console.error('[Auth] Mensagem:', error.message);

          const cachedUser = authStorage.getUser();
          if (cachedUser && authStorage.hasValidCache()) {
            console.log('[Auth] Usando dados em cache devido a erro temporário');
            dispatch({ type: 'SET_SESSION', payload: { user: cachedUser, isLoggedIn: true } });

            const obras = await fetchObras(cachedUser.id);
            dispatch({ type: 'SET_OBRAS', payload: obras });
          } else {
            dispatch({ type: 'SET_SESSION', payload: { user: null, isLoggedIn: false } });
          }
          dispatch({ type: 'SET_LOADING', payload: false });
          return;
        }

        if (data.session?.user) {
          console.log('[Auth] Sessão encontrada, carregando perfil e obras em paralelo...');
          const parallelStart = performance.now();

          const [profile, obras] = await Promise.all([
            fetchUserProfile(data.session.user.id),
            fetchObras(data.session.user.id)
          ]);

          const parallelDuration = performance.now() - parallelStart;
          console.log(`[Auth] Dados carregados em paralelo em ${parallelDuration.toFixed(0)}ms`);

          if (!isMounted) return;

          if (profile) {
            console.log('[Auth] Perfil e obras carregados com sucesso');
            authStorage.saveUser(profile);
            dispatch({ type: 'SET_SESSION', payload: { user: profile, isLoggedIn: true } });
            dispatch({ type: 'SET_OBRAS', payload: obras });
            console.log('[Auth] Obras carregadas:', obras.length);
          } else {
            console.log('[Auth] Perfil não encontrado');
            authStorage.clearUser();
            dispatch({ type: 'SET_SESSION', payload: { user: null, isLoggedIn: false } });
          }
        } else {
          console.log('[Auth] Nenhuma sessão ativa no Supabase');

          const cachedUser = authStorage.getUser();
          if (cachedUser && authStorage.hasValidCache()) {
            console.log('[Auth] Usando dados em cache - sessão pode ter expirado temporariamente');
            dispatch({ type: 'SET_SESSION', payload: { user: cachedUser, isLoggedIn: true } });

            const obras = await fetchObras(cachedUser.id);
            dispatch({ type: 'SET_OBRAS', payload: obras });
          } else {
            console.log('[Auth] Nenhum cache válido encontrado');
            authStorage.clearUser();
            dispatch({ type: 'SET_SESSION', payload: { user: null, isLoggedIn: false } });
          }
        }
      } catch (error) {
        const errorDuration = performance.now() - startTime;
        console.error(`[Auth] Erro ao verificar sessão após ${errorDuration.toFixed(0)}ms:`, error);

        if (error instanceof Error) {
          console.error('[Auth] Nome do erro:', error.name);
          console.error('[Auth] Mensagem:', error.message);
        }

        if (error && typeof error === 'object' && 'name' in error && error.name === 'AbortError') {
          console.error('[Auth] Requisição abortada por timeout - usando cache');
        }

        if (isMounted) {
          const cachedUser = authStorage.getUser();
          if (cachedUser && authStorage.hasValidCache()) {
            console.log('[Auth] Mantendo usuário logado com dados em cache devido a erro');
            dispatch({ type: 'SET_SESSION', payload: { user: cachedUser, isLoggedIn: true } });

            try {
              const obras = await fetchObras(cachedUser.id);
              dispatch({ type: 'SET_OBRAS', payload: obras });
            } catch (obrasError) {
              console.error('[Auth] Erro ao carregar obras, mantendo lista vazia');
            }
          } else {
            authStorage.clearUser();
            dispatch({ type: 'SET_SESSION', payload: { user: null, isLoggedIn: false } });
          }
        }
      } finally {
        if (isMounted) {
          const totalDuration = performance.now() - startTime;
          console.log(`[Auth] Verificação de sessão concluída em ${totalDuration.toFixed(0)}ms`);
          dispatch({ type: 'SET_LOADING', payload: false });
        }
      }
    };

    timeoutId = setTimeout(() => {
      if (isMounted) {
        console.warn('[Auth] ⚠️ Timeout na verificação de sessão (5s)');
        const cachedUser = authStorage.getUser();
        if (cachedUser && authStorage.hasValidCache()) {
          console.log('[Auth] Mantendo usuário logado com dados em cache após timeout');
          dispatch({ type: 'SET_SESSION', payload: { user: cachedUser, isLoggedIn: true } });
        } else {
          console.warn('[Auth] Forçando estado de não autenticado após timeout');
          authStorage.clearUser();
          dispatch({ type: 'SET_SESSION', payload: { user: null, isLoggedIn: false } });
        }
        dispatch({ type: 'SET_LOADING', payload: false });
      }
    }, 5000);

    checkSession();

    return () => {
      isMounted = false;
      clearTimeout(timeoutId);
    };
  }, []);

  // 🔹 Escutar mudanças na autenticação
  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        console.log('[Auth] State changed:', event, session?.user?.id);

        // Usar async IIFE para evitar deadlocks conforme documentação do Supabase
        (async () => {
          // Indicar que uma operação de autenticação está em andamento
          dispatch({ type: 'SET_LOADING', payload: true });

          try {
            if (event === 'SIGNED_IN' && session?.user) {
              console.log('[Auth] Usuário fez login, carregando perfil...');
              const profile = await fetchUserProfile(session.user.id);
              if (profile) {
                authStorage.saveUser(profile);
                dispatch({ type: 'SET_SESSION', payload: { user: profile, isLoggedIn: true } });

                const obras = await fetchObras(session.user.id);
                dispatch({ type: 'SET_OBRAS', payload: obras });
                console.log('[Auth] Login completo');
              } else {
                console.warn('[Auth] Perfil não encontrado após login');
                authStorage.clearUser();
                dispatch({ type: 'SET_SESSION', payload: { user: null, isLoggedIn: false } });
              }
            } else if (event === 'SIGNED_OUT') {
              console.log('[Auth] Usuário fez logout');
              authStorage.clearUser();
              dispatch({ type: 'SET_SESSION', payload: { user: null, isLoggedIn: false } });
              dispatch({ type: 'SET_OBRAS', payload: [] });
            } else if (event === 'TOKEN_REFRESHED') {
              console.log('[Auth] Token atualizado');
              authStorage.updateTimestamp();
            }
          } catch (error) {
            console.error('[Auth] Erro no onAuthStateChange:', error);
            authStorage.clearUser();
            dispatch({ type: 'SET_SESSION', payload: { user: null, isLoggedIn: false } });
          } finally {
            // Sempre finalizar o estado de carregamento
            dispatch({ type: 'SET_LOADING', payload: false });
          }
        })();
      }
    );

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  // Função para excluir gasto
  const deleteGasto = async (gastoId: string, obraId: string): Promise<boolean> => {
    try {
      const { error } = await supabase
        .from('gastos_obra')
        .delete()
        .eq('id', gastoId);

      if (error) {
        console.error('Erro ao excluir gasto:', error);
        return false;
      }

      // Atualizar estado removendo o gasto da obra
      dispatch({
        type: 'UPDATE_OBRA',
        payload: {
          id: obraId,
          gastos: state.obras.find(o => o.id === obraId)?.gastos.filter(g => g.id !== gastoId) || []
        }
      });

      return true;
    } catch (error) {
      console.error('Erro ao excluir gasto:', error);
      return false;
    }
  };

  // Função para atualizar lista de obras
  const refreshObras = async (): Promise<void> => {
    if (!state.usuario.id) return;

    try {
      const obras = await fetchObras(state.usuario.id);
      dispatch({ type: 'SET_OBRAS', payload: obras });
    } catch (error) {
      console.error('Erro ao atualizar obras:', error);
    }
  };

  // Função para verificar se usuário é admin
  const checkIsAdmin = (): boolean => {
    return state.usuario?.isAdmin || false;
  };

  // Função para atualizar perfil do usuário
  const updateUserProfile = async (
    updates: Partial<Pick<Usuario, 'nome' | 'email' | 'empresa' | 'telefone'>>
  ): Promise<{ success: boolean; error?: string }> => {
    try {
      if (!state.usuario.id) {
        return { success: false, error: 'Usuário não autenticado' };
      }

      if (updates.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(updates.email)) {
        return { success: false, error: 'Email inválido' };
      }

      if (updates.nome && updates.nome.trim().length < 2) {
        return { success: false, error: 'Nome deve ter pelo menos 2 caracteres' };
      }

      const updateData: any = {};
      if (updates.nome !== undefined) updateData.nome = updates.nome;
      if (updates.email !== undefined) updateData.email = updates.email;
      if (updates.empresa !== undefined) updateData.empresa = updates.empresa;
      if (updates.telefone !== undefined) updateData.telefone = updates.telefone;

      const { error } = await supabase
        .from('profiles')
        .update(updateData)
        .eq('id', state.usuario.id);

      if (error) {
        console.error('Erro ao atualizar perfil:', error);
        return { success: false, error: 'Erro ao salvar as alterações. Tente novamente.' };
      }

      const updatedUser = {
        ...state.usuario,
        ...updates
      };

      authStorage.saveUser(updatedUser);
      dispatch({
        type: 'UPDATE_USUARIO',
        payload: updates
      });

      return { success: true };
    } catch (error) {
      console.error('Erro ao atualizar perfil:', error);
      return { success: false, error: 'Erro inesperado ao atualizar perfil' };
    }
  };

  // Função para atualizar foto de perfil
  const updateProfilePhoto = async (photoUrl: string): Promise<boolean> => {
    try {
      if (!state.usuario.id) return false;

      const { error } = await supabase
        .from('profiles')
        .update({ avatar_url: photoUrl })
        .eq('id', state.usuario.id);

      if (error) {
        console.error('Erro ao atualizar foto de perfil:', error);
        return false;
      }

      const updatedUser = {
        ...state.usuario,
        avatarUrl: photoUrl
      };

      authStorage.saveUser(updatedUser);
      dispatch({
        type: 'UPDATE_USUARIO',
        payload: { avatarUrl: photoUrl }
      });

      return true;
    } catch (error) {
      console.error('Erro ao atualizar foto de perfil:', error);
      return false;
    }
  };

  // Função para fazer upload de múltiplos arquivos
  const uploadFiles = async (
    obraId: string,
    files: File[],
    category: ObraArquivo['fileCategory']
  ): Promise<{ success: boolean; error?: string }> => {
    try {
      console.log('[AppContext] Starting upload of', files.length, 'files for obra:', obraId);

      if (!state.usuario.id) {
        console.error('[AppContext] User not authenticated');
        return { success: false, error: 'Usuário não autenticado' };
      }

      console.log('[AppContext] User ID:', state.usuario.id, 'Category:', category);

      const uploadPromises = files.map((file, index) => {
        console.log(`[AppContext] Queueing upload ${index + 1}/${files.length}:`, file.name);
        return uploadObraFile(obraId, state.usuario.id, file, category);
      });

      console.log('[AppContext] Uploading all files in parallel...');
      const results = await Promise.all(uploadPromises);

      const successCount = results.filter(r => !r.error).length;
      const failedCount = results.filter(r => r.error).length;

      console.log('[AppContext] Upload results:', { successCount, failedCount });

      const hasErrors = results.some((result) => result.error);
      if (hasErrors) {
        const errorMessages = results
          .filter((r) => r.error)
          .map((r, idx) => `Arquivo ${idx + 1}: ${r.error}`)
          .join('\n');
        console.error('[AppContext] Upload errors:', errorMessages);

        if (failedCount === files.length) {
          return { success: false, error: `Todos os uploads falharam:\n${errorMessages}` };
        } else {
          return { success: false, error: `${failedCount} de ${files.length} uploads falharam:\n${errorMessages}` };
        }
      }

      console.log('[AppContext] All files uploaded successfully, refreshing obras...');
      await refreshObras();
      console.log('[AppContext] Obras refreshed');
      return { success: true };
    } catch (error) {
      console.error('[AppContext] Unexpected error during file upload:', error);
      if (error instanceof Error) {
        return { success: false, error: `Erro ao processar upload: ${error.message}` };
      }
      return { success: false, error: 'Erro inesperado ao processar upload dos arquivos' };
    }
  };

  // Função para deletar arquivo
  const deleteFile = async (arquivo: ObraArquivo, obraId: string): Promise<boolean> => {
    try {
      const success = await deleteObraFile(arquivo);
      if (success) {
        await refreshObras();
      }
      return success;
    } catch (error) {
      console.error('Erro ao deletar arquivo:', error);
      return false;
    }
  };

  // Função para buscar arquivos de uma obra
  const fetchFiles = async (obraId: string): Promise<ObraArquivo[]> => {
    try {
      return await fetchObraFiles(obraId);
    } catch (error) {
      console.error('Erro ao buscar arquivos:', error);
      return [];
    }
  };

  const fetchObrasFinalizadas = async (): Promise<void> => {
    if (!state.usuario.id) return;

    try {
      const { data, error } = await supabase
        .from('obras_finalizadas')
        .select('*')
        .eq('user_id', state.usuario.id)
        .order('data_finalizacao', { ascending: false });

      if (error) {
        console.error('Erro ao buscar obras finalizadas:', error);
        return;
      }

      const obrasFinalizadas: ObraFinalizada[] = data.map((obra: any) => ({
        id: obra.id,
        obraId: obra.obra_id,
        userId: obra.user_id,
        nome: obra.nome,
        tipoObra: obra.tipo_obra,
        subtipoObra: obra.subtipo_obra,
        endereco: obra.endereco,
        tamanhoTerreno: obra.tamanho_terreno,
        areaConstruida: obra.area_construida,
        responsavel: obra.responsavel,
        descricao: obra.descricao,
        dataInicio: new Date(obra.data_inicio),
        previsaoConclusao: new Date(obra.previsao_conclusao),
        dataFinalizacao: new Date(obra.data_finalizacao),
        dataVenda: obra.data_venda ? new Date(obra.data_venda) : undefined,
        valorVenda: obra.valor_venda,
        meioPagamento: obra.meio_pagamento,
        nomeComprador: obra.nome_comprador,
        orcamentoEstimado: obra.orcamento_estimado,
        orcamentoRealizado: obra.orcamento_realizado,
        custoTotal: obra.custo_total,
        lucroLiquido: obra.lucro_liquido,
        roi: obra.roi,
        margemLucro: obra.margem_lucro,
        gastosSnapshot: obra.gastos_snapshot || [],
        arquivosSnapshot: obra.arquivos_snapshot || [],
        createdAt: new Date(obra.created_at),
        updatedAt: new Date(obra.updated_at)
      }));

      dispatch({ type: 'SET_OBRAS_FINALIZADAS', payload: obrasFinalizadas });
    } catch (error) {
      console.error('Erro ao buscar obras finalizadas:', error);
    }
  };

  const finalizarObra = async (
    obraId: string,
    finalizacaoData: FinalizacaoData
  ): Promise<{ success: boolean; error?: string }> => {
    try {
      if (!state.usuario.id) {
        return { success: false, error: 'Usuário não autenticado' };
      }

      const obra = state.obras.find(o => o.id === obraId);
      if (!obra) {
        return { success: false, error: 'Obra não encontrada' };
      }

      const custoTotal = obra.gastos.reduce((acc, gasto) => acc + gasto.valorTotal, 0);
      const orcamentoRealizado = custoTotal;
      const lucroLiquido = finalizacaoData.valorVenda - custoTotal;
      const roi = custoTotal > 0 ? ((finalizacaoData.valorVenda - custoTotal) / custoTotal) * 100 : 0;
      const margemLucro = finalizacaoData.valorVenda > 0 ? (lucroLiquido / finalizacaoData.valorVenda) * 100 : 0;

      const { data, error } = await supabase
        .from('obras_finalizadas')
        .insert({
          obra_id: obra.id,
          user_id: state.usuario.id,
          nome: obra.nome,
          tipo_obra: obra.tipoObra,
          subtipo_obra: obra.subtipoObra,
          endereco: obra.endereco,
          tamanho_terreno: obra.tamanhoTerreno,
          area_construida: obra.areaConstruida,
          responsavel: obra.responsavel,
          descricao: obra.descricao,
          data_inicio: obra.dataInicio.toISOString().split('T')[0],
          previsao_conclusao: obra.previsaoConclusao.toISOString().split('T')[0],
          data_finalizacao: finalizacaoData.dataFinalizacao.toISOString().split('T')[0],
          data_venda: finalizacaoData.dataVenda ? finalizacaoData.dataVenda.toISOString().split('T')[0] : null,
          valor_venda: finalizacaoData.valorVenda,
          meio_pagamento: finalizacaoData.meioPagamento,
          nome_comprador: finalizacaoData.nomeComprador,
          orcamento_estimado: obra.orcamento,
          orcamento_realizado: orcamentoRealizado,
          custo_total: custoTotal,
          lucro_liquido: lucroLiquido,
          roi: roi,
          margem_lucro: margemLucro,
          gastos_snapshot: obra.gastos,
          arquivos_snapshot: obra.arquivos
        })
        .select()
        .single();

      if (error) {
        console.error('Erro ao finalizar obra:', error);
        return { success: false, error: 'Erro ao salvar os dados da obra finalizada' };
      }

      const updateSuccess = await updateObra(obra.id, {
        status: 'concluida',
        dataFim: finalizacaoData.dataFinalizacao
      });

      if (!updateSuccess) {
        return { success: false, error: 'Erro ao atualizar status da obra' };
      }

      const novaObraFinalizada: ObraFinalizada = {
        id: data.id,
        obraId: data.obra_id,
        userId: data.user_id,
        nome: data.nome,
        tipoObra: data.tipo_obra,
        subtipoObra: data.subtipo_obra,
        endereco: data.endereco,
        tamanhoTerreno: data.tamanho_terreno,
        areaConstruida: data.area_construida,
        responsavel: data.responsavel,
        descricao: data.descricao,
        dataInicio: new Date(data.data_inicio),
        previsaoConclusao: new Date(data.previsao_conclusao),
        dataFinalizacao: new Date(data.data_finalizacao),
        dataVenda: data.data_venda ? new Date(data.data_venda) : undefined,
        valorVenda: data.valor_venda,
        meioPagamento: data.meio_pagamento,
        nomeComprador: data.nome_comprador,
        orcamentoEstimado: data.orcamento_estimado,
        orcamentoRealizado: data.orcamento_realizado,
        custoTotal: data.custo_total,
        lucroLiquido: data.lucro_liquido,
        roi: data.roi,
        margemLucro: data.margem_lucro,
        gastosSnapshot: data.gastos_snapshot || [],
        arquivosSnapshot: data.arquivos_snapshot || [],
        createdAt: new Date(data.created_at),
        updatedAt: new Date(data.updated_at)
      };

      dispatch({ type: 'ADD_OBRA_FINALIZADA', payload: novaObraFinalizada });

      await refreshObras();

      return { success: true };
    } catch (error) {
      console.error('Erro ao finalizar obra:', error);
      return { success: false, error: 'Erro inesperado ao finalizar obra' };
    }
  };

  useEffect(() => {
    if (state.isLoggedIn && state.usuario.id) {
      fetchObrasFinalizadas();
    }
  }, [state.isLoggedIn, state.usuario.id]);

  return (
    <AppContext.Provider value={{
      state,
      dispatch,
      login,
      adminLogin,
      logout,
      addObra,
      updateObra,
      deleteObra,
      addGasto,
      updateGasto,
      deleteGasto,
      refreshObras,
      checkIsAdmin,
      updateUserProfile,
      updateProfilePhoto,
      uploadFiles,
      deleteFile,
      fetchFiles,
      finalizarObra,
      fetchObrasFinalizadas
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};