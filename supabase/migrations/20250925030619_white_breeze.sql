/*
  # Criar tabela de obras

  1. Nova Tabela
    - `obras`
      - `id` (uuid, primary key, auto-generated)
      - `user_id` (uuid, foreign key para auth.users)
      - `nome` (text, nome da obra)
      - `tipo_obra` (text, tipo da obra)
      - `subtipo_obra` (text, subtipo da obra)
      - `endereco` (text, endereço da obra)
      - `tamanho_terreno` (numeric, tamanho do terreno em m²)
      - `area_construida` (numeric, área construída em m²)
      - `orcamento` (numeric, orçamento da obra)
      - `data_inicio` (date, data de início)
      - `previsao_conclusao` (date, previsão de conclusão)
      - `data_fim` (date, data de finalização)
      - `status` (text, status da obra: ativa, pausada, concluida)
      - `responsavel` (text, responsável pela obra)
      - `descricao` (text, descrição da obra)
      - `gastos` (jsonb, array de gastos)
      - `arquivos` (jsonb, array de arquivos)
      - `created_at` (timestamp, data de criação)
      - `updated_at` (timestamp, data de atualização)

  2. Segurança
    - Habilitar RLS na tabela `obras`
    - Política para usuários verem apenas suas próprias obras
    - Política para usuários criarem obras para si mesmos
    - Política para usuários atualizarem suas próprias obras
    - Política para usuários excluírem suas próprias obras

  3. Triggers
    - Trigger para atualizar `updated_at` automaticamente
*/

-- Criar tabela obras
CREATE TABLE IF NOT EXISTS public.obras (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  nome text NOT NULL,
  tipo_obra text NOT NULL,
  subtipo_obra text NOT NULL,
  endereco text NOT NULL,
  tamanho_terreno numeric,
  area_construida numeric,
  orcamento numeric NOT NULL,
  data_inicio date NOT NULL,
  previsao_conclusao date NOT NULL,
  data_fim date,
  status text NOT NULL CHECK (status IN ('ativa', 'pausada', 'concluida')),
  responsavel text NOT NULL,
  descricao text,
  gastos jsonb DEFAULT '[]'::jsonb,
  arquivos jsonb DEFAULT '[]'::jsonb,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Habilitar RLS
ALTER TABLE public.obras ENABLE ROW LEVEL SECURITY;

-- Políticas RLS
CREATE POLICY "Users can view own obras"
  ON public.obras
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own obras"
  ON public.obras
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own obras"
  ON public.obras
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own obras"
  ON public.obras
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Trigger para updated_at
CREATE TRIGGER obras_updated_at
  BEFORE UPDATE ON public.obras
  FOR EACH ROW
  EXECUTE FUNCTION handle_updated_at();