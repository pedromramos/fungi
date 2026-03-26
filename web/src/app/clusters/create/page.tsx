'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import BottomNav from '@/components/BottomNav'

const CAUSES = [
  { value: 'language', label: 'Language & Culture', emoji: '🇧🇷', desc: 'Build AI for specific languages and communities' },
  { value: 'privacy', label: 'Privacy-First', emoji: '🔒', desc: 'No cloud. Local inference only.' },
  { value: 'homelab', label: 'Homelab', emoji: '🏠', desc: 'Turn idle hardware into real compute' },
  { value: 'climate', label: 'Climate & Science', emoji: '🌍', desc: 'Research, modeling, environmental data' },
  { value: 'science', label: 'Open Science', emoji: '🔬', desc: 'Accelerate research with distributed inference' },
  { value: 'creative', label: 'Creative AI', emoji: '🎨', desc: 'Generative art, music, storytelling' },
]

function slugify(text: string) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
}

export default function CreateClusterPage() {
  const router = useRouter()
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [cause, setCause] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const slug = slugify(name)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      router.push('/login')
      return
    }

    const { data: cluster, error: err } = await supabase
      .from('clusters')
      .insert({
        name,
        slug,
        description,
        cause,
        owner_id: user.id,
        is_public: true,
        is_founder: false,
        member_count: 1,
      })
      .select()
      .single()

    if (err) {
      setError(err.message)
      setLoading(false)
      return
    }

    // Auto-join as creator
    await supabase.from('cluster_members').insert({
      cluster_id: cluster.id,
      user_id: user.id,
    })

    router.push(`/c/${cluster.slug}`)
  }

  return (
    <main className="min-h-screen text-white flex flex-col pb-24" style={{ background: 'radial-gradient(ellipse at 50% 30%, #052e16 0%, #000000 70%)' }}>
      <nav className="flex items-center justify-between px-6 py-5 border-b border-zinc-900">
        <span className="text-lg font-bold tracking-tight">🍄 fungi</span>
      </nav>

      <div className="max-w-lg mx-auto px-6 py-8 w-full flex flex-col gap-8">
        <div>
          <h1 className="text-3xl font-bold">New cluster</h1>
          <p className="text-zinc-500 mt-2">Grow a new mycelium network around your cause.</p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-6">

          {/* Name */}
          <div className="flex flex-col gap-1.5">
            <label className="text-sm text-zinc-400">Cluster name</label>
            <input
              value={name}
              onChange={e => setName(e.target.value)}
              required
              placeholder="e.g. LLM em Português"
              className="bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-700 transition"
            />
            {slug && (
              <p className="text-xs text-zinc-600">fungi.network/c/{slug}</p>
            )}
          </div>

          {/* Description */}
          <div className="flex flex-col gap-1.5">
            <label className="text-sm text-zinc-400">Description</label>
            <textarea
              value={description}
              onChange={e => setDescription(e.target.value)}
              rows={3}
              placeholder="What are you building? Who is it for?"
              className="bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-700 transition resize-none"
            />
          </div>

          {/* Cause */}
          <div className="flex flex-col gap-3">
            <label className="text-sm text-zinc-400">Cause</label>
            <div className="grid grid-cols-2 gap-2">
              {CAUSES.map(c => (
                <button
                  key={c.value}
                  type="button"
                  onClick={() => setCause(c.value)}
                  className={`border rounded-xl p-3 text-left transition flex items-start gap-2 ${
                    cause === c.value
                      ? 'border-emerald-500 bg-emerald-950/30'
                      : 'border-zinc-800 hover:border-zinc-600'
                  }`}
                >
                  <span className="text-xl mt-0.5">{c.emoji}</span>
                  <div>
                    <p className="text-xs font-medium">{c.label}</p>
                    <p className="text-zinc-600 text-xs mt-0.5 leading-tight">{c.desc}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {error && <p className="text-red-400 text-xs">{error}</p>}

          <button
            type="submit"
            disabled={!name || !cause || loading}
            className="bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-black font-semibold py-3 rounded-xl transition"
          >
            {loading ? 'Creating...' : 'Plant the cluster 🍄'}
          </button>
        </form>
      </div>
      <BottomNav />
    </main>
  )
}
