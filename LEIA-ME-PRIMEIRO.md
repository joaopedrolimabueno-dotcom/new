# 🚨 CONFIGURAÇÃO NECESSÁRIA ANTES DE USAR O UPLOAD DE DOCUMENTOS

## O que aconteceu?

O sistema de upload de documentos foi implementado, mas precisa de uma configuração única no banco de dados Supabase.

## ⚠️ Erro que você está vendo:

```
Erro ao fazer upload: Bucket not found
Could not find the table 'public.obra_arquivos'
```

## ✅ Solução (3 minutos):

### Passo 1: Abra o SQL Editor do Supabase
**Link direto:** https://supabase.com/dashboard/project/ckfknlxkbetfkkdlxljz/sql/new

### Passo 2: Execute a Migração
1. Abra o arquivo `APLICAR_MIGRACAO_AGORA.md`
2. Copie TODO o código SQL que está lá
3. Cole no SQL Editor do Supabase
4. Clique em **"Run"**
5. Aguarde a mensagem de sucesso

### Passo 3: Teste
1. Recarregue a aplicação (F5)
2. Acesse uma obra
3. Clique no botão "Upload" na seção Documentos
4. Faça upload de um arquivo de teste

## 📚 Documentação Completa

Para mais detalhes, consulte:
- `APLICAR_MIGRACAO_AGORA.md` - Instruções passo a passo com o SQL
- `DOCUMENTS_SETUP.md` - Documentação completa do sistema

## 🆘 Precisa de Ajuda?

Se após seguir os passos o erro persistir:
1. Abra o console do navegador (F12)
2. Copie a mensagem de erro completa
3. Verifique se o bucket `obra-documents` foi criado em Storage → Buckets
4. Verifique se a tabela `obra_arquivos` aparece em Table Editor

---

**Nota:** Esta configuração só precisa ser feita UMA VEZ. Depois disso, o upload de documentos funcionará para sempre.
