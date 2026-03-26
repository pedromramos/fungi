'use client'

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import BottomNav from '@/components/BottomNav'

const RUNTIMES = [
  { value: 'python',  label: 'Python',  emoji: '🐍', desc: 'Função Python genérica' },
  { value: 'pytorch', label: 'PyTorch', emoji: '🔥', desc: 'ML/deep learning com torch' },
  { value: 'llm',     label: 'LLM',     emoji: '🤖', desc: 'Inferência via Ollama' },
]

function parseInputSchema(code: string) {
  const match = code.match(/^#\s*INPUT:\s*(.+)$/m)
  if (!match) return []
  return match[1].split(',').map(part => {
    const [name, type] = part.trim().split('=')
    return { name: name.trim(), type: (type || 'text').trim(), label: name.trim() }
  })
}

export default function EditApplicationPage() {
  const router = useRouter()
  const params = useParams()
  const id = params.id as string

  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [runtime, setRuntime] = useState('python')
  const [code, setCode] = useState('')
  const [isPublic, setIsPublic] = useState(false)
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(true)
  const [error, setError] = useState('')

  const inputSchema = parseInputSchema(code)

  useEffect(() => {
    async function load() {
      const supabase = createClient()
      const { data } = await supabase
        .from('applications')
        .select('*')
        .eq('id', id)
        .single()

      if (!data) { router.push('/dashboard'); return }

      setName(data.name)
      setDescription(data.description || '')
      setRuntime(data.runtime)
      setCode(data.code)
      setIsPublic(data.is_public)
      setFetching(false)
    }
    load()
  }, [id, router])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const supabase = createClient()
    const { error: err } = await supabase
      .from('applications')
      .update({
        name,
        description,
        runtime,
        code,
        input_schema: inputSchema,
        is_public: isPublic,
      })
      .eq('id', id)

    if (err) { setError(err.message); setLoading(false); return }

    router.push(`/applications/${id}`)
  }

  async function handleDelete() {
    if (!confirm('Deletar esta application? Esta ação é irreversível.')) return
    const supabase = createClient()
    await supabase.from('applications').delete().eq('id', id)
    router.push('/dashboard')
  }

  if (fetching) {
    return (
      <main className="min-h-screen text-white flex items-center justify-center" style={{ background: 'radial-gradient(ellipse at 50% 30%, #052e16 0%, #000000 70%)' }}>
        <p className="text-zinc-500 text-sm">Carregando...</p>
      </main>
    )
  }

  return (
    <main className="min-h-screen text-white flex flex-col pb-24" style={{ background: 'radial-gradient(ellipse at 50% 30%, #052e16 0%, #000000 70%)' }}>
      <nav className="flex items-center justify-between px-6 py-5 border-b border-zinc-900">
        <span className="text-lg font-bold tracking-tight">🍄 fungi</span>
        <button
          onClick={() => router.push(`/applications/${id}`)}
          className="text-sm text-zinc-400 hover:text-white transition"
        >
          ← Cancelar
        </button>
      </nav>

      <div className="max-w-2xl mx-auto px-6 py-8 w-full flex flex-col gap-8">
        <div>
          <h1 className="text-2xl font-bold">Editar application</h1>
          <p className="text-zinc-500 mt-1 text-sm">Alterações entram em vigor imediatamente.</p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-6">

          <div className="flex flex-col gap-1.5">
            <label className="text-sm text-zinc-400">Nome</label>
            <input
              value={name}
              onChange={e => setName(e.target.value)}
              required
              className="bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-700 transition"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm text-zinc-400">Descrição</label>
            <input
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="Opcional"
              className="bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-700 transition"
            />
          </div>

          <div className="flex flex-col gap-3">
            <label className="text-sm text-zinc-400">Runtime</label>
            <div className="grid grid-cols-3 gap-2">
              {RUNTIMES.map(r => (
                <button
                  key={r.value}
                  type="button"
                  onClick={() => setRuntime(r.value)}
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

          {inputSchema.length > 0 && (
            <div className="flex flex-col gap-3 border border-zinc-800 rounded-xl p-4">
              <p className="text-xs uppercase tracking-widest text-zinc-500">Preview do formulário</p>
              <div className="flex flex-wrap gap-2">
                {inputSchema.map(field => (
                  <span key={field.name} className="text-xs border border-zinc-700 px-2 py-1 rounded-full text-zinc-400">
                    {field.name} <span className="text-zinc-600">({field.type})</span>
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Acesso público */}
          <label className="flex items-center gap-3 cursor-pointer">
            <div
              onClick={() => setIsPublic(v => !v)}
              className={`w-10 h-6 rounded-full transition relative ${isPublic ? 'bg-emerald-500' : 'bg-zinc-700'}`}
            >
              <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${isPublic ? 'left-5' : 'left-1'}`} />
            </div>
            <div>
              <p className="text-sm font-medium">Acesso público</p>
              <p className="text-xs text-zinc-600">Qualquer membro do cluster pode usar</p>
            </div>
          </label>

          {error && <p className="text-red-400 text-xs">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-black font-semibold py-3 rounded-xl transition"
          >
            {loading ? 'Salvando...' : 'Salvar alterações'}
          </button>
        </form>

        <div className="border-t border-zinc-900 pt-6">
          <button
            onClick={handleDelete}
            className="text-red-500 hover:text-red-400 text-sm transition"
          >
            Deletar application
          </button>
        </div>
      </div>

      <BottomNav />
    </main>
  )
}
