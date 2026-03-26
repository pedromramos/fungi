# Fungi — Manual do Usuário

**fungi.network** · *Your hardware. Your cluster. Your network.*

---

## Índice

1. [Primeiros passos](#1-primeiros-passos)
2. [Seu cogumelo](#2-seu-cogumelo)
3. [Clusters](#3-clusters)
4. [Conectar um dispositivo](#4-conectar-um-dispositivo)
5. [Rodar o node agent](#5-rodar-o-node-agent)
6. [Applications](#6-applications)
7. [Submeter um job](#7-submeter-um-job)
8. [Criar uma application](#8-criar-uma-application)
9. [Gerenciar acesso](#9-gerenciar-acesso)
10. [Migrar — Release a Spore](#10-migrar--release-a-spore)
11. [Perguntas frequentes](#11-perguntas-frequentes)

---

## 1. Primeiros passos

### Criar conta
1. Acesse **fungi.network** e clique em **"Join the network"**
2. Preencha username e senha (ou entre com GitHub)
3. Escolha seu **bioma** — ele define a aparência do seu cogumelo:
   - 🌴 Tropical, 🌲 Temperado, 🌵 Árido, ❄️ Boreal, 🌊 Oceânico, 🏔️ Alpino
4. Seu cogumelo único é gerado automaticamente

### Navegar no app
A navegação principal fica na barra inferior:

| Ícone | Onde leva |
|---|---|
| Bússola | `/explore` — descobrir clusters |
| Casa | `/dashboard` — seu painel |
| **+** (verde) | `/nodes/add` — conectar dispositivo |
| Pessoas+ | `/clusters/create` — criar cluster |

---

## 2. Seu cogumelo

Cada usuário tem um cogumelo único gerado pelo seu **bioma + username**. O mesmo bioma e username sempre geram o mesmo cogumelo — é sua identidade na rede.

**Onde ver:**
- Clique no avatar no canto superior direito → vai para seu perfil `/u/[username]`
- O globe na página inicial mostra todos os cogumelos da rede

**O cogumelo cresce** conforme você contribui: mais tempo online, mais jobs processados, maior o cogumelo no globe.

**Compartilhar:**
- Seu perfil público é `fungi.network/u/[username]`
- Clique em **"Copy link"** no seu perfil para copiar o URL

---

## 3. Clusters

Clusters são comunidades de pessoas e hardware com um objetivo em comum.

### Entrar em um cluster
1. Vá em **Explore** (bússola)
2. Navegue pelos clusters disponíveis
3. Clique em um cluster para ver detalhes
4. Clique em **"Join"**

### Clusters fundadores
Três clusters especiais já estão ativos ao lançamento:
- **🇧🇷 LLM em Português** — modelos de linguagem em PT-BR
- **🔒 Privacy-First AI** — IA sem cloud, sem rastreamento
- **🏠 Homelab Collective** — hardware doméstico para compute real

### Criar um cluster
1. Clique em **Pessoas+** na nav ou vá em `/clusters/create`
2. Escolha um nome — o slug é gerado automaticamente (`fungi.network/c/seu-cluster`)
3. Selecione a **causa** (language, privacy, homelab, climate, science, creative)
4. Clique em **"Plant the cluster 🍄"**

Você é automaticamente o primeiro membro.

---

## 4. Conectar um dispositivo

Qualquer hardware pode ser um node: smartphone, laptop, PC, Raspberry Pi.

### Registrar no app
1. Clique no **+** na nav ou vá em `/nodes/add`
2. Preencha:
   - **Device name:** nome que você vai reconhecer (ex: "Meu Xiaomi Redmi 9")
   - **CPU:** processador (ex: "Snapdragon 665") — opcional
   - **RAM:** memória em GB
3. Selecione o **modelo de IA** compatível com sua RAM:
   - 2GB → TinyLlama 1.1B
   - 4GB → Phi-3 Mini ou Llama 3.2
   - 8GB → Mistral 7B
   - 10GB+ → Llama 3.1 8B
4. Clique em **"Connect device 🍄"**

O dispositivo aparece no seu perfil e na página do cluster com status **offline** até o agent ser iniciado.

---

## 5. Rodar o node agent

O agent é o script que faz seu dispositivo realmente processar jobs.

### Requisitos
- Python 3.8+
- Conexão com internet (para Supabase)
- Ollama instalado (para jobs LLM): `https://ollama.com`

### Instalação

```bash
# 1. Instalar dependências
pip install supabase httpx

# 2. Baixar o agent
# (disponível em fungi.network/agent ou no seu dashboard)

# 3. Configurar variáveis
export SUPABASE_URL="https://xxx.supabase.co"
export SUPABASE_SERVICE_KEY="eyJ..."  # obtido no seu dashboard

# 4. Iniciar
python fungi-agent.py --node-id SEU_NODE_ID --cluster-id SEU_CLUSTER_ID
```

> **Node ID e Cluster ID** estão disponíveis na página do cluster e no seu dashboard.

### O que o agent faz
- Anuncia seu dispositivo como **online**
- Verifica capabilities: Python ✅, Ollama 🤖, PyTorch 🔥, GPU ⚡
- Escuta por jobs a cada 3 segundos
- Processa jobs e retorna resultados
- Envia heartbeat a cada 30 segundos para manter status online

### Parar o agent
`Ctrl+C` — o agent marca o dispositivo como **offline** antes de encerrar.

### Executar em background (Linux/Termux)
```bash
nohup python fungi-agent.py --node-id X --cluster-id Y > fungi.log 2>&1 &
```

---

## 6. Applications

Applications são programas personalizados que rodam nos nodes do cluster. Cada application aceita inputs definidos pelo criador e retorna um resultado.

**Exemplos:**
- 🤖 Chatbot em português (runtime: LLM)
- 🔥 Detector de objetos em imagens (runtime: PyTorch)
- 🐍 Conversor de texto, tradutor, analisador (runtime: Python)

### Acessar applications de um cluster
1. Vá na página de um cluster (`/c/[slug]`)
2. Na seção **Applications**, clique na application desejada
3. Se você tiver acesso, verá o formulário de submissão

---

## 7. Submeter um job

1. Acesse a application (`/applications/[id]`)
2. Preencha o formulário — cada campo é definido pelo criador:
   - **text:** caixa de texto
   - **number/float:** campo numérico
   - **file:** upload de arquivo
   - **select:** lista de opções
3. Clique em **"Rodar no cluster ⚡"**
4. O job aparece na lista com status **⏳ Aguardando**
5. Quando um node do cluster processar: muda para **✓ Concluído**
6. Clique no job para expandir e ver o resultado

**Tempo de resposta:** depende de nodes disponíveis no cluster. Com nodes online, tipicamente < 10 segundos para Python e < 60 segundos para LLM.

---

## 8. Criar uma application

Qualquer membro de um cluster pode criar uma application.

### Acesso
1. Vá na página do cluster
2. Clique em **"+ New application"**
3. Ou diretamente: `/applications/create?cluster=[id]`

### Configuração
1. **Nome** — como os usuários vão identificar
2. **Descrição** — o que faz (opcional)
3. **Runtime:**
   - 🐍 **Python** — código Python genérico, sem dependências especiais
   - 🔥 **PyTorch** — machine learning, requer torch no node
   - 🤖 **LLM** — inferência via Ollama, requer modelo instalado no node

### Escrever o código

A única função necessária é `run(input: dict) -> dict`:

```python
# INPUT: texto=text, idioma=select:pt|en|es
# A linha acima define o formulário automaticamente

def run(input: dict) -> dict:
    texto = input.get("texto", "")
    idioma = input.get("idioma", "pt")
    # seu código aqui
    return { "resultado": texto.upper() }
```

**Tipos de input disponíveis:**
```python
# INPUT: nome=text          → campo de texto
# INPUT: valor=number       → número inteiro
# INPUT: taxa=float         → número decimal
# INPUT: arquivo=file       → upload de arquivo
# INPUT: modo=select:a|b|c  → lista de opções
```

### Deploy
Clique em **"Deploy application 🍄"** — a application fica disponível no cluster.

Por padrão, **só você tem acesso**. Para liberar para outros: veja seção 9.

---

## 9. Gerenciar acesso

Como criador de uma application, você controla quem pode submeter jobs.

### Opções de acesso
- **Privado (padrão):** só você
- **Convidados:** adicione usuários específicos
- **Público:** qualquer membro do cluster pode usar

### Convidar usuários
1. Na página da application, clique em **"Gerenciar acesso →"**
2. Digite o username do usuário
3. Confirme — o usuário terá acesso imediato

---

## 10. Migrar — Release a Spore

Se você se mudou permanentemente para outra região e quer que seu cogumelo reflita o novo bioma:

1. Vá no seu perfil (`/u/[username]`)
2. Clique em **"Release a Spore"**
3. Selecione sua nova região/bioma
4. Confirme — esta ação é **irreversível** e tem cooldown de **1 ano**

**O que acontece:**
- Seu cogumelo antigo vira um **fóssil** no globe (menor, cor apagada, história preservada)
- Um novo cogumelo brota no novo bioma
- Seu perfil mostra: *"🍄 Originated in Brazil · Now in Germany"*

> ⚠️ **Release a Spore é permanente.** Pense bem antes de usar.

---

## 11. Perguntas frequentes

**Meu dispositivo precisa ficar ligado o tempo todo?**
Não. O agent pode ser iniciado e parado a qualquer momento. Quando offline, seu dispositivo simplesmente não recebe jobs.

**Que tipo de código pode rodar no meu device?**
Apenas código de applications que você escolheu processar no seu cluster. O código roda em subprocess isolado com timeout de 120 segundos. Revise as applications do cluster antes de ativar o agent.

**Meus dados ficam seguros?**
Sim. O processamento é 100% local no seu dispositivo. Só o resultado do job vai para o Supabase. Para jobs LLM, o prompt não sai da sua rede.

**Como obter meu Node ID?**
No seu dashboard ou na página do cluster onde registrou o dispositivo.

**Posso ter múltiplos dispositivos?**
No plano Free: 1 dispositivo. Pro: até 5. Team: ilimitado.

**O globe mostra minha localização exata?**
Não. Apenas país/região — nunca coordenadas GPS. E é opt-in: você pode não informar localização.

**Como reportar problemas?**
Abra uma issue em github.com/fungi-network/fungi ou envie email para hello@fungi.network
