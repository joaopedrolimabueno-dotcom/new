# ⚠️ ERRO: Bucket não encontrado - Configuração Necessária

Se você está vendo o erro **"Bucket not found"**, é porque o armazenamento do Supabase ainda não foi configurado.

## ✅ Solução Rápida (3 minutos)

### Passo 1: Criar o Bucket

1. **Abra o Supabase Dashboard**: https://supabase.com/dashboard/project/ckfknlxkbetfkkdlxljz/storage/buckets
2. Clique no botão verde **"New Bucket"**
3. Preencha exatamente assim:
   - **Name**: `profile-photos` ⚠️ **EXATAMENTE ESTE NOME**
   - **Public bucket**: ✅ **MARQUE ESTA CAIXA**
   - **File size limit**: `5242880` (ou deixe o padrão)
4. Clique em **"Create bucket"**

### Passo 2: Configurar Políticas de Acesso

Depois de criar o bucket, você precisa configurar quem pode fazer upload.

1. No Supabase Dashboard, vá em **Storage** → **Policies**
2. Selecione o bucket **profile-photos**
3. Clique em **"New Policy"**
4. Clique em **"For full customization"** (ou "Criar política personalizada")

#### Política 1: Permitir Upload (OBRIGATÓRIA)

Cole este SQL:

```sql
CREATE POLICY "Usuários autenticados podem fazer upload"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'profile-photos'
);
```

#### Política 2: Permitir Leitura Pública (OBRIGATÓRIA)

Cole este SQL:

```sql
CREATE POLICY "Acesso público de leitura"
ON storage.objects
FOR SELECT
TO public
USING (bucket_id = 'profile-photos');
```

#### Política 3: Permitir Atualização

```sql
CREATE POLICY "Usuários podem atualizar suas fotos"
ON storage.objects
FOR UPDATE
TO authenticated
USING (bucket_id = 'profile-photos')
WITH CHECK (bucket_id = 'profile-photos');
```

#### Política 4: Permitir Exclusão

```sql
CREATE POLICY "Usuários podem deletar suas fotos"
ON storage.objects
FOR DELETE
TO authenticated
USING (bucket_id = 'profile-photos');
```

### Passo 3: Adicionar Coluna no Banco (se necessário)

Se você ainda não aplicou a migração, execute no **SQL Editor** do Supabase:

```sql
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS avatar_url text;
CREATE INDEX IF NOT EXISTS idx_profiles_avatar_url ON profiles(avatar_url);
```

## ✅ Testar

Depois de completar os passos acima:

1. Recarregue a página do aplicativo
2. Vá em **Perfil**
3. Clique no botão da câmera
4. Faça upload de uma foto
5. A foto deve aparecer no perfil e no cabeçalho

## 🔍 Verificar se Funcionou

No Supabase Dashboard:

1. Vá em **Storage** → **profile-photos**
2. Você deve ver uma pasta **avatars** com suas fotos
3. Vá em **Table Editor** → **profiles**
4. A coluna **avatar_url** deve ter um link para sua foto

## 🆘 Ainda com Problemas?

### Erro: "Bucket not found"
- ✅ Certifique-se de que o nome do bucket é exatamente `profile-photos`
- ✅ Verifique se o bucket foi criado corretamente no Storage

### Erro: "Permission denied" ou "Unauthorized"
- ✅ Certifique-se de que as políticas foram criadas
- ✅ Verifique se você está logado no aplicativo
- ✅ Certifique-se de que o bucket está marcado como **public**

### Foto não aparece
- ✅ Verifique se o bucket é **público** (Public bucket = enabled)
- ✅ Verifique se as políticas de SELECT foram criadas
- ✅ Teste o link da foto diretamente no navegador

## 📝 Estrutura dos Arquivos

As fotos ficam armazenadas assim:

```
profile-photos/
  └── avatars/
      ├── user-id-1234-1760976654432.png
      ├── user-id-5678-1760976654433.jpg
      └── ...
```

## 🔐 Segurança

- ✅ Fotos são automaticamente comprimidas para 1024px
- ✅ Tamanho máximo: 5MB
- ✅ Apenas formatos de imagem permitidos (JPEG, PNG, WEBP)
- ✅ Uploads validados no cliente e servidor
- ✅ Bucket público permite apenas leitura - uploads requerem autenticação
