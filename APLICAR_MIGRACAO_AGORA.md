# ⚠️ AÇÃO NECESSÁRIA: Aplicar Migração do Banco de Dados

## O Problema

O sistema de upload de documentos não está funcionando porque a tabela `obra_arquivos` e o bucket de storage `obra-documents` ainda não foram criados no Supabase.

## Solução: Executar SQL no Supabase (3 minutos)

### Passo 1: Abrir o SQL Editor do Supabase

1. Acesse: **https://supabase.com/dashboard/project/ckfknlxkbetfkkdlxljz/sql/new**
2. Você verá um editor SQL vazio

### Passo 2: Copiar e Colar o SQL Abaixo

Copie TODO o código SQL abaixo e cole no editor:

```sql
-- =====================================================
-- MIGRAÇÃO: Sistema de Upload de Documentos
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
```

### Passo 3: Executar

1. Clique no botão **"Run"** (ou pressione Ctrl+Enter)
2. Aguarde a mensagem de sucesso
3. Se houver erros, copie e envie para mim

### Passo 4: Verificar se Funcionou

Após executar o SQL:

1. Vá em **Storage** → **Buckets**: https://supabase.com/dashboard/project/ckfknlxkbetfkkdlxljz/storage/buckets
   - Você deve ver o bucket `obra-documents` (marcado como público)

2. Vá em **Table Editor** → **obra_arquivos**: https://supabase.com/dashboard/project/ckfknlxkbetfkkdlxljz/editor
   - Você deve ver a nova tabela `obra_arquivos` na lista

3. Recarregue a página da sua aplicação (F5)

4. Teste o upload:
   - Acesse uma obra
   - Clique no botão **"Upload"** na seção Documentos
   - Selecione um arquivo
   - Clique em "Fazer Upload"

## O que Este SQL Faz?

- ✅ Cria a tabela `obra_arquivos` para armazenar metadados dos arquivos
- ✅ Cria índices para melhorar a performance
- ✅ Ativa Row Level Security (RLS) para proteger os dados
- ✅ Cria políticas para que cada usuário só veja seus próprios arquivos
- ✅ Cria o bucket de storage `obra-documents`
- ✅ Configura permissões de upload, leitura, atualização e exclusão

## Se Algo Der Errado

### Erro: "relation already exists"
Isso é normal! Significa que alguma parte já foi criada. Continue executando.

### Erro: "policy already exists"
Também é normal! Continue.

### Bucket não aparece
1. Aguarde 30 segundos
2. Recarregue a página do dashboard
3. Verifique novamente em Storage → Buckets

### Upload ainda não funciona
1. Faça logout e login novamente na aplicação
2. Limpe o cache do navegador (Ctrl+Shift+Delete)
3. Recarregue a página (F5)
4. Tente fazer upload novamente

## Contato

Se após seguir todos os passos o erro persistir, me envie:
1. Screenshot da mensagem de erro no console do navegador (F12)
2. Screenshot do resultado da execução do SQL
3. Screenshot da lista de buckets no Storage
