import Link from 'next/link'
import GlobeWrapper from '@/components/GlobeWrapper'
import StarsBg from '@/components/StarsBg'
import LogoutButton from '@/components/LogoutButton'
import { createClient } from '@/lib/supabase/server'
import type { MushroomData, FilamentData } from '@/components/MyceliumGlobe'
import { BIOME_COLORS } from '@/components/MyceliumGlobe'

// --- biome positioning helpers ---

type BiomeRange = { latMin: number; latMax: number; lngMin: number; lngMax: number }

const BIOME_RANGES: Record<string, BiomeRange> = {
  tropical:  { latMin: -35, latMax:  25, lngMin:  -82, lngMax: 125 },  // inclui todo o Brasil
  temperate: { latMin:  28, latMax:  62, lngMin: -125, lngMax: 155 },
  arid:      { latMin:  12, latMax:  38, lngMin:  -20, lngMax:  65 },
  boreal:    { latMin:  52, latMax:  72, lngMin: -160, lngMax: 160 },
  oceanic:   { latMin: -55, latMax:  65, lngMin: -180, lngMax: 180 },
  alpine:    { latMin:  22, latMax:  52, lngMin:  -82, lngMax: 105 },
}

// Regiões com lat/lng fixo — se profile.region bater, posiciona com precisão
const REGION_ANCHORS: Record<string, { lat: number; lng: number; spread: number }> = {
  'Brazil':           { lat: -15, lng: -52, spread: 12 },
  'SE Asia':          { lat:  12, lng: 108, spread: 10 },
  'Central Africa':   { lat:   2, lng:  22, spread: 10 },
  'Europe':           { lat:  50, lng:  15, spread: 12 },
  'USA':              { lat:  38, lng: -96, spread: 12 },
  'South Brazil':     { lat: -27, lng: -51, spread:  6 },
  'Middle East':      { lat:  28, lng:  46, spread:  8 },
  'North Africa':     { lat:  25, lng:  18, spread: 10 },
  'Canada':           { lat:  57, lng: -97, spread: 10 },
  'Russia':           { lat:  62, lng:  90, spread: 15 },
  'Scandinavia':      { lat:  62, lng:  16, spread:  6 },
  'Islands':          { lat:  20, lng: 150, spread: 20 },
  'Coastal regions':  { lat:  45, lng:   0, spread: 20 },
  'Mountains':        { lat:  35, lng:  80, spread: 15 },
}

const DEFAULT_RANGE: BiomeRange = { latMin: -60, latMax: 60, lngMin: -180, lngMax: 180 }

function hashFraction(str: string, salt: string): number {
  let h = 2166136261
  const s = str + salt
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return ((h >>> 0) % 100000) / 100000
}

function biomeToLatLng(biome: string, seed: string, region?: string): { lat: number; lng: number } {
  // Anchor por região se disponível
  const anchor = region ? REGION_ANCHORS[region] : undefined
  if (anchor) {
    const spread = anchor.spread
    const lat = anchor.lat + (hashFraction(seed, 'lat') - 0.5) * spread
    const lng = anchor.lng + (hashFraction(seed, 'lng') - 0.5) * spread
    return { lat, lng }
  }
  // Fallback: posiciona pelo bioma
  const range = BIOME_RANGES[biome] ?? DEFAULT_RANGE
  const lat = range.latMin + hashFraction(seed, 'lat') * (range.latMax - range.latMin)
  const lng = range.lngMin + hashFraction(seed, 'lng') * (range.lngMax - range.lngMin)
  return { lat, lng }
}

// --- page ---

export default async function Home() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  const isLoggedIn = !!user

  // Fetch mushrooms with profile username + region
  const { data: rawMushrooms } = await supabase
    .from('mushrooms')
    .select('id, user_id, biome, seed, profiles(username, region)')
    .eq('is_fossil', false)
    .limit(50)

  // Fetch online nodes
  const { data: onlineNodes } = await supabase
    .from('nodes')
    .select('user_id, cluster_id, status')
    .eq('status', 'online')

  // Fetch cluster memberships
  const { data: memberships } = await supabase
    .from('cluster_members')
    .select('cluster_id, user_id')

  // --- build lookup sets ---

  const onlineUserIds = new Set<string>(
    (onlineNodes ?? []).map((n: { user_id: string }) => n.user_id)
  )

  // cluster_id → set of user_ids in that cluster
  const clusterMembers = new Map<string, string[]>()
  for (const m of memberships ?? []) {
    const entry = clusterMembers.get(m.cluster_id) ?? []
    entry.push(m.user_id)
    clusterMembers.set(m.cluster_id, entry)
  }

  // user_id → first cluster_id (a user might be in several clusters; take the first)
  const userCluster = new Map<string, string>()
  for (const [clusterId, members] of clusterMembers.entries()) {
    for (const uid of members) {
      if (!userCluster.has(uid)) userCluster.set(uid, clusterId)
    }
  }

  // cluster_id → true if any node in that cluster is 'online' (busy check simplified)
  const activeClusterIds = new Set<string>(
    (onlineNodes ?? []).map((n: { cluster_id: string }) => n.cluster_id).filter(Boolean)
  )

  // --- map mushrooms to MushroomData ---

  const mushroomsData: MushroomData[] = (rawMushrooms ?? []).map((m: {
    id: string
    user_id: string
    biome: string
    seed: string
    profiles: { username: string; region?: string } | null
  }) => {
    const region = m.profiles?.region ?? undefined
    const { lat, lng } = biomeToLatLng(m.biome ?? 'temperate', m.seed ?? m.id, region)
    const clusterId = userCluster.get(m.user_id)
    return {
      id: m.id,
      lat,
      lng,
      active: onlineUserIds.has(m.user_id),
      color: BIOME_COLORS[m.biome] ?? '#4ade80',
      clusterId,
      username: m.profiles?.username,
    }
  })

  // --- build filaments from cluster memberships ---

  // mushroom_id lookup by user_id (first mushroom per user)
  const mushroomByUser = new Map<string, string>()
  for (const raw of rawMushrooms ?? []) {
    if (!mushroomByUser.has(raw.user_id)) mushroomByUser.set(raw.user_id, raw.id)
  }

  const filamentsData: FilamentData[] = []
  for (const [clusterId, members] of clusterMembers.entries()) {
    if (members.length < 2) continue
    const clusterActive = activeClusterIds.has(clusterId)
    // Connect consecutive pairs (not all-to-all) to avoid overload
    for (let i = 0; i < members.length - 1; i++) {
      const fromMushroomId = mushroomByUser.get(members[i])
      const toMushroomId   = mushroomByUser.get(members[i + 1])
      if (fromMushroomId && toMushroomId) {
        filamentsData.push({ fromId: fromMushroomId, toId: toMushroomId, active: clusterActive })
      }
    }
  }

  // quando deslogado, globe usa DEMO_MUSHROOMS (passa arrays vazios)
  const globeMushrooms = isLoggedIn ? mushroomsData : []
  const globeFilaments = isLoggedIn ? filamentsData : []

  return (
    <main className="relative min-h-screen text-white flex flex-col" style={{ background: 'transparent' }}>
      <StarsBg />

      {/* conteúdo acima das stars */}
      <div className="relative z-10 flex flex-col min-h-screen">

      {/* Nav */}
      <nav className="flex items-center justify-between px-8 py-6">
        <span className="text-xl font-bold tracking-tight">🍄 fungi</span>
        <div className="flex gap-4">
          {isLoggedIn ? (
            <>
              <LogoutButton />
              <Link
                href="/dashboard"
                className="text-sm bg-emerald-500 hover:bg-emerald-400 text-black px-4 py-2 rounded-full transition font-medium"
              >
                My network
              </Link>
            </>
          ) : (
            <>
              <Link href="/login" className="text-sm text-zinc-400 hover:text-white transition">
                Sign in
              </Link>
              <Link
                href="/signup"
                className="text-sm bg-white text-black px-4 py-2 rounded-full hover:bg-zinc-200 transition font-medium"
              >
                Join the network
              </Link>
            </>
          )}
        </div>
      </nav>

      {/* Hero */}
      <section className="flex-1 flex flex-col items-center justify-center text-center px-4 gap-8 py-16">
        <div className="w-72 h-72 sm:w-96 sm:h-96">
          <GlobeWrapper mushrooms={globeMushrooms} filaments={globeFilaments} />
        </div>

        {!isLoggedIn && (
          <p className="text-xs text-zinc-600 -mt-4">demo network — join to appear on the globe</p>
        )}

        <div className="max-w-xl flex flex-col gap-4">
          <h1 className="text-4xl sm:text-5xl font-bold leading-tight">
            Your hardware.<br />Your cluster.<br />Your network.
          </h1>
          <p className="text-zinc-400 text-lg">
            Connect your idle devices to a living network of AI clusters.
            Watch your mushroom grow as you contribute.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          {isLoggedIn ? (
            <>
              <Link
                href="/dashboard"
                className="bg-emerald-500 hover:bg-emerald-400 text-black font-semibold px-8 py-3 rounded-full transition"
              >
                Open my network →
              </Link>
              <Link
                href="/explore"
                className="border border-zinc-700 hover:border-zinc-500 text-zinc-300 px-8 py-3 rounded-full transition"
              >
                Explore clusters
              </Link>
            </>
          ) : (
            <>
              <Link
                href="/signup"
                className="bg-emerald-500 hover:bg-emerald-400 text-black font-semibold px-8 py-3 rounded-full transition"
              >
                Grow your mushroom →
              </Link>
              <Link
                href="/explore"
                className="border border-zinc-700 hover:border-zinc-500 text-zinc-300 px-8 py-3 rounded-full transition"
              >
                Explore clusters
              </Link>
            </>
          )}
        </div>
      </section>

      {/* How it works */}
      <section className="px-8 py-16 max-w-4xl mx-auto w-full">
        <h2 className="text-zinc-500 text-sm uppercase tracking-widest mb-10 text-center">How it works</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
          {[
            { icon: '📱', title: 'Connect your device', desc: 'Register your smartphone or old PC as a node. Any hardware counts.' },
            { icon: '🌐', title: 'Join a cluster', desc: 'Find communities working on causes you believe in. LLMs in Portuguese. Privacy. Homelab.' },
            { icon: '🍄', title: 'Watch it grow', desc: 'Your mushroom grows as you contribute. The more you give, the bigger your place in the network.' },
          ].map(({ icon, title, desc }) => (
            <div key={title} className="flex flex-col gap-3">
              <span className="text-3xl">{icon}</span>
              <h3 className="font-semibold">{title}</h3>
              <p className="text-zinc-500 text-sm leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Founder clusters */}
      <section className="px-8 pb-16 max-w-4xl mx-auto w-full">
        <h2 className="text-zinc-500 text-sm uppercase tracking-widest mb-6 text-center">Active clusters</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { emoji: '🇧🇷', name: 'LLM em Português', desc: 'Building AI infrastructure for the Portuguese-speaking world.' },
            { emoji: '🔒', name: 'Privacy-First AI', desc: 'No cloud. Ever. Your data stays on your hardware.' },
            { emoji: '🏠', name: 'Homelab Collective', desc: 'Turning idle hardware into real processing power.' },
          ].map(({ emoji, name, desc }) => (
            <div
              key={name}
              className="border border-zinc-800 rounded-xl p-5 hover:border-emerald-900 transition flex flex-col gap-2"
            >
              <span className="text-2xl">{emoji}</span>
              <span className="font-medium text-sm">{name}</span>
              <span className="text-zinc-500 text-xs leading-relaxed">{desc}</span>
            </div>
          ))}
        </div>
      </section>

      <footer className="text-center text-zinc-700 text-xs pb-8">
        fungi — the wood wide web
      </footer>

      </div>{/* /z-10 */}
    </main>
  )
}
