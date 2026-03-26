'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import BottomNav from '@/components/BottomNav'

const MODELS = [
  { value: 'tinyllama', label: 'TinyLlama 1.1B', ram: '2GB', desc: 'Any device' },
  { value: 'phi3-mini', label: 'Phi-3 Mini 3.8B', ram: '4GB', desc: 'Mid-range' },
  { value: 'llama3.2', label: 'Llama 3.2 3B', ram: '4GB', desc: 'Mid-range' },
  { value: 'mistral-7b', label: 'Mistral 7B', ram: '8GB', desc: 'Good hardware' },
  { value: 'llama3.1-8b', label: 'Llama 3.1 8B', ram: '10GB', desc: 'Good hardware' },
]

export default function AddNodePage() {
  const router = useRouter()
  const [deviceName, setDeviceName] = useState('')
  const [cpu, setCpu] = useState('')
  const [ram, setRam] = useState('')
  const [model, setModel] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // cluster_id from query param
  const clusterId = typeof window !== 'undefined'
    ? new URLSearchParams(window.location.search).get('cluster')
    : null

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

    const { error } = await supabase.from('nodes').insert({
      user_id: user.id,
      device_name: deviceName,
      cpu,
      ram_gb: parseInt(ram) || null,
      model,
      status: 'offline',
      ...(clusterId ? { cluster_id: clusterId } : {}),
    })

    if (error) {
      setError(error.message)
      setLoading(false)
      return
    }

    router.push('/dashboard')
    router.refresh()
  }

  const ramInt = parseInt(ram) || 0
  const suggestedModels = MODELS.filter(m => {
    const modelRam = parseInt(m.ram)
    return ramInt === 0 || modelRam <= ramInt
  })

  return (
    <main className="min-h-screen text-white flex flex-col pb-24" style={{ background: 'radial-gradient(ellipse at 50% 30%, #052e16 0%, #000000 70%)' }}>
      <nav className="flex items-center justify-between px-6 py-5 border-b border-zinc-900">
        <span className="text-lg font-bold tracking-tight">🍄 fungi</span>
      </nav>

      <div className="max-w-lg mx-auto px-6 py-8 w-full flex flex-col gap-8">
        <div>
          <h1 className="text-3xl font-bold">Connect a device</h1>
          <p className="text-zinc-500 mt-2">Add your hardware to the Fungi network.</p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-6">
          {/* Device info */}
          <div className="flex flex-col gap-4">
            <h2 className="text-sm uppercase tracking-widest text-zinc-500">Device</h2>

            <div className="flex flex-col gap-1.5">
              <label className="text-sm text-zinc-400">Device name</label>
              <input
                value={deviceName}
                onChange={e => setDeviceName(e.target.value)}
                required
                placeholder="e.g. My old laptop, Xiaomi Redmi 9"
                className="bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-700 transition"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <label className="text-sm text-zinc-400">CPU</label>
                <input
                  value={cpu}
                  onChange={e => setCpu(e.target.value)}
                  placeholder="e.g. Snapdragon 665"
                  className="bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-700 transition"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-sm text-zinc-400">RAM (GB)</label>
                <input
                  type="number"
                  value={ram}
                  onChange={e => setRam(e.target.value)}
                  placeholder="e.g. 4"
                  min="1"
                  max="256"
                  className="bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-700 transition"
                />
              </div>
            </div>
          </div>

          {/* Model selection */}
          <div className="flex flex-col gap-4">
            <h2 className="text-sm uppercase tracking-widest text-zinc-500">
              AI Model {ramInt > 0 && <span className="text-emerald-600 normal-case">— suggested for {ram}GB RAM</span>}
            </h2>

            <div className="flex flex-col gap-2">
              {(ramInt > 0 ? suggestedModels : MODELS).map(m => (
                <button
                  key={m.value}
                  type="button"
                  onClick={() => setModel(m.value)}
                  className={`border rounded-xl p-4 text-left transition flex items-center justify-between ${
                    model === m.value
                      ? 'border-emerald-500 bg-emerald-950/30'
                      : 'border-zinc-800 hover:border-zinc-600'
                  }`}
                >
                  <div>
                    <p className="text-sm font-medium">{m.label}</p>
                    <p className="text-xs text-zinc-500 mt-0.5">{m.desc}</p>
                  </div>
                  <span className="text-xs text-zinc-600 border border-zinc-800 px-2 py-1 rounded-full">{m.ram}</span>
                </button>
              ))}
            </div>
          </div>

          {error && <p className="text-red-400 text-xs">{error}</p>}

          <button
            type="submit"
            disabled={!deviceName || !model || loading}
            className="bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-black font-semibold py-3 rounded-xl transition"
          >
            {loading ? 'Connecting...' : 'Connect device 🍄'}
          </button>
        </form>
      </div>
      <BottomNav />
    </main>
  )
}
