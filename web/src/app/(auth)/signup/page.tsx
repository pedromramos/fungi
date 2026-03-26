'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

const BIOMES = [
  { value: 'tropical', label: '🌴 Tropical', regions: ['Brazil', 'SE Asia', 'Central Africa'] },
  { value: 'temperate', label: '🌲 Temperate', regions: ['Europe', 'USA', 'South Brazil'] },
  { value: 'arid', label: '🌵 Arid', regions: ['Middle East', 'North Africa'] },
  { value: 'boreal', label: '❄️ Boreal', regions: ['Canada', 'Russia', 'Scandinavia'] },
  { value: 'oceanic', label: '🌊 Oceanic', regions: ['Islands', 'Coastal regions'] },
  { value: 'alpine', label: '🏔️ Alpine', regions: ['Mountains'] },
]

export default function SignupPage() {
  const router = useRouter()
  const [step, setStep] = useState<'account' | 'biome'>('account')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [username, setUsername] = useState('')
  const [biome, setBiome] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleAccount(e: React.FormEvent) {
    e.preventDefault()
    setStep('biome')
  }

  async function handleSignup() {
    setLoading(true)
    setError('')
    const supabase = createClient()

    const { data, error: signUpError } = await supabase.auth.signUp({ email, password })
    if (signUpError || !data.user) {
      setError(signUpError?.message || 'Error creating account')
      setLoading(false)
      return
    }

    const { error: profileError } = await supabase.from('profiles').insert({
      id: data.user.id,
      username,
      biome,
      region: BIOMES.find(b => b.value === biome)?.regions[0] || '',
    })

    if (profileError) {
      setError(profileError.message)
      setLoading(false)
      return
    }

    // Cria cogumelo inicial
    await supabase.from('mushrooms').insert({
      user_id: data.user.id,
      seed: data.user.id,
      biome,
      size: 1.0,
      health: 1.0,
    })

    router.push('/dashboard')
    router.refresh()
  }

  return (
    <div className="flex flex-col gap-6">
      {step === 'account' ? (
        <>
          <div className="text-center">
            <h1 className="text-2xl font-bold">Join the network</h1>
            <p className="text-zinc-500 text-sm mt-1">Create your account and grow your mushroom</p>
          </div>

          <form onSubmit={handleAccount} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-sm text-zinc-400">Username</label>
              <input
                type="text"
                value={username}
                onChange={e => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))}
                required
                minLength={3}
                className="bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-700 transition"
                placeholder="your_username"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-sm text-zinc-400">Email</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                className="bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-700 transition"
                placeholder="you@example.com"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-sm text-zinc-400">Password</label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
                minLength={8}
                className="bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-700 transition"
                placeholder="••••••••"
              />
            </div>
            <button
              type="submit"
              className="bg-emerald-500 hover:bg-emerald-400 text-black font-semibold py-3 rounded-xl transition text-sm"
            >
              Continue →
            </button>
          </form>
        </>
      ) : (
        <>
          <div className="text-center">
            <h1 className="text-2xl font-bold">Choose your biome</h1>
            <p className="text-zinc-500 text-sm mt-1">Your mushroom species depends on where you are in the world</p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {BIOMES.map(b => (
              <button
                key={b.value}
                onClick={() => setBiome(b.value)}
                className={`border rounded-xl p-3 text-left transition flex flex-col gap-1 ${
                  biome === b.value
                    ? 'border-emerald-500 bg-emerald-950/30'
                    : 'border-zinc-800 hover:border-zinc-600'
                }`}
              >
                <span className="text-xl">{b.label.split(' ')[0]}</span>
                <span className="text-xs font-medium">{b.label.split(' ').slice(1).join(' ')}</span>
              </button>
            ))}
          </div>

          {error && <p className="text-red-400 text-xs">{error}</p>}

          <button
            onClick={handleSignup}
            disabled={!biome || loading}
            className="bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-black font-semibold py-3 rounded-xl transition text-sm"
          >
            {loading ? 'Growing your mushroom...' : 'Grow my mushroom 🍄'}
          </button>

          <button onClick={() => setStep('account')} className="text-zinc-600 text-xs text-center hover:text-zinc-400 transition">
            ← Back
          </button>
        </>
      )}

      {step === 'account' && (
        <p className="text-center text-zinc-500 text-sm">
          Already have an account?{' '}
          <Link href="/login" className="text-emerald-400 hover:text-emerald-300 transition">
            Sign in
          </Link>
        </p>
      )}
    </div>
  )
}
