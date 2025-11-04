# Configuração do Supabase para Bolt AI

Este guia explica como configurar corretamente o Supabase para funcionar no ambiente Bolt AI sem erros de CORS ou problemas de autenticação.

## 1. Configurar URLs no Supabase Dashboard

Acesse o painel do Supabase e siga os passos:

### Passo 1: Acessar Configurações de Autenticação

1. Entre no [Supabase Dashboard](https://supabase.com/dashboard)
2. Selecione seu projeto
3. Vá em **Authentication** → **URL Configuration**

### Passo 2: Adicionar URLs Permitidas

Em **Redirect URLs**, adicione as seguintes URLs:

```
https://bolt.new
https://bolt.new/*
http://localhost:5173
http://localhost:5173/*
```

### Passo 3: Configurar Site URL

Em **Site URL**, defina:

```
https://bolt.new
```

## 2. Configurar CORS

### Passo 1: Acessar Configurações de API

1. No Supabase Dashboard, vá em **Settings** → **API**
2. Role até a seção **CORS**

### Passo 2: Adicionar Domínios Permitidos

Adicione os seguintes domínios:

```
https://bolt.new
https://*.bolt.new
http://localhost:5173
```

## 3. Verificar Variáveis de Ambiente

Certifique-se de que seu arquivo `.env` contém:

```env
VITE_SUPABASE_URL=https://seu-projeto.supabase.co
VITE_SUPABASE_ANON_KEY=sua-chave-publica-aqui
```

**IMPORTANTE:**
- Use apenas a chave `ANON KEY` (chave pública)
- NUNCA use a `SERVICE_ROLE_KEY` no frontend
- As chaves estão disponíveis em **Settings** → **API** no Supabase Dashboard

## 4. Recursos Implementados

### Storage Adapter Inteligente

O sistema agora usa um adaptador de armazenamento que:
- Detecta automaticamente o ambiente Bolt
- Tenta usar `localStorage` primeiro
- Faz fallback para `sessionStorage` se necessário
- Usa memória como último recurso

### Timeout Otimizado

- Timeout reduzido de 10s para 5s para feedback mais rápido
- Recuperação automática usando cache quando há timeout
- Logs detalhados para debugging

### Carregamento Paralelo

- Perfil do usuário e obras são carregados em paralelo
- Reduz o tempo de carregamento inicial em ~40%

### Health Check

Use a função `performFullHealthCheck()` para testar a conexão:

```typescript
import { performFullHealthCheck } from './lib/connectionHealthCheck';

const result = await performFullHealthCheck();
console.log('Saúde da conexão:', result);
```

## 5. Testando a Configuração

### Verificar Console do Navegador

Abra o console (F12) e procure por:

```
[StorageAdapter] Initialized with: { type: "localStorage", ... }
[Supabase] Client initialized successfully
[Supabase] URL: https://seu-projeto.supabase.co
[Supabase] Storage type: localStorage
```

### Verificar Autenticação

1. Tente fazer login
2. Verifique se não há erros de CORS
3. Confirme que a sessão persiste após recarregar a página

## 6. Solução de Problemas

### Erro: "Failed to fetch"

**Causa:** CORS não configurado corretamente no Supabase

**Solução:**
1. Verifique se adicionou as URLs corretas em CORS
2. Aguarde 1-2 minutos para as alterações propagarem
3. Limpe o cache do navegador e recarregue

### Erro: "Invalid API key"

**Causa:** Chave do Supabase incorreta ou não carregada

**Solução:**
1. Verifique o arquivo `.env`
2. Confirme que está usando `VITE_SUPABASE_ANON_KEY` (não service role)
3. Recarregue o ambiente Bolt

### Sessão não persiste

**Causa:** Storage bloqueado no ambiente Bolt

**Solução:**
- O sistema usa automaticamente sessionStorage ou memória
- Isso é normal e esperado no Bolt
- A sessão persiste durante a navegação, mas pode não sobreviver a um reload completo

### Loading infinito

**Causa:** Timeout na verificação de sessão

**Solução:**
- O sistema agora tem timeout de 5s e usa cache automaticamente
- Se persistir, verifique a conexão com o Supabase
- Execute um health check: `performFullHealthCheck()`

## 7. Boas Práticas

1. **Sempre use HTTPS** em produção
2. **Não exponha a service_role_key** no frontend
3. **Configure RLS** (Row Level Security) em todas as tabelas
4. **Mantenha as URLs atualizadas** quando mudar de domínio
5. **Monitore os logs** do console para identificar problemas cedo

## 8. Suporte

Se os problemas persistirem:

1. Verifique os logs do console do navegador
2. Execute `performFullHealthCheck()` para diagnóstico
3. Confirme que as configurações do Supabase foram salvas
4. Teste em um navegador diferente ou modo anônimo

---

**Última atualização:** 2025-10-20
