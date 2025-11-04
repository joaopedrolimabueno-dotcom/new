/*
  # Create Finalized Projects Table

  1. New Tables
    - `obras_finalizadas`
      - `id` (uuid, primary key)
      - `obra_id` (uuid, reference to original obra)
      - `user_id` (uuid, reference to user)
      - Project snapshot fields (nome, tipo_obra, endereco, etc.)
      - Sale tracking fields:
        - `valor_venda` (numeric, sale price of the property)
        - `data_finalizacao` (date, project completion date)
        - `data_venda` (date, property sale date)
        - `meio_pagamento` (text, payment method)
        - `nome_comprador` (text, buyer name)
      - Financial metrics:
        - `custo_total` (numeric, total project costs)
        - `orcamento_estimado` (numeric, original budget)
        - `orcamento_realizado` (numeric, actual budget spent)
        - `roi` (numeric, calculated return on investment)
        - `lucro_liquido` (numeric, net profit)
        - `margem_lucro` (numeric, profit margin percentage)
      - Snapshot data:
        - `gastos_snapshot` (jsonb, all expenses at completion)
        - `arquivos_snapshot` (jsonb, all documents at completion)
      - Timestamps

  2. Security
    - Enable RLS on `obras_finalizadas` table
    - Add policies for users to view only their own finalized projects
    - Add policy for users to insert finalized projects
    - Finalized projects are immutable (no update or delete policies)

  3. Important Notes
    - Data is immutable once created to maintain historical accuracy
    - All financial calculations are stored at time of finalization
    - Original obra record remains but marked as 'concluida'
*/

CREATE TABLE IF NOT EXISTS public.obras_finalizadas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  obra_id uuid REFERENCES public.obras(id) ON DELETE CASCADE NOT NULL,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  
  nome text NOT NULL,
  tipo_obra text NOT NULL,
  subtipo_obra text NOT NULL,
  endereco text NOT NULL,
  tamanho_terreno numeric,
  area_construida numeric,
  responsavel text NOT NULL,
  descricao text,
  
  data_inicio date NOT NULL,
  previsao_conclusao date NOT NULL,
  data_finalizacao date NOT NULL,
  data_venda date,
  
  valor_venda numeric NOT NULL,
  meio_pagamento text NOT NULL,
  nome_comprador text NOT NULL,
  
  orcamento_estimado numeric NOT NULL,
  orcamento_realizado numeric NOT NULL,
  custo_total numeric NOT NULL,
  lucro_liquido numeric NOT NULL,
  roi numeric NOT NULL,
  margem_lucro numeric NOT NULL,
  
  gastos_snapshot jsonb DEFAULT '[]'::jsonb,
  arquivos_snapshot jsonb DEFAULT '[]'::jsonb,
  
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE public.obras_finalizadas ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own finalized obras"
  ON public.obras_finalizadas
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own finalized obras"
  ON public.obras_finalizadas
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE TRIGGER obras_finalizadas_updated_at
  BEFORE UPDATE ON public.obras_finalizadas
  FOR EACH ROW
  EXECUTE FUNCTION handle_updated_at();

CREATE INDEX IF NOT EXISTS idx_obras_finalizadas_user_id ON public.obras_finalizadas(user_id);
CREATE INDEX IF NOT EXISTS idx_obras_finalizadas_obra_id ON public.obras_finalizadas(obra_id);
CREATE INDEX IF NOT EXISTS idx_obras_finalizadas_data_finalizacao ON public.obras_finalizadas(data_finalizacao DESC);