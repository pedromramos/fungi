'use client'

import { Suspense, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import BottomNav from '@/components/BottomNav'

const RUNTIMES = [
  { value: 'python', label: 'Python', emoji: '🐍', desc: 'Função Python genérica' },
  { value: 'pytorch', label: 'PyTorch', emoji: '🔥', desc: 'ML/deep learning com torch' },
  { value: 'llm', label: 'LLM', emoji: '🤖', desc: 'Inferência via Ollama' },
]

const TEMPLATES: Record<string, string> = {
  python: `# INPUT: text=text, language=text
# Defina os inputs acima — eles viram o formulário automaticamente
# Tipos: text, number, float, file, select:opcao1|opcao2

def run(input: dict) -> dict:
    text = input.get("text", "")
    # seu código aqui
    result = text.upper()
    return { "result": result }
`,
  pytorch: `# INPUT: image=file, threshold=float
import torch

def run(input: dict) -> dict:
    # input["image"] contém o caminho do arquivo enviado
    # torch e torchvision disponíveis se instalados no node
    return { "result": "ok" }
`,
  llm: `# INPUT: prompt=text, model=select:tinyllama|phi3-mini|llama3.2
# Para runtime llm o agent chama Ollama automaticamente
# Não precisa de código — o input prompt é enviado direto

def run(input: dict) -> dict:
    # Opcional: pré-processar o prompt antes de enviar
    return { "prompt": input.get("prompt", "") }
`,
}

function parseInputSchema(code: string): Array<{ name: string; type: string; label: string }> {
  const match = code.match(/^#\s*INPUT:\s*(.+)$/m)
  if (!match) return []
  return match[1].split(',').map(part => {
    const [name, type] = part.trim().split('=')
    return { name: name.trim(), type: (type || 'text').trim(), label: name.trim() }
  })
}

function CreateApplicationForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const clusterId = searchParams.get('cluster') || ''

  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [runtime, setRuntime] = useState('python')
  const [code, setCode] = useState(TEMPLATES.python)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const inputSchema = parseInputSchema(code)

  function handleRuntimeChange(r: string) {
    setRuntime(r)
    setCode(TEMPLATES[r])
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!clusterId) { setError('Selecione um cluster primeiro'); return }
    setLoading(true)
    setError('')

    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { router.push('/login'); return }

    const { data: app, error: err } = await supabase
      .from('applications')
      .insert({
        name,
        description,
        owner_id: user.id,
        cluster_id: clusterId,
        runtime,
        code,
        input_schema: inputSchema,
        is_public: false,
      })
      .select()
      .single()

    if (err) { setError(err.message); setLoading(false); return }

    router.push(`/applications/${app.id}`)
  }

  return (
    <div className="max-w-2xl mx-auto px-6 py-8 w-full flex flex-col gap-8">
      <div>
        <h1 className="text-2xl font-bold">New application</h1>
        <p className="text-zinc-500 mt-1 text-sm">Escreva uma função Python. O cluster cuida do resto.</p>
      </div>

      {!clusterId && (
        <div className="border border-yellow-900 bg-yellow-950/20 rounded-xl p-4 text-yellow-400 text-sm">
          Acesse esta página a partir de um cluster: <Link href="/explore" className="underline">Explore clusters</Link>
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex flex-col gap-6">

        {/* Nome */}
        <div className="flex flex-col gap-1.5">
          <label className="text-sm text-zinc-400">Nome da application</label>
          <input
            value={name}
            onChange={e => setName(e.target.value)}
            required
            placeholder="ex: Quasar Detector, Tradutor PT-EN"
            className="bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-700 transition"
          />
        </div>

        {/* Descrição */}
        <div className="flex flex-col gap-1.5">
          <label className="text-sm text-zinc-400">Descrição <span className="text-zinc-600">(opcional)</span></label>
          <input
            value={description}
            onChange={e => setDescription(e.target.value)}
            placeholder="O que esta application faz?"
            className="bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-700 transition"
          />
        </div>

        {/* Runtime */}
        <div className="flex flex-col gap-3">
          <label className="text-sm text-zinc-400">Runtime</label>
          <div className="grid grid-cols-3 gap-2">
            {RUNTIMES.map(r => (
              <button
                key={r.value}
                type="button"
                onClick={() => handleRuntimeChange(r.value)}
                className={`border rounded-xl p-3 text-left transition flex flex-col gap-1 ${
                  runtime === r.value
                    ? 'border-emerald-500 bg-emerald-950/30'
                    : 'border-zinc-800 hover:border-zinc-600'
                }`}
              >
                <span className="text-xl">{r.emoji}</span>
                <span className="text-xs font-medium">{r.label}</span>
                <span className="text-zinc-600 text-xs leading-tight">{r.desc}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Code editor */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <label className="text-sm text-zinc-400">Código</label>
            <span className="text-xs text-zinc-600">A linha # INPUT: define o formulário</span>
          </div>
          <textarea
            value={code}
            onChange={e => setCode(e.target.value)}
            required
            rows={14}
            spellCheck={false}
            className="bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-sm font-mono focus:outline-none focus:border-emerald-700 transition resize-none text-emerald-300 leading-relaxed"
          />
        </div>

        {/* Preview do formulário gerado */}
        {inputSchema.length > 0 && (
          <div className="flex flex-col gap-3 border border-zinc-800 rounded-xl p-4">
            <p className="text-xs uppercase tracking-widest text-zinc-500">Preview do formulário gerado</p>
            <div className="flex flex-col gap-3">
              {inputSchema.map(field => (
                <div key={field.name} className="flex flex-col gap-1">
                  <label className="text-xs text-zinc-400 capitalize">{field.label}</label>
                  {field.type === 'file' ? (
                    <div className="border border-dashed border-zinc-700 rounded-lg px-4 py-3 text-xs text-zinc-600">
                      Upload de arquivo
                    </div>
                  ) : field.type.startsWith('select:') ? (
                    <div className="bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-zinc-500">
                      Opções: {field.type.replace('select:', '').split('|').join(', ')}
                    </div>
                  ) : (
                    <div className="bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-zinc-500">
                      {field.type === 'float' || field.type === 'number' ? 'Número' : 'Texto'}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {error && <p className="text-red-400 text-xs">{error}</p>}

        <button
          type="submit"
          disabled={!name || !code || !clusterId || loading}
          className="bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-black font-semibold py-3 rounded-xl transition"
        >
          {loading ? 'Criando...' : 'Deploy application 🍄'}
        </button>
      </form>
    </div>
  )
}

export default function CreateApplicationPage() {
  return (
    <main className="min-h-screen text-white flex flex-col pb-24" style={{ background: 'radial-gradient(ellipse at 50% 30%, #052e16 0%, #000000 70%)' }}>
      <nav className="flex items-center justify-between px-6 py-5 border-b border-zinc-900">
        <span className="text-lg font-bold tracking-tight">🍄 fungi</span>
      </nav>
      <Suspense fallback={<div className="flex-1 flex items-center justify-center text-zinc-600">Carregando...</div>}>
        <CreateApplicationForm />
      </Suspense>
      <BottomNav />
    </main>
  )
}
