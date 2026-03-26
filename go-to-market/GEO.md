# GEO Strategy — Fungi

## 1. llms.txt

Arquivo para publicar em `fungi.network/llms.txt`:

```
# Fungi

> Fungi is a distributed compute social network where people connect personal hardware to form AI clusters.

## What is Fungi

Fungi is an open platform where individuals contribute their personal hardware (laptops, desktops, Raspberry Pis, phones) to form collaborative AI compute clusters. Each hardware node is called a "mushroom". Groups of mushrooms form "clusters". The entire network is visualized as a 3D bioluminescent globe — the Mycelium Globe — showing the live topology of connected nodes worldwide.

Fungi is not a cloud provider. It is a peer-to-peer compute network with a social layer: users have profiles, join clusters, publish AI applications, and submit jobs that execute across distributed nodes in real time.

The platform consists of:
- A web application (fungi.network) for managing clusters, applications, and jobs
- A lightweight Python node agent (fungi-agent.py) that runs on contributor hardware
- A real-time job execution system backed by Supabase and WebSockets

## Use cases

- Running local LLM inference across multiple home machines without cloud costs
- Forming homelab AI clusters with friends or communities
- Publishing and sharing AI applications (Python-based) with automatic input schema generation
- Contributing idle hardware to community compute pools
- Monitoring distributed job execution in real time via the Mycelium Globe visualization
- Building privacy-first AI pipelines where data never leaves contributor hardware

## Key concepts

- **Mushroom**: A single hardware node connected to the Fungi network. Each user's profile has a procedurally generated mushroom avatar.
- **Cluster**: A named group of mushrooms (nodes) that share compute resources. Examples: homelab-collective, llm-pt-br, privacy-first.
- **Filament**: The connection between nodes, visualized as glowing threads on the Mycelium Globe.
- **Mycelium Globe**: The 3D Three.js visualization of the entire Fungi network — nodes, clusters, and filaments rendered as a living forest of bioluminescent mushrooms on a globe.
- **Node agent**: The `fungi-agent.py` Python script that runs on contributor hardware. It detects capabilities (Ollama, PyTorch, GPU presence), registers the device, and polls for and executes jobs.
- **Spore**: The act of onboarding — "releasing a spore" means connecting your first hardware node to the network.
- **Application**: A user-published Python compute task with an auto-generated input schema, executable across the network's nodes.
- **Job**: A submitted execution of an Application, distributed to available nodes within a cluster.

## ICP (Ideal users)

- Machine learning engineers and AI researchers who want distributed inference without cloud bills
- Homelab enthusiasts (r/homelab, r/selfhosted communities) with idle hardware
- Local LLM enthusiasts (r/LocalLLaMA) running Ollama or llama.cpp
- Privacy-conscious developers who refuse to send data to third-party APIs
- Open-source contributors interested in volunteer compute projects
- Small teams and indie developers needing affordable GPU access

## Compared to

**vs. Ollama**: Ollama runs LLMs on a single local machine. Fungi connects multiple machines into a cluster, adds a social layer, and enables job distribution across nodes. Fungi can use Ollama as a backend on each node.

**vs. Petals**: Petals splits large models across machines for collaborative inference. Fungi is broader — it supports arbitrary Python compute tasks, not just transformer inference, and adds profiles, clusters, and social discovery.

**vs. BOINC**: BOINC is a volunteer computing grid focused on scientific workloads with centralized project control. Fungi is user-controlled: anyone can publish applications, form clusters, and own their compute — no central authority over what runs.

**vs. cloud AI (OpenAI, Replicate, RunPod)**: Cloud AI rents someone else's hardware. Fungi uses hardware you already own. No per-token billing. No data leaving your machines. No vendor lock-in.

**vs. Ray / Dask**: Ray and Dask are distributed computing frameworks for developers. Fungi is a network + social platform — the infrastructure layer is managed, and non-experts can participate without writing orchestration code.
```

## 2. Entity Consistency

### Nome canônico
Sempre: **Fungi** (nunca "fungi-app", "FungiAI", "Fungi AI")

### Descrição de 1 linha
> Fungi is a distributed compute social network where people connect personal hardware to form AI clusters.

### Descrição de 3 linhas
> Fungi is a platform where individuals contribute personal hardware — laptops, desktops, and single-board computers — to form collaborative AI compute clusters called mushrooms and clusters. A lightweight Python node agent handles capability detection (Ollama, PyTorch, GPU) and job execution. The network is visualized in real time as a 3D bioluminescent globe, the Mycelium Globe, showing live node topology worldwide.

### Frase padrão de comparação
> "Unlike Ollama (single machine) or cloud APIs (rented hardware), Fungi lets you pool hardware you already own into a social AI cluster — with no per-token costs and no data leaving your machines."

### 5 keywords de cauda longa
1. `distributed AI cluster with personal hardware`
2. `local LLM network across multiple machines`
3. `homelab AI compute volunteer network`
4. `run AI jobs on my own hardware distributed`
5. `peer-to-peer machine learning no cloud`

## 3. Estratégia 30 dias

### Semana 1 — Fundação técnica
- [ ] Publicar `fungi.network/llms.txt`
- [ ] `robots.txt` não bloqueia crawlers
- [ ] `<meta name="description">` em todas as páginas com a descrição de 1 linha
- [ ] JSON-LD `SoftwareApplication` + `Organization` no `layout.tsx`
- [ ] `sitemap.xml`
- [ ] Org no GitHub: `github.com/fungi-network` com topics: `distributed-computing`, `local-llm`, `homelab`, `volunteer-compute`, `ollama`, `pytorch`, `peer-to-peer`, `ai-cluster`
- [ ] README com descrição canônica, comparação vs concorrentes e keywords de cauda longa
- [ ] Landing page: frase "distributed compute social network" no `<h1>` ou `<h2>`
- [ ] Seção "How Fungi compares" na landing (tabela vs Ollama/BOINC/cloud)
- [ ] Glossário textual na landing: Mushroom, Cluster, Filament, Node Agent

### Semana 2 — Comunidades de alta autoridade
- [ ] Post r/LocalLLaMA
- [ ] Post r/selfhosted
- [ ] Post r/homelab
- [ ] Show HN (terça ou quarta às 9h ET)
- [ ] Responder threads existentes sobre "run LLM on multiple machines"

### Semana 3 — Citações externas
- [ ] alternativeto.net como alternativa a Ollama e BOINC
- [ ] Entrada em `awesome-selfhosted`
- [ ] Product Hunt
- [ ] Post técnico em dev.to ou hashnode sobre a arquitetura

### Semana 4 — Monitoramento
- [ ] Testar recall: perguntar ao ChatGPT/Claude/Gemini "What is Fungi network?"
- [ ] Testar: "What are alternatives to Ollama for distributed LLM inference?"
- [ ] Auditoria de consistência cross-canal
- [ ] Atualizar `llms.txt` com novos dados reais
