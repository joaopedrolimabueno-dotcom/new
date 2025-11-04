# Deploy no Netlify - Obra Gestor

## Passo 1: Preparar o Repositório Git

1. Inicialize o repositório Git (se ainda não fez):
```bash
git init
git add .
git commit -m "Initial commit - Obra Gestor"
```

2. Crie um repositório no GitHub/GitLab/Bitbucket e faça push:
```bash
git remote add origin https://github.com/seu-usuario/obra-gestor.git
git branch -M main
git push -u origin main
```

## Passo 2: Deploy no Netlify

### Opção A: Deploy via Netlify Dashboard (Recomendado)

1. Acesse [netlify.com](https://www.netlify.com) e faça login

2. Clique em **"Add new site"** → **"Import an existing project"**

3. Conecte seu repositório Git (GitHub/GitLab/Bitbucket)

4. Configure o build:
   - **Build command:** `npm run build`
   - **Publish directory:** `dist`
   - **Node version:** 18

5. Configure as variáveis de ambiente em **Site settings → Environment variables**:
   ```
   VITE_SUPABASE_URL=https://ckfknlxkbetfkkdlxljz.supabase.co
   VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
   VITE_EMAILJS_SERVICE_ID=service_0m5k4dj
   VITE_EMAILJS_TEMPLATE_ID=template_x5tbpda
   VITE_EMAILJS_PUBLIC_KEY=mJKbuHs9zt_-VRLmX
   VITE_OPENAI_API_KEY=your_openai_api_key_here
   VITE_N8N_WEBHOOK_KEY=123456789
   ```

6. Clique em **"Deploy site"**

### Opção B: Deploy via Netlify CLI

1. Instale o Netlify CLI:
```bash
npm install -g netlify-cli
```

2. Faça login:
```bash
netlify login
```

3. Inicie o projeto:
```bash
netlify init
```

4. Configure as variáveis de ambiente:
```bash
netlify env:set VITE_SUPABASE_URL "https://ckfknlxkbetfkkdlxljz.supabase.co"
netlify env:set VITE_SUPABASE_ANON_KEY "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
netlify env:set VITE_EMAILJS_SERVICE_ID "service_0m5k4dj"
netlify env:set VITE_EMAILJS_TEMPLATE_ID "template_x5tbpda"
netlify env:set VITE_EMAILJS_PUBLIC_KEY "mJKbuHs9zt_-VRLmX"
```

5. Faça deploy:
```bash
netlify deploy --prod
```

## Passo 3: Configurar Supabase

Após o deploy, atualize as URLs permitidas no Supabase:

1. Acesse o [Supabase Dashboard](https://supabase.com/dashboard)
2. Vá em **Authentication → URL Configuration**
3. Adicione a URL do Netlify nas **Site URLs**:
   ```
   https://seu-site.netlify.app
   ```
4. Adicione também em **Redirect URLs**:
   ```
   https://seu-site.netlify.app/**
   ```

## Passo 4: Testar o Deploy

1. Acesse a URL do seu site: `https://seu-site.netlify.app`
2. Teste o cadastro de usuário
3. Teste o login
4. Verifique se todas as funcionalidades estão funcionando

## Passo 5: Configurar Domínio Customizado (Opcional)

1. No Netlify Dashboard, vá em **Site settings → Domain management**
2. Clique em **"Add custom domain"**
3. Siga as instruções para configurar seu domínio

## Atualizações Automáticas

O Netlify fará deploy automático toda vez que você fizer push para a branch principal:

```bash
git add .
git commit -m "Sua mensagem de commit"
git push origin main
```

## Notas Importantes

- O arquivo `netlify.toml` já está configurado
- O `.env` está no `.gitignore` (não será commitado)
- As variáveis de ambiente devem ser configuradas no Netlify Dashboard
- O build gera a pasta `dist` automaticamente
- Redirects estão configurados para SPA (Single Page Application)

## Troubleshooting

### Build falha no Netlify
- Verifique se todas as variáveis de ambiente estão configuradas
- Verifique a versão do Node (deve ser 18+)
- Verifique os logs de build no Netlify Dashboard

### Erro de autenticação após deploy
- Confirme que a URL do Netlify foi adicionada no Supabase
- Verifique se as variáveis `VITE_SUPABASE_*` estão corretas

### Página em branco
- Verifique o console do navegador
- Confirme que o `dist` foi gerado corretamente
- Verifique se os redirects estão funcionando

## Suporte

Para mais informações sobre deploy no Netlify:
- [Documentação Netlify](https://docs.netlify.com)
- [Supabase + Netlify Guide](https://supabase.com/docs/guides/hosting/netlify)
