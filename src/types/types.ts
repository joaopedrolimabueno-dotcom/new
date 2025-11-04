// Interfaces principais
export interface Usuario {
  id: string;
  nome: string;
  email: string;
  empresa: string;
  telefone: string;
  isAdmin: boolean;
  avatarUrl?: string;
}

export interface DocumentTemplate {
  id: string;
  nome: string;
  descricao: string;
  pdf_path: string;
  docx_path: string;
  ordem: number;
  ativo: boolean;
  created_at: string;
  updated_at: string;
}

export interface Gasto {
  id: string;
  descricao: string;
  valorTotal: number;
  quantidade?: number;
  unidade?: string;
  valorUnitario: number;
  categoria: string;
  corCategoria?: string;
  tipoMaoDeObra?: string;
  data: Date;
  obraId: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface ObraArquivo {
  id: string;
  obraId: string;
  userId: string;
  fileName: string;
  filePath: string;
  fileUrl: string;
  fileType: string;
  fileSize: number;
  fileCategory: 'photos' | 'contracts' | 'invoices' | 'blueprints' | 'documents';
  createdAt: Date;
  updatedAt: Date;
}

export interface Obra {
  id: string;
  userId: string;
  nome: string;
  tipoObra: string;
  subtipoObra: string;
  endereco: string;
  tamanhoTerreno?: number;
  areaConstruida?: number;
  orcamento: number;
  dataInicio: Date;
  previsaoConclusao: Date;
  dataFim: Date | null;
  status: 'ativa' | 'pausada' | 'concluida';
  responsavel: string;
  descricao?: string;
  gastos: Gasto[];
  arquivos: ObraArquivo[];
}

export type MeioPagamento =
  | 'Dinheiro'
  | 'Financiamento'
  | 'Parcelado'
  | 'Transferência'
  | 'Permuta'
  | 'Misto';

export interface FinalizacaoData {
  valorVenda: number;
  dataFinalizacao: Date;
  dataVenda?: Date;
  meioPagamento: MeioPagamento;
  nomeComprador: string;
}

export interface ObraFinalizada {
  id: string;
  obraId: string;
  userId: string;
  nome: string;
  tipoObra: string;
  subtipoObra: string;
  endereco: string;
  tamanhoTerreno?: number;
  areaConstruida?: number;
  responsavel: string;
  descricao?: string;
  dataInicio: Date;
  previsaoConclusao: Date;
  dataFinalizacao: Date;
  dataVenda?: Date;
  valorVenda: number;
  meioPagamento: MeioPagamento;
  nomeComprador: string;
  orcamentoEstimado: number;
  orcamentoRealizado: number;
  custoTotal: number;
  lucroLiquido: number;
  roi: number;
  margemLucro: number;
  gastosSnapshot: Gasto[];
  arquivosSnapshot: ObraArquivo[];
  createdAt: Date;
  updatedAt: Date;
}

export interface AppState {
  isLoggedIn: boolean;
  isLoading: boolean;
  usuario: Usuario;
  obras: Obra[];
  obrasFinalizadas: ObraFinalizada[];
  isAdmin: boolean;
}

export interface InvestmentCalculation {
  investimentoTotal: number;
  valorVenda: number;
  tempoInvestido: number;
  taxaJuros: number;
  custoOportunidade: number;
  valorizacao: number;
  valorizacaoPercentual: number;
  retornoAnualizado: number;
  status: 'lucrativo' | 'neutro' | 'negativo';
}

export type AppAction =
  | { type: 'LOGIN'; payload: Usuario }
  | { type: 'LOGOUT' }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_SESSION'; payload: { user: Usuario | null; isLoggedIn: boolean } }
  | { type: 'SET_OBRAS'; payload: Obra[] }
  | { type: 'ADD_OBRA'; payload: Obra }
  | { type: 'UPDATE_OBRA'; payload: Partial<Obra> & { id: string } }
  | { type: 'DELETE_OBRA'; payload: string }
  | { type: 'ADD_GASTO'; payload: Gasto }
  | { type: 'UPDATE_GASTO'; payload: Gasto }
  | { type: 'UPDATE_USUARIO'; payload: Partial<Usuario> }
  | { type: 'SET_OBRAS_FINALIZADAS'; payload: ObraFinalizada[] }
  | { type: 'ADD_OBRA_FINALIZADA'; payload: ObraFinalizada };