import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import BottomNav from '@/components/BottomNav'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const [{ data: profile }, { data: nodes }] = await Promise.all([
    supabase.from('profiles').select('*, mushrooms(*), cluster_members(cluster_id, clusters(*))').eq('id', user.id).single(),
    supabase.from('nodes').select('*').eq('user_id', user.id).order('created_at', { ascending: false }),
  ])

  const mushroom = profile?.mushrooms?.[0]
  const clusters = profile?.cluster_members?.map((m: any) => m.clusters) || []

  const biomeEmoji: Record<string, string> = {
    tropical: '🌴', temperate: '🌲', arid: '🌵',
    boreal: '❄️', oceanic: '🌊', alpine: '🏔️',
  }

  return (
    <main className="min-h-screen bg-black text-white pb-24">
      {/* Nav */}
      <nav className="flex items-center justify-between px-6 py-5 border-b border-zinc-900">
        <span className="text-lg font-bold tracking-tight">🍄 fungi</span>
        <Link href={`/u/${profile?.username}`} className="w-8 h-8 rounded-full bg-emerald-950 border border-emerald-900 flex items-center justify-center text-sm">
          {profile?.username?.[0]?.toUpperCase() || '?'}
        </Link>
      </nav>

      <div className="max-w-4xl mx-auto px-6 py-8 flex flex-col gap-10">

        {/* Seu cogumelo */}
        <section className="flex flex-col sm:flex-row gap-8 items-start sm:items-center">
          <div className="w-32 h-32 rounded-full bg-emerald-950/40 border border-emerald-900/60 flex items-center justify-center relative overflow-hidden shrink-0">
            <div className="absolute inset-0 animate-pulse bg-emerald-500/5" />
            <span className="text-5xl relative z-10">🍄</span>
          </div>
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold">{profile?.username}</h1>
              {mushroom?.biome && (
                <span className="text-lg">{biomeEmoji[mushroom.biome]}</span>
              )}
            </div>
            <p className="text-zinc-500 text-sm">
              {mushroom?.biome
                ? `${mushroom.biome.charAt(0).toUpperCase() + mushroom.biome.slice(1)} biome · Your mushroom is growing`
                : 'Your mushroom is waiting to grow'}
            </p>
            <div className="flex gap-4 mt-1">
              <div className="flex flex-col">
                <span className="text-lg font-bold">{clusters.length}</span>
                <span className="text-zinc-600 text-xs">clusters</span>
              </div>
              <div className="flex flex-col">
                <span className="text-lg font-bold">{nodes?.length || 0}</span>
                <span className="text-zinc-600 text-xs">nodes</span>
              </div>
              <div className="flex flex-col">
                <span className="text-lg font-bold">0</span>
                <span className="text-zinc-600 text-xs">inferences</span>
              </div>
            </div>
          </div>
        </section>

        {/* Seus clusters */}
        <section className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm uppercase tracking-widest text-zinc-500">Your clusters</h2>
            <Link href="/explore" className="text-emerald-400 text-xs hover:text-emerald-300 transition">
              + Join more
            </Link>
          </div>

          {clusters.length === 0 ? (
            <div className="border border-zinc-800 border-dashed rounded-xl p-8 text-center flex flex-col gap-3">
              <span className="text-3xl">🌐</span>
              <p className="text-zinc-500 text-sm">You haven't joined any clusters yet.</p>
              <Link
                href="/explore"
                className="text-emerald-400 text-sm hover:text-emerald-300 transition"
              >
                Explore clusters →
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {clusters.map((cluster: any) => (
                <Link
                  key={cluster.id}
                  href={`/c/${cluster.slug}`}
                  className="border border-zinc-800 rounded-xl p-4 hover:border-emerald-900 transition flex flex-col gap-2"
                >
                  <span className="text-xl">{cluster.name.split(' ')[0]}</span>
                  <span className="text-sm font-medium">{cluster.name}</span>
                  <span className="text-zinc-500 text-xs">{cluster.member_count} members</span>
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* Nodes */}
        <section className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm uppercase tracking-widest text-zinc-500">Your nodes</h2>
            <Link href="/nodes/add" className="text-emerald-400 text-xs hover:text-emerald-300 transition">+ Add</Link>
          </div>

          {nodes && nodes.length > 0 ? (
            <div className="flex flex-col gap-2">
              {nodes.map((node: any) => (
                <Link key={node.id} href={`/nodes/${node.id}`} className="border border-zinc-800 rounded-xl p-4 flex items-center justify-between hover:border-emerald-900 transition">
                  <div className="flex items-center gap-3">
                    <div className={`w-2 h-2 rounded-full ${
                      node.status === 'online' ? 'bg-emerald-400' :
                      node.status === 'busy'   ? 'bg-yellow-400' : 'bg-zinc-600'
                    }`} />
                    <div>
                      <p className="text-sm font-medium">{node.device_name}</p>
                      <p className="text-zinc-600 text-xs font-mono">{node.id.slice(0, 8)}...</p>
                    </div>
                  </div>
                  <span className="text-xs text-zinc-600 border border-zinc-800 px-2 py-0.5 rounded-full">{node.model}</span>
                </Link>
              ))}
              {/* Add node CTA below existing nodes */}
              <Link
                href="/nodes/add"
                className="border border-zinc-800 border-dashed rounded-xl p-3 flex items-center justify-center text-zinc-600 hover:text-zinc-400 hover:border-zinc-700 text-xs transition"
              >
                + Connect another device
              </Link>
            </div>
          ) : (
            <div className="border border-zinc-800 border-dashed rounded-xl p-8 flex flex-col items-center gap-4 text-center">
              <div className="w-10 h-10 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className="text-zinc-600">
                  <rect x="2" y="3" width="20" height="14" rx="2" />
                  <line x1="8" y1="21" x2="16" y2="21" />
                  <line x1="12" y1="17" x2="12" y2="21" />
                </svg>
              </div>
              <div className="flex flex-col gap-1">
                <p className="text-sm font-medium">No devices connected</p>
                <p className="text-zinc-500 text-xs">Connect your smartphone or PC to contribute compute to the network.</p>
              </div>
              <Link
                href="/nodes/add"
                className="bg-emerald-500 hover:bg-emerald-400 text-black text-sm font-semibold px-6 py-2 rounded-full transition"
              >
                + Add your first node
              </Link>
            </div>
          )}
        </section>

      </div>

      <BottomNav username={profile?.username} />
    </main>
  )
}
