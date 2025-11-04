-- =====================================================
-- COPIE ESTE SQL COMPLETO E EXECUTE NO SUPABASE
-- Link: https://supabase.com/dashboard/project/ckfknlxkbetfkkdlxljz/sql/new
-- =====================================================

-- 1. CRIAR TABELA obra_arquivos
CREATE TABLE IF NOT EXISTS obra_arquivos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  obra_id uuid NOT NULL REFERENCES obras(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  file_name text NOT NULL,
  file_path text NOT NULL,
  file_url text NOT NULL,
  file_type text NOT NULL,
  file_size bigint NOT NULL,
  file_category text NOT NULL DEFAULT 'documents',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- 2. CRIAR ÍNDICES
CREATE INDEX IF NOT EXISTS idx_obra_arquivos_obra_id ON obra_arquivos(obra_id);
CREATE INDEX IF NOT EXISTS idx_obra_arquivos_user_id ON obra_arquivos(user_id);
CREATE INDEX IF NOT EXISTS idx_obra_arquivos_category ON obra_arquivos(file_category);
CREATE INDEX IF NOT EXISTS idx_obra_arquivos_created_at ON obra_arquivos(created_at DESC);

-- 3. ATIVAR RLS
ALTER TABLE obra_arquivos ENABLE ROW LEVEL SECURITY;

-- 4. POLÍTICAS RLS - Leitura
CREATE POLICY "Users can read own obra files"
  ON obra_arquivos
  FOR SELECT
  TO authenticated
  USING (
    user_id = auth.uid()
    OR
    EXISTS (
      SELECT 1 FROM obras
      WHERE obras.id = obra_arquivos.obra_id
      AND obras.user_id = auth.uid()
    )
  );

-- 5. POLÍTICAS RLS - Upload
CREATE POLICY "Users can upload files to own obras"
  ON obra_arquivos
  FOR INSERT
  TO authenticated
  WITH CHECK (
    user_id = auth.uid()
    AND
    EXISTS (
      SELECT 1 FROM obras
      WHERE obras.id = obra_arquivos.obra_id
      AND obras.user_id = auth.uid()
    )
  );

-- 6. POLÍTICAS RLS - Atualização
CREATE POLICY "Users can update own obra files"
  ON obra_arquivos
  FOR UPDATE
  TO authenticated
  USING (
    user_id = auth.uid()
    OR
    EXISTS (
      SELECT 1 FROM obras
      WHERE obras.id = obra_arquivos.obra_id
      AND obras.user_id = auth.uid()
    )
  )
  WITH CHECK (
    user_id = auth.uid()
    OR
    EXISTS (
      SELECT 1 FROM obras
      WHERE obras.id = obra_arquivos.obra_id
      AND obras.user_id = auth.uid()
    )
  );

-- 7. POLÍTICAS RLS - Exclusão
CREATE POLICY "Users can delete own obra files"
  ON obra_arquivos
  FOR DELETE
  TO authenticated
  USING (
    user_id = auth.uid()
    OR
    EXISTS (
      SELECT 1 FROM obras
      WHERE obras.id = obra_arquivos.obra_id
      AND obras.user_id = auth.uid()
    )
  );

-- 8. CRIAR BUCKET DE STORAGE
INSERT INTO storage.buckets (id, name, public)
VALUES ('obra-documents', 'obra-documents', true)
ON CONFLICT (id) DO NOTHING;

-- 9. POLÍTICAS DE STORAGE - Upload
CREATE POLICY "Authenticated users can upload obra documents"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'obra-documents'
  );

-- 10. POLÍTICAS DE STORAGE - Leitura Pública
CREATE POLICY "Public read access for obra documents"
  ON storage.objects
  FOR SELECT
  TO public
  USING (bucket_id = 'obra-documents');

-- 11. POLÍTICAS DE STORAGE - Atualização
CREATE POLICY "Users can update their obra documents"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (bucket_id = 'obra-documents')
  WITH CHECK (bucket_id = 'obra-documents');

-- 12. POLÍTICAS DE STORAGE - Exclusão
CREATE POLICY "Users can delete their obra documents"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (bucket_id = 'obra-documents');

-- =====================================================
-- PRONTO! Agora clique em "Run" para executar
-- =====================================================
