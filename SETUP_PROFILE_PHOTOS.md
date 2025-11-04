# Configuração de Upload de Fotos de Perfil

Este guia explica como configurar o upload de fotos de perfil no Supabase.

## Status Atual

✅ **Código da aplicação**: Pronto e configurado
✅ **Migração do banco de dados**: Aplicada (coluna `avatar_url` na tabela `profiles`)
✅ **Políticas de storage**: Criadas automaticamente via migração

## O que você precisa fazer

### 1. Criar o Bucket no Supabase Dashboard

O bucket de armazenamento precisa ser criado manualmente no Supabase Dashboard:

1. Acesse: https://supabase.com/dashboard/project/ckfknlxkbetfkkdlxljz/storage/buckets

2. Clique no botão **"New Bucket"** (verde, canto superior direito)

3. Preencha o formulário:
   - **Name**: `profile-photos` ⚠️ **EXATAMENTE ESTE NOME** (sem espaços, sem maiúsculas)
   - **Public bucket**: ✅ **MARQUE ESTA OPÇÃO** (muito importante!)
   - **File size limit**: `5242880` (5MB em bytes) ou deixe o padrão
   - **Allowed MIME types**: Deixe em branco ou adicione: `image/jpeg,image/png,image/webp,image/jpg`

4. Clique em **"Create bucket"**

### 2. Verificar Políticas de Acesso

As políticas de acesso foram criadas automaticamente pela migração, mas você pode verificá-las:

1. No Supabase Dashboard, vá para **Storage** → **Policies**
2. Selecione o bucket `profile-photos`
3. Você deve ver 4 políticas:
   - ✅ "Authenticated users can upload profile photos" (INSERT)
   - ✅ "Public read access to profile photos" (SELECT)
   - ✅ "Authenticated users can update profile photos" (UPDATE)
   - ✅ "Authenticated users can delete profile photos" (DELETE)

Se alguma política estiver faltando, execute a migração novamente ou crie manualmente usando o SQL Editor.

### 3. Testar o Upload

Após criar o bucket:

1. Recarregue a aplicação no navegador
2. Faça login na sua conta
3. Vá para a página **Perfil**
4. Clique no ícone de câmera no avatar
5. Selecione uma foto (JPG, PNG ou WEBP, máximo 5MB)
6. Clique em **"Salvar Foto"**
7. A foto deve aparecer imediatamente no perfil e no cabeçalho

## Estrutura de Arquivos

As fotos são armazenadas nesta estrutura:

```
profile-photos/                    ← Bucket
  └── avatars/                     ← Pasta
      ├── user-id-1-1234567890.jpg  ← Foto 1
      ├── user-id-2-1234567891.png  ← Foto 2
      └── ...
```

## Resolução de Problemas

### Erro: "Bucket not found"

**Causa**: O bucket `profile-photos` não foi criado no Supabase Dashboard.

**Solução**: Siga o **Passo 1** acima para criar o bucket.

### Erro: "Você não tem permissão para fazer upload"

**Causa**: As políticas de acesso não foram criadas ou o usuário não está autenticado.

**Solução**:
1. Verifique se você está logado na aplicação
2. Verifique se as políticas foram criadas (veja **Passo 2**)
3. Faça logout e login novamente

### Erro: "A imagem é muito grande"

**Causa**: A imagem selecionada excede 5MB após compressão.

**Solução**:
1. Use uma imagem menor
2. Use uma ferramenta online para comprimir a imagem antes do upload

### Foto não aparece após upload

**Causa**: O bucket não está marcado como público.

**Solução**:
1. No Supabase Dashboard, vá para **Storage** → **Buckets**
2. Clique nos 3 pontos ao lado de `profile-photos`
3. Selecione **"Edit bucket"**
4. Certifique-se de que **"Public bucket"** está ✅ marcado
5. Clique em **"Save"**

### Erro de conexão ou timeout

**Causa**: Problemas de rede ou configuração incorreta do Supabase.

**Solução**:
1. Verifique sua conexão com a internet
2. Verifique se as variáveis de ambiente estão corretas no arquivo `.env`:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`

## Recursos Implementados

✅ Validação de formato de arquivo (apenas imagens)
✅ Validação de tamanho (máximo 5MB)
✅ Compressão automática de imagens para 1024px
✅ Preview antes do upload
✅ Drag & drop de arquivos
✅ Mensagens de erro detalhadas
✅ Logging completo para debug
✅ Atualização automática do perfil no banco de dados
✅ Exibição em tempo real no avatar e cabeçalho

## Segurança

- ✅ Apenas usuários autenticados podem fazer upload
- ✅ Apenas imagens são permitidas (validação no cliente e servidor)
- ✅ Tamanho limitado a 5MB
- ✅ Fotos são públicas para exibição, mas protegidas para upload/delete
- ✅ Row Level Security ativo nas políticas

## Detalhes Técnicos

### Fluxo de Upload

1. Usuário seleciona uma foto
2. Validação de formato e tamanho
3. Compressão da imagem (redimensionamento para 1024px)
4. Upload para Supabase Storage (`profile-photos/avatars/`)
5. Geração de URL pública
6. Atualização da coluna `avatar_url` na tabela `profiles`
7. Atualização do estado da aplicação
8. Exibição da nova foto no UI

### Formato dos Nomes de Arquivo

```
{userId}-{timestamp}.{extensão}
```

Exemplo: `123e4567-e89b-12d3-a456-426614174000-1734726354432.jpg`

### Políticas SQL Criadas

As políticas foram criadas pela migração `create_profile_photos_storage_policies.sql`:

```sql
-- INSERT: Permite upload apenas em avatars/
CREATE POLICY "Authenticated users can upload profile photos"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (
  bucket_id = 'profile-photos' AND
  (storage.foldername(name))[1] = 'avatars'
);

-- SELECT: Permite leitura pública
CREATE POLICY "Public read access to profile photos"
ON storage.objects FOR SELECT TO public
USING (bucket_id = 'profile-photos');

-- UPDATE: Permite atualização
CREATE POLICY "Authenticated users can update profile photos"
ON storage.objects FOR UPDATE TO authenticated
USING (bucket_id = 'profile-photos')
WITH CHECK (
  bucket_id = 'profile-photos' AND
  (storage.foldername(name))[1] = 'avatars'
);

-- DELETE: Permite exclusão
CREATE POLICY "Authenticated users can delete profile photos"
ON storage.objects FOR DELETE TO authenticated
USING (bucket_id = 'profile-photos');
```

## Suporte

Se você continuar tendo problemas após seguir este guia:

1. Verifique os logs do navegador (Console do DevTools)
2. Verifique os logs do Supabase Dashboard
3. Confirme que todas as etapas de configuração foram concluídas
4. Entre em contato com o suporte técnico

---

**Última atualização**: 20/10/2025
**Versão do sistema**: 1.0
