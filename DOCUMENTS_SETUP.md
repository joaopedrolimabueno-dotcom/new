# Sistema de Gerenciamento de Documentos - Guia de Configuração

## ⚠️ IMPORTANTE: Leia Primeiro!

**SE VOCÊ ESTÁ VENDO ERROS NO UPLOAD DE DOCUMENTOS:**
👉 **Leia e siga o arquivo `APLICAR_MIGRACAO_AGORA.md` primeiro!**

Erros comuns que indicam que a migração não foi aplicada:
- "Could not find the table 'public.obra_arquivos'"
- "Bucket not found"
- "Erro ao fazer upload"

## Visão Geral

O sistema de upload de documentos foi implementado com sucesso! Agora você pode fazer upload, visualizar e gerenciar múltiplos tipos de arquivos para cada obra, incluindo fotos, contratos, notas fiscais, projetos e documentos gerais.

## Configuração Necessária

### Passo 1: Aplicar Migração do Banco de Dados ⚠️ OBRIGATÓRIO

**ATENÇÃO:** Este passo é OBRIGATÓRIO. O sistema não funcionará sem ele.

**📄 Siga as instruções detalhadas no arquivo: `APLICAR_MIGRACAO_AGORA.md`**

Ou execute manualmente:

1. Acesse: https://supabase.com/dashboard/project/ckfknlxkbetfkkdlxljz/sql/new
2. Copie e cole TODO o SQL do arquivo `APLICAR_MIGRACAO_AGORA.md`
3. Clique em "Run" para executar
4. Aguarde a mensagem de sucesso

Esta migração irá:
- Criar a tabela `obra_arquivos` para armazenar metadados dos arquivos
- Criar o bucket de storage `obra-documents` para armazenar os arquivos
- Configurar as políticas de segurança (RLS) necessárias
- Configurar as políticas de storage para uploads e acessos

### Passo 2: Verificar Configuração do Storage

Após aplicar a migração, verifique no Supabase Dashboard:

1. Vá em **Storage** → **Buckets**
2. Você deve ver o bucket `obra-documents` marcado como público
3. Verifique as políticas em **Storage** → **Policies**

### Passo 3: Testar a Funcionalidade

1. Faça login na aplicação
2. Acesse qualquer obra (Obras → Clique em uma obra)
3. Na seção "Documentos", clique no botão **Upload**
4. Selecione a categoria do arquivo (Fotos, Documentos, Contratos, etc.)
5. Escolha um ou múltiplos arquivos
6. Clique em "Fazer Upload"

## Funcionalidades Implementadas

### Upload de Arquivos
- **Múltiplos arquivos**: Selecione vários arquivos de uma vez
- **Drag and drop**: Arraste arquivos diretamente para a área de upload
- **Categorização**: Organize arquivos por tipo (Fotos, Contratos, Notas Fiscais, Projetos, Documentos)
- **Validação**: Verificação automática de tipo e tamanho de arquivo
- **Compressão de imagens**: Imagens são automaticamente comprimidas para otimizar o armazenamento

### Tipos de Arquivo Suportados
- **Imagens**: JPG, PNG, WEBP (máx. 5MB)
- **Documentos**: PDF, Word (.doc, .docx), Excel (.xls, .xlsx), CSV, TXT (máx. 10MB)

### Gerenciamento de Arquivos
- **Visualização**: Preview de imagens em modal
- **Download**: Baixe qualquer arquivo com um clique
- **Exclusão**: Remova arquivos indesejados
- **Filtros**: Filtre arquivos por categoria
- **Organização**: Arquivos organizados por data de upload

### Interface
- Design moderno e responsivo
- Indicadores de progresso durante upload
- Feedback visual para todas as ações
- Mensagens de erro claras e úteis

## Estrutura de Armazenamento

Os arquivos são organizados no storage da seguinte forma:

```
obra-documents/
  └── {obra_id}/
      ├── photos/
      │   └── arquivo-1.jpg
      ├── documents/
      │   └── documento-1.pdf
      ├── contracts/
      │   └── contrato-1.pdf
      ├── invoices/
      │   └── nota-fiscal-1.pdf
      └── blueprints/
          └── projeto-1.pdf
```

## Segurança

- **Autenticação obrigatória**: Apenas usuários autenticados podem fazer upload
- **Isolamento por usuário**: Usuários só veem arquivos de suas próprias obras
- **Validação de tipos**: Apenas tipos de arquivo permitidos podem ser enviados
- **Limites de tamanho**: Proteção contra uploads muito grandes
- **RLS ativado**: Políticas de Row Level Security protegem os dados

## Componentes Criados

1. **DocumentUploadModal** (`src/components/UI/DocumentUploadModal.tsx`)
   - Modal de upload com drag-and-drop
   - Seleção de categoria
   - Preview de arquivos

2. **FileList** (`src/components/UI/FileList.tsx`)
   - Lista de arquivos com filtros
   - Ações (visualizar, baixar, excluir)
   - Preview de imagens

3. **Utilitários** (`src/lib/fileUpload.ts`)
   - Funções de upload e validação
   - Compressão de imagens
   - Formatação de tamanhos

## Solução de Problemas

### Erro: "Bucket not found"
- Certifique-se de que executou a migração SQL
- Verifique se o bucket `obra-documents` foi criado no Storage

### Erro: "Permission denied"
- Verifique se as políticas de storage foram criadas corretamente
- Certifique-se de estar logado na aplicação

### Upload falha sem mensagem
- Verifique o tamanho do arquivo (máx. 5MB para imagens, 10MB para documentos)
- Confirme que o tipo de arquivo é suportado
- Verifique o console do navegador para erros detalhados

### Arquivos não aparecem
- Aguarde alguns segundos e recarregue a página
- Verifique se o upload foi concluído com sucesso
- Confirme que está visualizando a obra correta

## Melhorias Futuras Possíveis

- Edição/renomeação de arquivos após upload
- Download em lote (ZIP)
- Compartilhamento de arquivos com terceiros
- Versionamento de documentos
- OCR para extração de texto de PDFs
- Galeria de fotos com slideshow
- Anotações e comentários em arquivos

## Suporte

Se encontrar problemas, verifique:
1. Console do navegador (F12) para erros JavaScript
2. Network tab para erros de requisição
3. Supabase Dashboard → Logs para erros do servidor
