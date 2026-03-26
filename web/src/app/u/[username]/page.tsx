import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import CopyLink from './CopyLink'
import BottomNav from '@/components/BottomNav'
import GlobeWrapper from '@/components/GlobeWrapper'

const BIOME_EMOJI: Record<string, string> = {
  tropical: '🌴', temperate: '🌲', arid: '🌵',
  boreal: '❄️', oceanic: '🌊', alpine: '🏔️',
}

const BIOME_COLOR: Record<string, string> = {
  tropical: '#4ade80', temperate: '#86efac', arid: '#fbbf24',
  boreal: '#93c5fd', oceanic: '#67e8f9', alpine: '#c4b5fd',
}

export default async function ProfilePage({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params
  const supabase = await createClient()

  const { data: profile } = await supabase
    .from('profiles')
    .select('*, mushrooms(*), cluster_members(clusters(*))')
    .eq('username', username)
    .single()

  if (!profile) notFound()

  const mushroom = profile.mushrooms?.[0]
  const clusters = profile.cluster_members?.map((m: any) => m.clusters).filter(Boolean) || []
  const biome = mushroom?.biome || 'temperate'
  const color = BIOME_COLOR[biome] || '#4ade80'

  const { data: nodes } = await supabase
    .from('nodes')
    .select('*')
    .eq('user_id', profile.id)

  const { data: { user } } = await supabase.auth.getUser()

  return (
    <main className="min-h-screen text-white flex flex-col pb-24" style={{ background: 'radial-gradient(ellipse at 50% 20%, #052e16 0%, #000000 65%)' }}>
      <nav className="flex items-center justify-between px-6 py-5 border-b border-zinc-900">
        <span className="text-lg font-bold tracking-tight">🍄 fungi</span>
        {!user && (
          <Link href="/signup" className="text-sm bg-white text-black px-4 py-2 rounded-full font-medium">Join</Link>
        )}
      </nav>

      <div className="max-w-2xl mx-auto px-8 py-12 w-full flex flex-col gap-10">

        {/* Header do perfil */}
        <div className="flex flex-col items-center text-center gap-4">
          {/* Mini globe do cogumelo */}
          <div className="w-40 h-40">
            <GlobeWrapper />
          </div>

          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2 justify-center">
              <h1 className="text-2xl font-bold">{profile.username}</h1>
              <span className="text-xl">{BIOME_EMOJI[biome]}</span>
            </div>
            <p className="text-zinc-500 text-sm capitalize">{biome} biome</p>
            {profile.bio && <p className="text-zinc-400 text-sm mt-1">{profile.bio}</p>}
          </div>

          {/* Stats */}
          <div className="flex gap-8 border border-zinc-800 rounded-2xl px-8 py-4">
            <div className="flex flex-col items-center gap-1">
              <span className="text-xl font-bold">{clusters.length}</span>
              <span className="text-zinc-600 text-xs">clusters</span>
            </div>
            <div className="w-px bg-zinc-800" />
            <div className="flex flex-col items-center gap-1">
              <span className="text-xl font-bold">{nodes?.length || 0}</span>
              <span className="text-zinc-600 text-xs">nodes</span>
            </div>
            <div className="w-px bg-zinc-800" />
            <div className="flex flex-col items-center gap-1">
              <span className="text-xl font-bold">0</span>
              <span className="text-zinc-600 text-xs">inferences</span>
            </div>
          </div>
        </div>

        {/* Clusters */}
        {clusters.length > 0 && (
          <section className="flex flex-col gap-4">
            <h2 className="text-xs uppercase tracking-widest text-zinc-500">Clusters</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {clusters.map((cluster: any) => (
                <Link
                  key={cluster.id}
                  href={`/c/${cluster.slug}`}
                  className="border border-zinc-800 rounded-xl p-4 hover:border-emerald-900 transition flex items-center gap-3"
                >
                  <span className="text-xl">{cluster.name.split(' ')[0]}</span>
                  <div>
                    <p className="text-sm font-medium">{cluster.name}</p>
                    <p className="text-zinc-600 text-xs">{cluster.member_count} members</p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Nodes */}
        {nodes && nodes.length > 0 && (
          <section className="flex flex-col gap-4">
            <h2 className="text-xs uppercase tracking-widest text-zinc-500">Nodes</h2>
            <div className="flex flex-col gap-2">
              {nodes.map((node: any) => (
                <div key={node.id} className="border border-zinc-800 rounded-xl p-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`w-2 h-2 rounded-full ${
                      node.status === 'online' ? 'bg-emerald-400' :
                      node.status === 'busy' ? 'bg-yellow-400' : 'bg-zinc-600'
                    }`} />
                    <div>
                      <p className="text-sm font-medium">{node.device_name}</p>
                      <p className="text-zinc-600 text-xs">{node.cpu} · {node.ram_gb}GB RAM</p>
                    </div>
                  </div>
                  <span className="text-xs text-zinc-600 border border-zinc-800 px-2 py-1 rounded-full">
                    {node.model}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Share */}
        <div className="border border-zinc-800 border-dashed rounded-xl p-4 flex items-center justify-between">
          <p className="text-zinc-500 text-sm">fungi.network/u/{profile.username}</p>
          <CopyLink username={profile.username} />
        </div>

      </div>

      {user && <BottomNav username={user.email} />}
    </main>
  )
}
