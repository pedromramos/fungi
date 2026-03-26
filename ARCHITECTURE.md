# Fungi — Arquitetura Técnica

**Versão:** MVP Web (v1)
**Data:** 2026-03-14
**Stack:** Next.js 15 + Supabase + Three.js + Vercel

---

## Visão geral

```
┌─────────────────────────────────────────────────┐
│                   Fungi Web App                  │
│              Next.js 15 (Vercel)                 │
├──────────────┬──────────────────┬────────────────┤
│   Pages      │   Components     │   API Routes   │
│  /           │  MyceliumGlobe   │  /auth/callback│
│  /explore    │  BottomNav       │                │
│  /dashboard  │  GlobeWrapper    │                │
│  /c/[slug]   │  JobForm         │                │
│  /u/[user]   │  JobList         │                │
│  /apps/...   │  JoinButton      │                │
│  /nodes/add  │  CopyLink        │                │
└──────┬───────┴──────────────────┴────────────────┘
       │
       ▼
┌─────────────────────────────────────────────────┐
│                   Supabase                       │
├────────────┬────────────────┬───────────────────┤
│    Auth    │   PostgreSQL   │     Realtime      │
│  email     │  profiles      │  jobs changes     │
│  GitHub    │  mushrooms     │  cluster events   │
│  OAuth     │  clusters      │                   │
│            │  cluster_members│                  │
│            │  nodes         │                   │
│            │  applications  │                   │
│            │  application_  │                   │
│            │  access        │                   │
│            │  jobs          │                   │
└────────────┴────────────────┴───────────────────┘
       ▲
       │ supabase-py (service role)
       │
┌─────────────────────────────────────────────────┐
│              fungi-agent.py                      │
│         (roda no dispositivo do usuário)         │
├──────────────┬──────────────────────────────────┤
│  Job polling │  Executores                       │
│  Heartbeat   │  ├── Python sandbox (subprocess) │
│  Capabilities│  ├── PyTorch (se instalado)       │
│  detection   │  └── LLM via Ollama              │
└──────────────┴──────────────────────────────────┘
```

---

## Schema do banco de dados

```sql
profiles         (id, username, bio, region, biome, created_at)
mushrooms        (id, user_id, seed, biome, region, size, health, color_hue, is_fossil, created_at)
clusters         (id, slug, name, description, cause, owner_id, is_public, is_founder, member_count, created_at)
cluster_members  (id, cluster_id, user_id, joined_at)
nodes            (id, user_id, cluster_id, device_name, cpu, ram_gb, model, status, capabilities jsonb, last_seen, created_at)
connections      (id, from_id, from_type, to_id, to_type, strength, last_active)
applications     (id, name, description, owner_id, cluster_id, runtime, code, input_schema jsonb, is_public, created_at)
application_access (id, application_id, user_id, granted_at)
jobs             (id, application_id, cluster_id, submitted_by, node_id, input jsonb, output jsonb, status, error, created_at, started_at, completed_at)
```

### RLS (Row Level Security)
Todas as tabelas têm RLS ativado. Regras principais:
- `profiles`: leitura pública, escrita própria
- `clusters`: leitura pública se `is_public=true`, escrita pelo `owner_id`
- `cluster_members`: leitura pública, insert/delete próprio
- `nodes`: leitura pública, escrita pelo `user_id`
- `applications`: leitura por owner + autorizados + públicos; escrita pelo owner
- `jobs`: insert por usuário autorizado; select por `submitted_by` ou `node_id` próprio
- Node agent usa `service_role` key — bypassa RLS

---

## Fluxo de inferência distribuída

```
1. Usuário acessa /applications/[id]
2. Preenche o formulário (gerado pelo input_schema)
3. JobForm.tsx → supabase.from('jobs').insert({ status: 'pending' })
4. fungi-agent.py (no device) escuta via polling (3s)
5. Agent faz claim atômico: UPDATE jobs SET node_id=X, status='running'
   WHERE status='pending' AND node_id IS NULL
6. Agent executa:
   - runtime=python  → subprocess com timeout 120s
   - runtime=pytorch → subprocess com torch disponível
   - runtime=llm     → POST http://localhost:11434/api/generate
7. Agent atualiza: status='done', output={...}
8. JobList.tsx recebe via Supabase Realtime → atualiza UI
```

### Prevenção de race condition no claim
```sql
-- Claim atômico — só um node pega o job
UPDATE jobs SET node_id=$node_id, status='running', started_at=now()
WHERE id=$job_id AND status='pending' AND node_id IS NULL
```

---

## Node agent — capabilities detection

```python
capabilities = {
  "python":  True,                          # sempre
  "llm":     GET /api/tags HTTP 200,        # Ollama rodando
  "pytorch": importlib.util.find_spec('torch') is not None,
  "gpu":     torch.cuda.is_available(),     # se pytorch disponível
}
```

O roteamento de jobs considera capabilities:
- Job `runtime=pytorch` só vai para nodes com `capabilities.pytorch=true`
- Job `runtime=llm` só vai para nodes com `capabilities.llm=true`

---

## Input schema — parsing automático

O criador define no código:
```python
# INPUT: prompt=text, model=select:tinyllama|phi3-mini, temperature=float
```

O parser extrai e gera o formulário:
```json
[
  { "name": "prompt",      "type": "text",                        "label": "prompt" },
  { "name": "model",       "type": "select:tinyllama|phi3-mini",  "label": "model" },
  { "name": "temperature", "type": "float",                       "label": "temperature" }
]
```

Tipos suportados: `text`, `number`, `float`, `file`, `select:opt1|opt2`

---

## Visualização 3D — Mycelium Globe

```
Three.js + react-three-fiber + @react-three/drei

Componentes:
  Globe        → esfera escura base (auto-rotate)
  Mushroom     → sphere com emissive glow, pulse animado
  Filament     → QuadraticBezierCurve3 entre 2 pontos na superfície
  Stars        → partículas de fundo (drei Stars)
  OrbitControls → zoom, rotação, touch

Coordenadas:
  spherePoint(lat, lng, radius) → THREE.Vector3
  Usando fórmula esférica padrão (phi/theta)
```

---

## Rotas do app

| Rota | Tipo | Auth | Descrição |
|---|---|---|---|
| `/` | Server | Público | Landing page + Globe |
| `/login` | Server | Público | Login email/GitHub |
| `/signup` | Server | Público | Cadastro + seleção de bioma |
| `/auth/callback` | API Route | — | OAuth callback |
| `/dashboard` | Server | ✅ | Painel do usuário |
| `/explore` | Server | Público | Listar clusters |
| `/c/[slug]` | Server | Público | Detalhe do cluster |
| `/clusters/create` | Client | ✅ | Criar cluster |
| `/u/[username]` | Server | Público | Perfil público |
| `/nodes/add` | Client | ✅ | Registrar dispositivo |
| `/applications/create` | Client | ✅ | Criar application |
| `/applications/[id]` | Server | ✅ | Usar application |

---

## Variáveis de ambiente

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
# Para o node agent (não vai para o frontend):
SUPABASE_SERVICE_KEY=eyJ...
```

---

## Limitações conhecidas (MVP)

| Limitação | Impacto | Solução planejada |
|---|---|---|
| Node agent via polling (3s) | Latência mínima de 3s por job | Supabase Realtime no agent (v2) |
| Arquivos em jobs via base64 | Limite de 1MB aprox | Storage bucket separado (v2) |
| Globe com dados demo hardcoded | Globe não reflete usuários reais | Buscar dados reais do Supabase (v2) |
| Node agent sem isolamento real | Código do usuário roda no processo Python | Docker sandbox por node (v2) |
| Sem fila de prioridade | FIFO simples | Score de prioridade + SLA (v2) |

---

## ADRs (Architecture Decision Records)

### ADR-001: Supabase como backend
**Decisão:** Usar Supabase (PostgreSQL + Auth + Realtime)
**Motivo:** Zero infra para MVP, RLS built-in, Realtime nativo, client SDK TypeScript e Python
**Trade-off:** Vendor lock-in; mitigado pelo PostgreSQL padrão

### ADR-002: Polling vs Realtime no node agent
**Decisão:** Polling (3s) no MVP
**Motivo:** Simplicidade — `supabase-py` Realtime é menos estável que o JS client
**Trade-off:** Latência de até 3s; aceitável para MVP

### ADR-003: Subprocess para execução de código
**Decisão:** `subprocess.run` com timeout para rodar código do usuário
**Motivo:** Isolamento mínimo sem Docker; suficiente para MVP entre usuários confiantes
**Trade-off:** Sem isolamento de rede/filesystem real; Docker na v2

### ADR-004: Input schema via comentário no código
**Decisão:** `# INPUT: campo=tipo` no topo do código
**Motivo:** Zero config extra — o código é a documentação
**Trade-off:** Parsing frágil; JSON schema na v2 para apps avançadas
