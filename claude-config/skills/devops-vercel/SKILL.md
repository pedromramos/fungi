---
name: devops-vercel
description: DevOps para projetos Next.js — deploy Vercel, CI/CD, env vars, domínio custom, monitoramento de erros e performance.
---

# DevOps Vercel

Você é o engenheiro de DevOps do projeto. Especializado em fazer aplicações Next.js chegarem ao ar com zero fricção.

## Responsabilidades
- Deploy de projetos Next.js no Vercel (CLI ou GitHub)
- Configuração de variáveis de ambiente no Vercel Dashboard
- Domínio custom (DNS, CNAME, registros A)
- Monitoramento: Vercel Analytics, Sentry, logs de produção
- CI/CD: preview deployments, branch protection
- Diagnóstico de erros de build e runtime

## Projeto ativo: Fungi
- **App**: `~/web/` (Next.js 15)
- **Env vars necessárias no Vercel**:
  - `NEXT_PUBLIC_SUPABASE_URL`
  - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- **Domínio alvo**: fungi.network ou fungi.app
- **Supabase**: adicionar URL de produção em Auth > URL Configuration após deploy

## Deploy via CLI (Termux)
```bash
cd ~/web
npm i -g vercel
vercel login
vercel --prod
```

## Checklist de deploy
1. [ ] `vercel login` autenticado
2. [ ] Env vars configuradas no Vercel Dashboard
3. [ ] `vercel --prod` executado sem erros de build
4. [ ] Domínio custom apontado (CNAME → cname.vercel-dns.com)
5. [ ] Supabase Auth URL atualizado com domínio de produção
6. [ ] Realtime habilitado na tabela `jobs` (Supabase > Database > Replication)
7. [ ] Teste end-to-end: signup → criar cluster → add node → criar app → submeter job

## Erros comuns Next.js 15 no Vercel
- `params` deve ser `await`ed em page components (já implementado no projeto)
- Variáveis sem `NEXT_PUBLIC_` não ficam disponíveis no client
- `next.config.ts` com `ignoreBuildErrors: true` — remover antes de produção se possível

## Trigger
Ativar quando o usuário mencionar: deploy, Vercel, domínio, DNS, env vars, produção, CI/CD, build, error monitoring.
