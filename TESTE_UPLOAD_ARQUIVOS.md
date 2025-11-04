# Guia de Teste - Upload de Arquivos PDF e DOCX

## Como Testar as Correções

### 1. Abrir o Console do Navegador

1. Pressione `F12` ou clique com botão direito → "Inspecionar"
2. Vá para a aba "Console"
3. Deixe o console aberto durante os testes

### 2. Fazer Upload de PDF

1. Acesse uma obra existente
2. Clique no botão "Upload" na seção Documentos
3. Selecione categoria "Documentos"
4. Escolha um arquivo PDF
5. Clique em "Fazer Upload"

**Resultado Esperado:**
- O modal deve fechar automaticamente
- O arquivo deve aparecer na lista de documentos
- No console, você verá logs como:
  ```
  [ObraDetail] Starting file upload for 1 files
  [AppContext] Starting upload of 1 files...
  [FileUpload] Starting upload for file: documento.pdf Type: application/pdf
  [FileUpload] Skipping compression for non-image file
  [FileUpload] Upload completed successfully!
  ```

### 3. Fazer Upload de DOCX

1. Clique novamente em "Upload"
2. Selecione categoria "Contratos"
3. Escolha um arquivo DOCX
4. Clique em "Fazer Upload"

**Resultado Esperado:**
- Mesmo comportamento do PDF
- Arquivo aparece na lista
- Logs semelhantes no console

### 4. Fazer Upload Múltiplo

1. Clique em "Upload"
2. Selecione vários arquivos (PDF + DOCX + imagens)
3. Clique em "Fazer Upload"

**Resultado Esperado:**
- Todos os arquivos devem ser carregados
- O console mostrará o progresso de cada arquivo
- Modal fecha após conclusão

### 5. Testar Cenários de Erro

#### Arquivo muito grande (>10MB)
1. Tente fazer upload de um arquivo maior que 10MB
2. **Resultado Esperado:** Mensagem de erro clara sobre o tamanho

#### Formato não suportado
1. Tente fazer upload de um arquivo .exe ou .zip
2. **Resultado Esperado:** Mensagem sobre formato não suportado

#### Foto na categoria "Fotos"
1. Selecione categoria "Fotos"
2. Escolha uma imagem JPG ou PNG
3. **Resultado Esperado:**
   - Upload bem-sucedido
   - Console mostra "Compressing image..."
   - Arquivo aparece com miniatura

## Checklist de Validação

- [ ] PDF faz upload sem erros
- [ ] DOCX faz upload sem erros
- [ ] XLSX faz upload sem erros
- [ ] Imagens fazem upload com compressão
- [ ] Arquivos aparecem na lista após upload
- [ ] Modal fecha automaticamente após sucesso
- [ ] Logs detalhados aparecem no console
- [ ] Mensagens de erro são claras e específicas
- [ ] Arquivos podem ser baixados
- [ ] Arquivos podem ser deletados
- [ ] Upload múltiplo funciona corretamente

## Solução de Problemas

### Se o upload falhar:

1. **Verifique o console** - Os logs mostrarão onde o erro ocorreu:
   - `[FileUpload]` - Problema no upload do arquivo
   - `[AppContext]` - Problema no gerenciamento de estado
   - `[DocumentUploadModal]` - Problema na interface

2. **Erros comuns e soluções:**

   **"Could not find the table 'public.obra_arquivos'"**
   - A tabela não existe ou não foi criada corretamente
   - Verifique em: https://supabase.com/dashboard → Table Editor

   **"new row violates row-level security policy"**
   - Problema nas políticas de segurança
   - Verifique se está autenticado corretamente

   **"The resource already exists"**
   - Arquivo com mesmo nome já existe
   - O sistema deve adicionar timestamp para evitar isso

   **"Payload too large"**
   - Arquivo maior que o limite (10MB para docs, 5MB para imagens)
   - Comprima o arquivo antes de fazer upload

3. **Copie os logs do console** e envie para análise se o problema persistir

## Informações Técnicas

### Estrutura de Logs

Cada operação de upload gera logs no seguinte formato:

```
[Componente] Mensagem descritiva
```

Componentes:
- `[ObraDetail]` - Página de detalhes da obra
- `[AppContext]` - Gerenciador de estado global
- `[FileUpload]` - Lógica de upload de arquivos
- `[DocumentUploadModal]` - Modal de upload

### Fluxo do Upload

1. Usuário seleciona arquivos no modal
2. Modal chama `onUpload()` com os arquivos
3. `ObraDetail` chama `uploadFiles()` do contexto
4. Contexto chama `uploadObraFile()` para cada arquivo
5. Arquivo é validado
6. Se for imagem, é comprimido
7. Arquivo é enviado para o storage
8. Metadados são salvos no banco
9. Lista de obras é recarregada
10. Modal é fechado

### Categorias de Arquivos

| Categoria | Descrição | Tipos Aceitos |
|-----------|-----------|---------------|
| photos | Fotos da obra | JPG, PNG, WEBP, HEIC |
| documents | Documentos gerais | PDF, DOC, DOCX, TXT |
| contracts | Contratos | PDF, DOC, DOCX |
| invoices | Notas fiscais | PDF, XLS, XLSX, CSV |
| blueprints | Projetos/plantas | PDF, DWG (se configurado) |

## Próximos Passos Após Testes

1. Se todos os testes passarem ✅
   - Sistema está funcionando corretamente
   - Pode usar em produção

2. Se houver falhas ❌
   - Copie os logs do console
   - Anote os passos que causaram o erro
   - Reporte o problema com os logs

## Contato para Suporte

Se encontrar problemas, forneça:
1. Tipo de arquivo que tentou fazer upload
2. Tamanho do arquivo
3. Categoria selecionada
4. Logs completos do console
5. Mensagem de erro exibida na tela
