# Fungi — Backlog MVP Web

---

## ÉPICO-1: Setup do Projeto

**Status**: CONCLUÍDO

- [x] HIST-1: Next.js 15 + Supabase + Tailwind configurados
- [x] HIST-2: Schema do banco criado (profiles, mushrooms, clusters, cluster_members, nodes, connections)
- [x] RLS configurado no Supabase

---

## ÉPICO-2: Autenticação e Perfil

**Status**: CONCLUÍDO

- [x] HIST-3: Login email/senha + GitHub OAuth
- [x] Middleware de proteção de rotas
- [x] HIST-5: Página de perfil `/u/[username]` com globe, stats, clusters, nodes, copy link
- [x] HIST-8B: Bioma selecionado no signup (6 biomas)
- [ ] HIST-4: Cogumelo procedural 3D único por usuário (feito demo, falta real)
- [ ] HIST-8C: Migração "Release a Spore"

---

## ÉPICO-3: Clusters

**Status**: CONCLUÍDO

- [x] HIST-6: Criar cluster `/clusters/create`, listar `/explore`, detalhe `/c/[slug]`
- [x] HIST-7: Join/leave cluster (JoinButton com Realtime refresh)
- [x] HIST-15: 3 clusters fundadores no banco (llm-pt-br, privacy-first, homelab-collective)
- [x] HIST-16: Página `/explore` com founder clusters em destaque
- [ ] HIST-17: Feed de atividade em tempo real (Supabase Realtime)

---

## ÉPICO-4: Registro de Nós

**Status**: CONCLUÍDO

- [x] HIST-8: Registrar dispositivo `/nodes/add` (nome, CPU, RAM, modelo)
- [x] Status online/busy/offline
- [ ] Heartbeat automático (node agent ainda não existe)

---

## ÉPICO-5: Visualização Mycelium Globe

**Status**: PARCIAL

- [x] HIST-9: Globe base Three.js — esfera escura, atmosfera, stars, OrbitControls
- [x] HIST-12: Navegação (zoom, rotação, touch via OrbitControls)
- [x] HIST-10: Cogumelos na superfície (demo com DEMO_MUSHROOMS)
- [x] HIST-11: Filamentos conectando cogumelos (arcos animados)
- [ ] Globe com dados reais dos usuários (atualmente usa dados hardcoded)
- [ ] Cogumelos clicáveis → navega para perfil

---

## ÉPICO-6: Deploy e Lançamento

**Status**: PENDENTE

- [ ] HIST-13: Deploy no Vercel + domínio (fungi.network / fungi.app)
- [x] HIST-14: Landing page com Globe + hero + how it works + founder clusters

---

## ÉPICO-7: Navegação

**Status**: CONCLUÍDO

- [x] Bottom navigation bar (Explore / My network / +Add node / New cluster)
- [x] Header simplificado com avatar → perfil
- [x] Padding adequado em todas as páginas

---

## ÉPICO-8: Applications & Distributed Compute

**Status**: CONCLUÍDO

**Objetivo**: Qualquer usuário cria uma "application" com código Python customizado que roda nos nodes do cluster

### HIST-18: Schema de applications e jobs

**Status**: CONCLUÍDO — tabelas já criadas no Supabase

- [x] Tabela `applications`
- [x] Tabela `application_access`
- [x] Tabela `jobs` com índices
- [x] RLS configurado

### HIST-19: Criar application

**Status**: IMPLEMENTADO

- [x] Página `/applications/create` com form completo
- [x] Templates Python / PyTorch / LLM
- [x] Parser do INPUT schema (`# INPUT: campo=tipo`)
- [x] Preview do formulário gerado em tempo real
- [x] Página `/applications/[id]` com UI de consumo

### HIST-20: Submeter e acompanhar job

**Status**: IMPLEMENTADO

- [x] `<JobForm>` gerado automaticamente pelo input_schema (text, number, float, file, select)
- [x] Job criado com status `pending` via Supabase
- [x] `<JobList>` com Supabase Realtime — atualiza ao vivo quando node processa
- [x] Output exibido quando `done`, erro quando `failed`

### HIST-21: Node agent

**Status**: IMPLEMENTADO

**Arquivo**: `~/web/fungi-agent.py`

**Setup (2 comandos)**:

```bash
pip install supabase httpx
python fungi-agent.py --node-id <ID> --cluster-id <ID>
```

- [x] Capability detection (Ollama, PyTorch, GPU)
- [x] Sandbox subprocess com timeout
- [x] Plugin LLM via Ollama (localhost:11434)
- [x] Atomic claim (evita dois nodes pegarem o mesmo job)
- [x] Heartbeat: `last_seen` + `status` a cada 30s
- [x] Signal handling (SIGINT/SIGTERM → offline gracioso)

---

## Sprint atual — Sprint 5

**Meta**: Deploy público + Globe real + Primeiros usuários reais

### Próximas tarefas em ordem

1. [ ] HIST-13: Deploy Vercel + domínio (fungi.network ou fungi.app)
2. [ ] Habilitar Realtime na tabela `jobs` no Supabase Dashboard (Database > Replication)
3. [ ] Globe com dados reais (substituir DEMO_MUSHROOMS por query ao Supabase)
4. [ ] HIST-17: Feed de atividade em tempo real
5. [ ] HIST-8C: Migração "Release a Spore"
6. [ ] Onboarding guiado "primeiro job em 60s"

---

## Sprint 6 — Produto ao ar, primeiro usuário em 60 segundos

**Meta**: Deploy público + onboarding que leva do zero ao primeiro job em < 60s

**Critério de sucesso**: 3 pessoas externas completam o fluxo sem ajuda

### HIST-22 — Deploy Vercel + domínio (ICE: 96 — BLOQUEANTE)

**Status**: TODO

**Critérios de aceite**:

- [ ] App abre em URL pública sem erro 500
- [ ] Auth (email + GitHub OAuth) funciona em produção
- [ ] Realtime do JobList atualiza em produção
- [ ] Variáveis de ambiente corretas no Vercel

**Tarefas**:

- [ ] `vercel --prod` no diretório `web/`
- [ ] Adicionar `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY` no Vercel
- [ ] Supabase → Auth → URL Configuration: adicionar URL do Vercel em Redirect URLs
- [ ] Habilitar Realtime na tabela `jobs` (Supabase → Database → Replication)
- [ ] Registrar `fungi.app` ou `fungi.network` e apontar CNAME para Vercel

---

### HIST-23 — Onboarding "primeiro job em 60s" (ICE: 72)

**Status**: TODO

**Critérios de aceite**:

- [ ] Usuário recém-cadastrado vê checklist de 3 passos após primeiro login
- [ ] Passo 1: Adicionar nó | Passo 2: Entrar em cluster | Passo 3: Rodar job
- [ ] Checklist some quando os 3 passos estão concluídos
- [ ] Application pública "Hello Fungi" existe e funciona

**Tarefas**:

- [ ] Criar `<OnboardingChecklist>` (fixed bottom-right, dark-glass)
- [ ] Ler `profiles.onboarding_done` (bool) do Supabase
- [ ] Detectar conclusão de cada passo via query ao DB
- [ ] Inserir application pública `hello-fungi` no Supabase
- [ ] Marcar `onboarding_done = true` ao completar passo 3

---

### HIST-24 — File upload/download end-to-end em produção (ICE: 56)

**Status**: TODO

**Critérios de aceite**:

- [ ] Upload de arquivo funciona em produção
- [ ] Arquivo aparece no bucket `job-inputs` no Storage
- [ ] Agent baixa corretamente e faz upload do output
- [ ] Botão de download gera URL válida em `job-outputs`

**Tarefas**:

- [ ] Criar buckets `job-inputs` e `job-outputs` no Supabase Storage
- [ ] Configurar RLS do Storage
- [ ] Testar com arquivo `.txt` (1KB) e `.png` (~500KB)
- [ ] Criar application `file-echo` para teste

---

### HIST-25 — Globe com dados reais (ICE: 56)

**Status**: PARCIAL (posicionamento por bioma implementado, falta cogumelos clicáveis)

**Tarefas**:

- [ ] Cogumelos clicáveis → navega para `/u/[username]`
- [ ] Cursor pointer no hover
- [ ] Validar que query retorna dados reais em produção

---

### HIST-26 — "Release a Spore" copy update (ICE: 48)

**Status**: TODO

**Tarefas**:

- [ ] BottomNav: "Add Node" → "Release a Spore"
- [ ] `/nodes/add` headline: "Release a Spore into the network"
- [ ] Atualizar copy em todas as páginas relevantes

---

### HIST-27 — Feed de atividade em tempo real (ICE: 35)

**Status**: TODO — adiar se deploy demorar

**Tarefas**:

- [ ] View `activity_feed` no Supabase
- [ ] Componente `<ActivityFeed>` com Realtime
- [ ] Adicionar em `/explore`

---

### Ordem de execução — Sprint 6

```text
Dia 1–2: HIST-22 (deploy)          ← bloqueante
Dia 3:   HIST-24 (file upload e2e)
Dia 4:   HIST-23 (onboarding)
Dia 5:   HIST-25 (globe real)
Dia 6:   HIST-26 (Release a Spore)
Dia 7:   HIST-27 (feed) — se sobrar tempo
```

### Definição de Pronto — Sprint 6

- [ ] App abre em URL pública sem erro
- [ ] Auth funciona em produção
- [ ] Supabase Realtime validado em produção
- [ ] Upload/download de arquivo funciona em produção
- [ ] Onboarding checklist visível após cadastro
- [ ] Application "Hello Fungi" existe e roda
- [ ] Globe mostra dados reais
- [ ] Funil completo testado por 1 pessoa externa sem ajuda
- [ ] Nenhuma chave de API exposta no bundle do frontend
