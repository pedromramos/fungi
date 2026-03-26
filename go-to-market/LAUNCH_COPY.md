# Fungi — Launch Copy Playbook

## Reddit r/LocalLLaMA

**Title:** I built a distributed AI network where your GPU becomes a glowing mushroom on a 3D globe — open to early nodes

**Body:**

For the past few months I've been building something I haven't seen done before: a social network where your hardware *is* the product.

**The problem I kept hitting:**

I run Ollama locally. It's great. But it's just me — one GPU, one machine, isolated. Meanwhile, the interesting stuff (bigger models, multi-step pipelines) needs more compute than any single homelab box can comfortably handle. And every cloud alternative costs money, phones home your data, and cuts you off from the people actually doing the interesting local AI work.

The existing solutions felt wrong:
- BOINC: volunteer compute without AI or community, UI from 2002
- Together/Replicate: cloud with extra steps, still someone else's hardware
- Petals: closer, but no social layer, no identity, no way to find your people

**What I built:**

Fungi is a distributed compute network with a social layer on top. You connect your device, it joins the network as a node, and you see yourself — literally — as a bioluminescent mushroom on a 3D globe. Nodes in the same cluster are connected by mycelium filaments that pulse when inference is running.

The visual is called the Mycelium Globe. It's built with Three.js + react-three-fiber.

**The node agent is deliberately simple:**

```bash
pip install supabase httpx
python fungi-agent.py --node-id <id> --cluster-id <id>
```

That's it. The agent auto-detects your capabilities on startup: Ollama running? Flagged as `llm: true`. PyTorch installed? Checked. CUDA available? `gpu: true`. No config files, no YAML.

**Clusters (the social part):**

- 🇧🇷 **LLM em Português** — nodes running PT-BR optimized models (Sabiá, Maritaca, Gemma PT)
- 🔒 **Privacy-First AI** — inference that never leaves the cluster. "No cloud. Ever."
- 🏠 **Homelab Collective** — general purpose. If you already have hardware running, start here.

**Stack:** Next.js 15 + Three.js + react-three-fiber + Supabase + Python agent (~500 lines)

**Honest status:** node registration, clusters, job submission, and real-time updates are functional. Globe connects to live data this sprint. Distributed inference across multiple nodes (chunked jobs) is v2 — I wanted to ship something real before over-engineering the routing layer.

**Looking for:** early nodes. People with hardware they're not fully using. Feedback on whether the cluster concept makes sense.

---

## Reddit r/selfhosted

**Title:** I made a self-hosted compute network with a social layer — your server becomes a node, your cluster is your community

**Body:**

This started as a personal frustration: I've got a box at home running Ollama, decent RAM, sitting mostly idle outside of my own experiments. I wanted to pool it with people I trust — not sell it to a marketplace, not expose it to random jobs, but actually collaborate with a specific group of people around a shared purpose.

I built Fungi for this.

**What it is:** A distributed compute network where nodes are personal hardware and clusters are organized by cause or community.

**The node agent:** Single Python file. You can read every line. Env vars: `SUPABASE_URL`, `SUPABASE_SERVICE_KEY` (server-side only), `OLLAMA_URL` (defaults to `localhost:11434`).

```bash
pip install supabase httpx
python fungi-agent.py --node-id <your-node-id> --cluster-id <your-cluster-id>
```

**Privacy model:**
- Location: country/region level only, never GPS
- Opt-in: you choose whether to report region
- Service key stays server-side, never in frontend bundle

**Founding clusters:**
- 🏠 **Homelab Collective** — for people with hardware already running
- 🔒 **Privacy-First AI** — "No cloud. Ever." hard guarantee
- 🇧🇷 **LLM em Português** — PT-BR optimized models

The 3D globe visualization (Three.js) shows real-time node topology: mushrooms for nodes, filaments for cluster connections, pulse when inference runs. Sounds whimsical, works as a real topology view.

---

## HackerNews Show HN

**Title:** Show HN: Fungi – Distributed AI compute network where nodes are personal hardware, visualized as a 3D mycelium globe

**Founder comment:**

Hey HN — I'm the solo dev behind this.

**Core architecture decision:** Most distributed compute projects abstract the hardware away. Fungi does the opposite — the hardware *is* the identity. Your node has a fingerprint (CPU, RAM, detected capabilities), lives inside a specific cluster, and is visible in the network topology as a persistent entity.

**How compute routing works (v1):** Jobs submitted to a cluster, not a specific node. Queue in Postgres via Supabase. Agents poll every 3s for matching capability flags (`llm`, `pytorch`, `gpu`, `file_processing`). First agent to claim wins — optimistic locking via Postgres row-level update with `status = 'claimed'` condition. No central scheduler.

**Capability detection:**
```python
def detect_capabilities() -> dict:
    caps = {"python": True, "llm": False, "pytorch": False, "gpu": False}
    try:
        r = httpx.get(f"{OLLAMA_URL}/api/tags", timeout=2)
        caps["llm"] = r.status_code == 200
    except Exception:
        pass
    try:
        import torch
        caps["pytorch"] = True
        caps["gpu"] = torch.cuda.is_available()
    except ImportError:
        pass
    return caps
```

**Why clusters, not tags:** Early design had nodes opt into workload categories. Scrapped — it produced a marketplace, not a community. Clusters require human intent: you join because you *believe in what it's doing*.

**What's missing from v1 (honest):**
- Distributed inference where a single job chunks across multiple nodes — v2
- Real Earth texture on the globe — currently procedural (just shipped this week actually)
- APK/native binary for the agent — Python only for now

**The mushroom globe:** Built with Three.js + react-three-fiber. Procedurally generated per user from biome + user_id. Filament thickness = continuous contribution time. Pulse = inference running. Makes distributed infrastructure *visible* in a way dashboards never have.

Link: fungi.network (live this week)

---

## Thread Twitter/X

1/ I've been building a distributed AI compute network for 3 months. This is what the network looks like. [screenshot] Every mushroom is a node. Every filament is a cluster connection. The pulse is inference running. Thread →

2/ The premise: you have a GPU sitting idle 80% of the time. So does everyone else in the ML community. But there's no way to pool that compute with people you trust, around work that matters to you. Cloud AI is expensive. BOINC is from 2002. There's a gap.

3/ Fungi fills it. Your hardware → a node. Your node → joins a cluster (people with aligned intent). Your cluster → runs jobs that route to member nodes. The social graph and the compute graph are the same thing.

4/ The node agent is 2 commands: `pip install supabase httpx && python fungi-agent.py --node-id X --cluster-id Y`. Auto-detects: Ollama running? → `llm: true`. PyTorch? Checked. CUDA? → `gpu: true`. Single Python file. Every line readable.

5/ Three founding clusters: 🇧🇷 LLM em Português — Sabiá, Maritaca, Gemma PT. 🔒 Privacy-First AI — "No cloud. Ever." 🏠 Homelab Collective — if you have hardware, start here.

6/ The Mycelium Globe is the part I'm most proud of. Dark planet. Bioluminescent mushrooms on the surface — one per node, procedurally generated from biome + user ID. Filaments pulse when inference is running. It's a real-time topology view that actually looks alive.

7/ Your mushroom is permanent. Grows with contribution, dims when offline. If you move regions: "Release a Spore" — animation of your spore flying across the globe, new mushroom sprouting, old one preserved as a fossil.

8/ Stack: Next.js 15 + Three.js + react-three-fiber + Supabase + Python agent. MVP functional. Deploy this week. Looking for early nodes — especially people already running Ollama. fungi.network

---

## Seed strategy — 5 ações pré-lançamento

1. **D-7 a D-3: Recrutar 10-15 founding nodes via DM** — identificar pessoas que postaram sobre Ollama/hardware idle nos últimos 30 dias no r/LocalLLaMA, r/homelab, r/selfhosted. DM direta com convite para testar o agent antes do lançamento público.

2. **D-1: Screenshot do globo com nodes reais** — postar apenas o visual no r/LocalLLaMA, sem link. "Built a 3D visualization of a distributed AI network. Each mushroom is a real node. More tomorrow." Cria curiosidade antes do lançamento.

3. **D-5 a D-2: Popular os clusters fundadores** — cada cluster precisa de conteúdo antes de alguém chegar: post de boas-vindas, exemplo de job, manifesto do cluster. LLM em Português: exemplo de query PT-BR. Privacy-First: manifesto. Homelab: showcase de hardware dos founding nodes.

4. **D-1: Preparar founder comments** — escrever com antecedência o comentário que aparece logo após o post principal em cada plataforma. Reddit: link para o agent + terminal output real. HN: o comentário arquitetural completo.

5. **D-day: GIF de "primeiro job ao vivo"** — no momento do lançamento, submeter um job real, gravar GIF de 15s mostrando: job submetido → filamento pulsando no globo → resultado aparecendo em tempo real. Postar como primeiro comentário em cada thread.

---

## Discord #welcome

```
Welcome to Fungi.

Fungi is a distributed AI compute network built on personal hardware.
Your machine joins the network as a node. Your node joins a cluster — a
group of people aligned around a shared cause. Together, you run AI that
none of you could run alone.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

CONNECT YOUR FIRST NODE — 2 commands:

  pip install supabase httpx
  python fungi-agent.py --node-id <id> --cluster-id <id>

Get your IDs from your profile page after signing up.
Auto-detects: Ollama, PyTorch, GPU.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

FOUNDING CLUSTERS:

🇧🇷 LLM em Português — PT-BR models: Sabiá, Maritaca, Gemma PT → #cluster-llm-pt-br
🔒 Privacy-First AI  — "No cloud. Ever." Hard guarantee → #cluster-privacy-first
🏠 Homelab Collective — you have hardware, let's use it → #cluster-homelab

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

CHANNELS: #general · #node-help · #globe · #dev

Your mushroom is waiting. Connect your node and watch yourself appear on the globe.
```
