---
name: skills_format
description: Formato e localização das skills do Claude Code no ambiente Termux do usuário
type: reference
---

## Localização
`~/.claude/skills/<nome-da-skill>/SKILL.md` (SKILL.md em MAIÚSCULAS)

## Formato do arquivo

```markdown
---
name: nome-da-skill
description: Descrição curta — usada no system-reminder para trigger automático
---

## Inicialização
(opcional) Instruções de leitura de memória ou contexto inicial

# Título da Skill

Conteúdo completo da skill em markdown...
```

## Skills existentes
| Skill | Arquivo |
|---|---|
| `cluster-agent` | `~/.claude/skills/cluster-agent/SKILL.md` |
| `linux-termux-admin` | `~/.claude/skills/linux-termux-admin/SKILL.md` |
| `pentest-wireless` | `~/.claude/skills/pentest-wireless/SKILL.md` |
| `roteiro-youtube` | `~/.claude/skills/roteiro-youtube/SKILL.md` |
| `teste` | `~/.claude/skills/teste/SKILL.md` |
| `project-manager` | `~/.claude/skills/project-manager/SKILL.md` |
| `ai-engineer` | `~/.claude/skills/ai-engineer/SKILL.md` |
| `marketing-growth` | `~/.claude/skills/marketing-growth/SKILL.md` |
| `geo-optimizer` | `~/.claude/skills/geo-optimizer/SKILL.md` |

## Memória do usuário
`~/.claude/projects/-storage-emulated-0-Documents-claude/memory/`

## Como skills são ativadas
O campo `description` do frontmatter é carregado no system-reminder e usado pelo Claude para trigger automático da skill.
