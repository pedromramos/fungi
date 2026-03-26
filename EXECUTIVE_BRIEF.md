# Fungi — Executive Brief

**Data:** 2026-03-14
**Estágio:** MVP em desenvolvimento

---

## O que é

Fungi é uma rede social de compute distribuído onde pessoas conectam hardware ocioso (smartphones, PCs velhos, Raspberry Pis) para formar clusters de IA colaborativa — visualizada como uma floresta viva de cogumelos bioluminescentes crescendo sobre um planeta escuro.

**Tagline:** *"Your hardware. Your cluster. Your network."*

---

## O problema

| Solução atual | Problema |
|---|---|
| Ollama / llama.cpp | Um dispositivo, linha de comando, zero comunidade |
| Cloud AI (OpenAI, etc.) | $20+/mês, sem privacidade, big tech dependency |
| BOINC | Volunteer computing sem IA, sem social layer, UX de 2002 |
| **Fungi** | **Hardware das pessoas + comunidade + IA distribuída + visualização viva** |

**O mercado não conectou os três lados:** hardware ocioso + pessoas com causa em comum + inferência de IA distribuída.

---

## Proposta de valor

1. **Para quem contribui hardware:** seu dispositivo vira parte de algo maior. Você vê sua contribuição ao vivo no globe. Sua identidade na rede (o cogumelo) cresce com o tempo.

2. **Para quem usa compute:** acessa poder de processamento distribuído sem pagar cloud, sem abrir mão de privacidade.

3. **Para comunidades:** clusters em torno de causas — língua portuguesa, privacidade, ciência aberta, astronomia — com identidade visual e social layer.

---

## Mercado

| Segmento | Tamanho |
|---|---|
| r/LocalLLaMA | 180k membros ativos |
| r/homelab | 3M membros |
| r/selfhosted | 400k membros |
| Usuários Ollama (estimado) | 500k+ instâncias |
| Desenvolvedores ML no Brasil | 50k+ |

**TAM:** Mercado global de distributed computing — $20B+ crescendo 25%/ano
**SAM:** Compute voluntário + local AI — $2B estimado
**SOM:** Primeiros 12 meses — 10.000 usuários ativos, 3 comunidades âncora

---

## Modelo de negócio

```
Free (always)
├── 1 dispositivo
├── Clusters públicos
└── Globe público

Pro — R$29/mês (~$6 USD)
├── Até 5 dispositivos
├── Clusters privados
├── Applications privadas
└── Histórico completo de jobs

Team — R$99/mês (~$20 USD)
├── Dispositivos ilimitados
├── Dashboard de analytics
├── SLA de processamento
└── Suporte prioritário

Enterprise (futuro)
├── On-premise
├── Compliance/LGPD
└── Contrato anual
```

**Projeção conservadora (12 meses):**
- 10.000 usuários free
- 500 Pro → R$14.500/mês
- 50 Team → R$4.950/mês
- **MRR estimado: ~R$20.000 (~$4.000)**

---

## Tração e validação

- Produto em desenvolvimento ativo com MVP funcional
- 3 clusters fundadores criados: LLM em Português, Privacy-First AI, Homelab Collective
- Stack moderna (Next.js, Supabase, Three.js) — viável em produção
- Comunidades-alvo já existem e estão ativas (Reddit, Discord, GitHub)

---

## Diferenciais competitivos

| Dimensão | Fungi | Competidores |
|---|---|---|
| Social layer | ✅ Cogumelos, clusters, comunidade | ❌ Nenhum |
| Visualização viva | ✅ Globe 3D em tempo real | ❌ Dashboards genéricos |
| Identidade do contribuidor | ✅ Cogumelo único por bioma | ❌ Nenhuma |
| Applications customizadas | ✅ Qualquer código Python | ❌ Só LLM |
| Privacidade | ✅ 100% local, sem cloud | ⚠️ Parcial |
| Setup | ✅ 2 comandos | ⚠️ Técnico |

---

## Equipe

- **Co-fundador técnico:** desenvolvimento full-stack, infraestrutura, ML
- **Produto & estratégia:** visão, roadmap, go-to-market

---

## Próximos 90 dias

| Marco | Prazo |
|---|---|
| MVP web em produção (Vercel) | Sprint atual |
| Node agent testado end-to-end | Sprint atual |
| Primeiros 100 usuários (comunidade própria) | +30 dias |
| Primeira Application pública no globe | +45 dias |
| Cobertura em r/LocalLLaMA / HackerNews | +60 dias |
| 1.000 usuários | +90 dias |

---

## Riscos

| Risco | Probabilidade | Mitigação |
|---|---|---|
| Adoção lenta | Médio | Comunidades âncora já mapeadas |
| Segurança do código executado | Alto | Sandbox → Docker na v2 |
| Supabase custos em escala | Baixo | Modelo free tier generoso; self-host na v3 |
| Competidor grande copia | Baixo | Moat = rede social + identidade visual |
