# LLM Cluster — Especificação do Projeto

## Objetivo

Proxy adaptativo que roteia requisições LLM entre processamento local (celular) e cluster remoto (PC), baseado em métricas de CPU e RAM em tempo real. Sistema resiliente: se o cluster estiver indisponível, continua processando localmente de forma degradada.

Agente SSH integrado ao Claude Code permite executar comandos no PC diretamente pelo Termux, gerenciar o cluster e monitorar o ambiente remoto.

---

## Hardware

### Nó Local (Cliente) — Xiaomi Redmi 14C
- **CPU:** MediaTek Helio G81-Ultra, Octa-core 2.0GHz (ARM64)
- **RAM:** 8GB
- **Armazenamento:** 256GB
- **OS:** Android 15 / Xiaomi HyperOS 2.0 / Kernel 6.6.58
- **Ambiente:** Termux

### Nó Cluster (Servidor) — Desktop Linux
- **CPU:** Intel Core i3 2ª/3ª geração (LGA1155)
- **RAM:** 8GB
- **Armazenamento:** SSD Lexar NQ100 960GB ⚠️ (alerta de falha — monitorar)
- **GPU:** nenhuma
- **OS:** Linux (usuário: pedrin)
- **Placa-mãe:** PCWARE IPMH61R2

---

## Modelos LLM

| Nó | Modelo | RAM usada | Velocidade estimada |
|---|---|---|---|
| Celular (local) | `qwen2.5:1.5b` | ~1.5GB | ~5-8 tok/s (CPU) |
| PC (cluster) | `qwen2.5:3b` | ~2.5GB | ~8-15 tok/s (CPU) |
| PC (cluster max) | `mistral:7b q4` | ~4.5GB | ~3-5 tok/s (CPU) |

---

## Arquitetura

```
[Claude Code / qualquer cliente OpenAI-compatible]
            │
            ▼
    [Proxy Adaptativo Python]  ← roda no Termux, porta 8080
            │
            ├─ checa CPU + RAM local
            │
            ├─ recursos OK (CPU < 75%, RAM livre > 1.5GB)
            │       └─→ Ollama LOCAL (localhost:11434)
            │
            └─ recursos altos OU forçar cluster
                    │
                    ├─ PC disponível (ping < timeout)
                    │       └─→ Ollama PC (192.168.x.x:11434)
                    │
                    └─ PC offline
                            └─→ fallback Ollama LOCAL (degradado)

[Skill: cluster-agent] ← Claude Code executa comandos no PC via SSH tunnel
            │
            └─→ SSH (Termux → PC) → gerencia Ollama, monitora sistema
```

---

## Thresholds de Roteamento

| Métrica | Threshold para escalar pro cluster |
|---|---|
| CPU local | > 75% |
| RAM livre local | < 1.5GB |
| Latência PC | > 2000ms (considera offline) |

---

## Stack Técnica

- **Ollama** — servidor LLM (local e PC)
- **Python 3** + `psutil` + `httpx` — proxy adaptativo
- **API OpenAI-compatible** — interface padrão (porta 8080)
- **OpenSSH** — acesso remoto ao PC (server no PC, client no Termux)
- **Skill `cluster-agent`** — agente Claude Code para gerenciar o PC via SSH
- **Claude Code** — consome o proxy como backend

---

## Arquivos do Projeto

```
llm-cluster/
├── SPEC.md                    ← este arquivo
├── proxy/
│   └── adaptive_proxy.py      ← proxy adaptativo (a desenvolver)
├── config/
│   └── config.yaml            ← thresholds e endereços
└── scripts/
    ├── setup-pc.sh            ← instalação completa no PC
    └── setup-termux.sh        ← instalação completa no Termux
```

---

## Fases do Projeto

### FASE 1 — Rede Local ← ATUAL

#### 1.1 — Configurar SSH (do zero)
- [ ] **No PC:** instalar e configurar openssh-server
- [ ] **No PC:** configurar firewall (liberar porta 22 apenas para LAN)
- [ ] **No Termux:** instalar openssh client
- [ ] **No Termux:** gerar par de chaves Ed25519
- [ ] **No PC:** autorizar chave pública do Termux
- [ ] **Testar:** conexão SSH Termux → PC sem senha
- [ ] **Criar skill `cluster-agent`** no Claude Code

#### 1.2 — Instalar Ollama
- [ ] **No PC:** instalar Ollama e expor na rede local
- [ ] **No Termux:** instalar Ollama (experimental ARM64)
- [ ] **Em ambos:** baixar modelos (`qwen2.5:1.5b` local, `qwen2.5:3b` PC)

#### 1.3 — Proxy Adaptativo
- [ ] Desenvolver `adaptive_proxy.py`
- [ ] Configurar `config.yaml` com thresholds e IPs
- [ ] Testar roteamento automático via métricas
- [ ] Testar fallback (PC desligado → local assume)
- [ ] Integrar com Claude Code via `ANTHROPIC_BASE_URL`

#### 1.4 — Testes
- [ ] Teste de carga local
- [ ] Teste de failover (derrubar PC, verificar fallback)
- [ ] Medir latência e throughput em cada cenário

---

### FASE 2 — Produção / Acesso pela Internet

#### 2.1 — Exposição Segura
- [ ] Avaliar e escolher estratégia:
  - **Tailscale** (recomendado — zero config, VPN mesh, gratuito)
  - **WireGuard** (mais controle, mais configuração)
  - **Cloudflare Tunnel** (sem abrir portas, HTTP only)
  - **VPS relay** (máximo controle, custo mensal)
- [ ] Instalar e configurar solução escolhida no PC e celular
- [ ] Testar acesso SSH e Ollama pela internet

#### 2.2 — Segurança
- [ ] Desabilitar login SSH por senha (somente chave)
- [ ] Alterar porta SSH padrão (22 → outra)
- [ ] Configurar `fail2ban` no PC
- [ ] API key obrigatória no proxy adaptativo
- [ ] HTTPS no proxy (Let's Encrypt ou TLS do Tailscale)
- [ ] Firewall: bloquear tudo exceto portas necessárias

#### 2.3 — Monitoramento
- [ ] Script de health check do cluster (CPU, RAM, SSD, Ollama status)
- [ ] Alertas por notificação quando PC ficar offline ou SSD com erro
- [ ] Log de todas as requisições com timestamp, origem e modelo usado

---

## Setup Detalhado — SSH do Zero

### No PC Linux

```bash
# 1. Instalar openssh-server
sudo apt update && sudo apt install -y openssh-server

# 2. Verificar status
sudo systemctl status ssh

# 3. Habilitar no boot
sudo systemctl enable ssh

# 4. Descobrir IP local do PC
ip addr show | grep "inet " | grep -v 127.0.0.1

# 5. Configurar firewall — liberar SSH apenas na LAN
sudo ufw allow from 192.168.0.0/24 to any port 22
sudo ufw enable

# 6. (Opcional) Hardening básico — editar /etc/ssh/sshd_config
# PasswordAuthentication yes  ← manter yes até chave configurada
# PermitRootLogin no
# Port 22

sudo systemctl restart ssh
```

### No Termux

```bash
# 1. Instalar cliente SSH
pkg install openssh

# 2. Gerar par de chaves Ed25519
ssh-keygen -t ed25519 -C "termux-redmi14c" -f ~/.ssh/id_ed25519
# (deixar passphrase vazia para uso no agente Claude)

# 3. Ver a chave pública gerada
cat ~/.ssh/id_ed25519.pub

# 4. Copiar chave para o PC (substitua IP_DO_PC)
ssh-copy-id -i ~/.ssh/id_ed25519.pub pedrin@IP_DO_PC

# OU manualmente: copiar output do cat acima e colar no PC em:
# ~/.ssh/authorized_keys

# 5. Testar conexão sem senha
ssh pedrin@IP_DO_PC

# 6. Criar alias conveniente no ~/.bashrc ou ~/.zshrc
echo 'alias cluster="ssh pedrin@IP_DO_PC"' >> ~/.bashrc
```

### Após chave configurada — Hardening no PC

```bash
# Editar /etc/ssh/sshd_config
sudo nano /etc/ssh/sshd_config

# Alterar:
# PasswordAuthentication no   ← desabilitar login por senha
# PermitRootLogin no
# MaxAuthTries 3

sudo systemctl restart ssh
```

---

## Skill: cluster-agent

Skill do Claude Code que permite executar comandos no PC via SSH diretamente pelo chat.

**Localização:** `~/.claude/skills/cluster-agent/SKILL.md`

**Capacidades:**
- Verificar status do Ollama no PC (`systemctl`, `curl`)
- Monitorar recursos do PC (CPU, RAM, disco)
- Iniciar/parar/reiniciar Ollama
- Baixar novos modelos no PC (`ollama pull`)
- Verificar saúde do SSD (`smartctl`)
- Executar comandos arbitrários com confirmação do usuário

**Formato de execução:**
```bash
ssh pedrin@IP_DO_PC "comando aqui"
```

> A skill será criada após SSH configurado e testado.

---

## Segurança (Fase 2 — preliminar)

| Requisito | Solução candidata |
|---|---|
| Acesso sem IP fixo | Tailscale (recomendado) |
| Criptografia em trânsito | TLS nativo do Tailscale ou Let's Encrypt |
| Autenticação SSH | Somente chave Ed25519, sem senha |
| Autenticação proxy | API key obrigatória |
| Isolamento | PC serve apenas Ollama + SSH, sem outros serviços expostos |
| Proteção brute force | fail2ban no PC |
| Auditoria | Log de requisições com timestamp, IP origem, modelo usado |
| Saúde do SSD | Monitoramento com smartmontools + alertas |
