# Fungi

## Visão
Uma rede social onde pessoas conectam seu hardware pessoal para formar clusters de IA distribuída — visualizada como uma floresta viva de cogumelos bioluminescentes crescendo sobre um planeta escuro, conectados por filamentos que pulsam em tempo real.

## Tagline
*"Your hardware. Your cluster. Your network."*

## Fase atual
BUILD — MVP Web

---

## Problema
Rodar modelos de linguagem localmente exige alto conhecimento técnico, e ninguém resolveu o lado humano: as pessoas têm hardware ocioso, querem privacidade, querem comunidade — mas não existe uma forma simples de unir tudo isso em algo vivo e colaborativo.

**Dores específicas:**
- Ollama/llama.cpp: um dispositivo, linha de comando, sem comunidade
- Cloud AI: caro, sem privacidade, dependência de big tech
- BOINC: volunteer computing sem IA, sem social layer, UX de 2002
- Ninguém conecta: hardware das pessoas + inferência distribuída + rede social viva

---

## Proposta de valor
Instale. Seu dispositivo vira um cogumelo na rede Fungi. Conecte-se a clusters de pessoas que acreditam no mesmo projeto. Juntos vocês rodam IA que nenhum de vocês conseguiria sozinho — e você vê isso acontecendo em tempo real, como uma floresta viva cobrindo o planeta.

---

## Cliente ideal (ICP)

**Primário — O Dev Consciente:**
- Desenvolvedor ou estudante de ML/IA
- Tem 1-3 dispositivos subutilizados
- Quer privacidade, odeia pagar $20/mês por API
- Está no Reddit r/LocalLLaMA, r/selfhosted, GitHub

**Secundário — O Entusiasta de Homelab:**
- Tem mini PCs, Raspberry Pi, hardware montado
- Já usa Ollama mas quer comunidade

---

## Sistema visual — Mycelium Globe

**Conceito:** planeta escuro (estilo Terra à noite vista do espaço) com cogumelos bioluminescentes crescendo na superfície e filamentos conectando clusters pelo globo — a Wood Wide Web literal.

### Entidades visuais
- **Cogumelo pessoa** — gerado proceduralmente (único por usuário), cresce com contribuição
- **Cogumelo projeto** — cresce com força dos contribuidores
- **Filamentos** — conexões entre entidades
  - Espessura = tempo contínuo de contribuição
  - Brilho/pulso = inferência acontecendo agora
  - Fade gradual = quando para de contribuir

### Camadas de visualização
```
Zoom out  → planeta completo, clusters visíveis como constelações bioluminescentes
Zoom mid  → floresta de cogumelos, filamentos conectando clusters
Zoom in   → seu cogumelo, suas conexões, sua contribuição em tempo real
```

### V1 — esfera abstrata escura
- Sem mapa geográfico real
- Cogumelos distribuídos na superfície por bioma
- Filamentos como arcos 3D entre pontos
- Three.js nativo

### V2 — esfera com mapa real
- Textura de mapa da Terra
- Posicionamento por país/região (nunca GPS exato)
- "Você está no Brasil, ele está na Alemanha"

---

## Sistema de Identidade por Bioma

Cogumelo gerado por: **bioma da localização + user_id** — cada combinação é única.

### Biomas e espécies visuais
| Bioma | Regiões | Aparência |
|---|---|---|
| 🌴 Tropical | Brasil, SE Ásia, África Central | Chapéu largo, cores vibrantes, forte bioluminescência |
| 🌲 Temperado | Europa, EUA, Sul do BR | Clássico, elegante, tons terrosos |
| 🌵 Árido | Oriente Médio, Norte da África | Pequeno, resistente, raro, valioso |
| ❄️ Boreal | Norte da Europa, Canadá, Rússia | Escuro, robusto, cristais de gelo |
| 🌊 Oceânico | Ilhas, costas | Translúcido, delicado, ondulado |
| 🏔️ Alpino | Montanhas | Compacto, colorido, aguenta pressão |

### Migração permanente — "Release a Spore"
Quando o usuário se muda permanentemente:
1. Aciona "Release a Spore" no perfil
2. Animação: esporo viaja pelo globe até o novo bioma
3. Novo cogumelo brota na nova localização com nova espécie
4. Cogumelo antigo permanece no globe como **fóssil** — visível, menor, cor apagada, história preservada
5. Perfil exibe: *"🍄 Originated in Brazil · Now in Germany"*
6. Histórico completo de migrações visível no perfil

### Privacidade
- Localização coletada apenas em nível de país/região
- Nunca coordenadas GPS exatas
- Opt-in: usuário escolhe informar ou não

---

## Stack técnico — MVP Web

```
Frontend:   Next.js 15 + TypeScript
3D Visual:  Three.js + react-three-fiber + drei
Backend:    Supabase (auth + database + realtime)
Deploy:     Vercel
Estilo:     Tailwind CSS
```

---

## Escopo do MVP (v1 web)

```
✅ Cadastro e perfil de usuário
✅ Cogumelo único gerado proceduralmente por perfil
✅ Criar e entrar em clusters
✅ Registrar dispositivo como nó (metadata: CPU, RAM, modelo)
✅ Visualização Mycelium Globe (esfera abstrata + cogumelos + filamentos)
✅ Feed de atividade do cluster em tempo real
✅ Página de perfil compartilhável ("meu cogumelo")
✅ Deploy público
```

**Fora do MVP:**
- Inferência real distribuída (v2)
- APK/executável nativo (v2)
- Mapa geográfico real (v2)
- Monetização (v3)

---

## Clusters Fundadores — Lançamento

Clusters curados pela equipe Fungi para semear engajamento no lançamento. Priorizados por **facilidade técnica de implementar** + **apelo emocional** + **comunidade já existente**.

---

### 🥇 Tier 1 — Lançar no MVP (mais fácil + maior engajamento)

**🇧🇷 LLM em Português**
- O quê: rodar e compartilhar modelos otimizados para PT-BR (Sabiá, Maritaca, Gemma PT)
- Por que fácil: só requer Ollama com modelo PT-BR — zero infraestrutura extra
- Por que engaja: identidade nacional forte, comunidade dev brasileira enorme, lacuna real
- Comunidade: Twitter BR de ML, grupos de IA no Discord, USP/Unicamp/UFMG
- Ação no MVP: cluster público já criado, usuário só entra e registra hardware

**🔒 Privacy-First AI**
- O quê: cluster para quem quer usar IA sem mandar dados para cloud
- Por que fácil: inferência local pura — exatamente o que o produto já faz
- Por que engaja: ideologia forte, comunidade r/privacy, r/degoogle, r/selfhosted
- Ação no MVP: cluster público com badge "🔒 No cloud. Ever."

**🏠 Homelab Collective**
- O quê: cluster geral para entusiastas de homelab que já têm hardware rodando
- Por que fácil: público técnico, aceita Termux/CLI, já usa Ollama/Proxmox
- Por que engaja: comunidade r/homelab (3M membros), já estão buscando uso para hardware
- Ação no MVP: cluster público, showcase de hardware dos membros

---

### 🥈 Tier 2 — Lançar em V2 (requer mais infraestrutura)

**🌍 Climate AI**
- O quê: processar dados de sensores ambientais e modelos climáticos regionais
- Por que V2: precisa pipelines de dados específicos e parceiros (INPE, universidades)
- Potencial: mídia espontânea garantida, parceiros institucionais

**🎮 Indie Game Dev**
- O quê: cluster para geração de assets, NPCs inteligentes, narrativas procedurais
- Por que V2: precisa integração com engines (Unity, Godot) e APIs específicas
- Potencial: comunidade criativa, casos de uso visuais e compartilháveis

**📚 Preservação de Línguas Indígenas**
- O quê: transcrição, tradução e documentação de línguas ameaçadas
- Por que V2: precisa parcerias com ONGs, universidades e comunidades indígenas
- Potencial: história poderosa, cobertura de mídia, impacto social real

---

### 🥉 Tier 3 — Roadmap futuro

| Causa | Detalhe |
|---|---|
| Pesquisa de doenças raras | Parceiros médicos, dados sensíveis — requer compliance |
| Jornalismo investigativo | Parceiros de imprensa, casos de uso específicos |
| Educação sem internet | Parceiros de ONGs, hardware educacional |
| Astronomia citizen science | Integração com datasets públicos (NASA, ESA) |

---

## Modelo de negócio (hipótese para validar pós-MVP)
- **Free:** 1 dispositivo, clusters públicos
- **Pro (R$29/mês):** até 5 dispositivos, clusters privados
- **Team (R$99/mês):** ilimitado, dashboard, suporte
- **Open Core:** núcleo open source, features avançadas pagas

---

## Decisões importantes
- 2026-03-14: Nome definido — **Fungi**
- 2026-03-14: Sistema visual — **Mycelium Globe** (cogumelos sobre planeta escuro)
- 2026-03-14: Conceito narrativo — **Wood Wide Web**
- 2026-03-14: Prioridade máxima — MVP web deployado (validação com produto real)
- 2026-03-14: V1 visual — esfera abstrata sem mapa geográfico (Three.js)
- 2026-03-14: V2 visual — mapa real com posicionamento por lat/lng
- 2026-03-14: Smart TVs fora do escopo
- 2026-03-14: Stack — Next.js 15 + Three.js + Supabase + Vercel
- 2026-03-14: Cogumelo gerado por bioma da localização + user_id (país/região, nunca GPS)
- 2026-03-14: Migração = "Release a Spore" — novo cogumelo brota, antigo vira fóssil visível no globe
