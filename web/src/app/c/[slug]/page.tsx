import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import JoinButton from '@/app/explore/JoinButton'
import BottomNav from '@/components/BottomNav'

const CAUSE_EMOJI: Record<string, string> = {
  language: '🇧🇷', privacy: '🔒', homelab: '🏠',
  climate: '🌍', science: '🔬', creative: '🎨',
}

const NODE_STATUS_COLOR: Record<string, string> = {
  online: 'bg-emerald-400',
  busy: 'bg-yellow-400',
  offline: 'bg-zinc-600',
}

const BIOME_EMOJI: Record<string, string> = {
  tropical: '🌴', temperate: '🌲', arid: '🌵',
  boreal: '❄️', oceanic: '🌊', alpine: '🏔️',
}

export default async function ClusterPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: cluster } = await supabase
    .from('clusters')
    .select('*')
    .eq('slug', slug)
    .single()

  if (!cluster) notFound()

  const [{ data: members }, { data: nodes }, { data: applications }] = await Promise.all([
    supabase.from('cluster_members').select('user_id, joined_at').eq('cluster_id', cluster.id).order('joined_at', { ascending: true }),
    supabase.from('nodes').select('*').eq('cluster_id', cluster.id).order('status', { ascending: true }),
    supabase.from('applications').select('id, name, description, runtime, is_public, owner_id').eq('cluster_id', cluster.id).order('created_at', { ascending: false }),
  ])

  const memberIds = members?.map(m => m.user_id) || []
  const { data: profiles } = memberIds.length > 0
    ? await supabase.from('profiles').select('id, username, biome').in('id', memberIds)
    : { data: [] }

  const profileMap = Object.fromEntries((profiles || []).map(p => [p.id, p]))
  const isJoined = user ? memberIds.includes(user.id) : false

  const visibleApps = applications?.filter(a =>
    a.is_public || a.owner_id === user?.id
  ) || []
  const onlineNodes = nodes?.filter(n => n.status === 'online').length || 0
  const totalRam = nodes?.reduce((sum, n) => sum + (n.ram_gb || 0), 0) || 0

  return (
    <main className="min-h-screen text-white flex flex-col pb-24" style={{ background: 'radial-gradient(ellipse at 50% 20%, #052e16 0%, #000000 65%)' }}>
      <nav className="flex items-center justify-between px-6 py-5 border-b border-zinc-900">
        <span className="text-lg font-bold tracking-tight">🍄 fungi</span>
        {!user && (
          <Link href="/signup" className="text-sm bg-white text-black px-4 py-2 rounded-full font-medium">Join</Link>
        )}
      </nav>

      <div className="max-w-3xl mx-auto px-6 py-8 w-full flex flex-col gap-10">

        {/* Header */}
        <div className="flex flex-col gap-4">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <span className="text-4xl">{CAUSE_EMOJI[cluster.cause] || '🍄'}</span>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-2xl font-bold">{cluster.name}</h1>
                  {cluster.is_founder && (
                    <span className="text-xs text-emerald-500 border border-emerald-900 px-2 py-0.5 rounded-full">founder</span>
                  )}
                </div>
                <p className="text-zinc-500 text-sm mt-0.5 capitalize">{cluster.cause} · {cluster.member_count} members</p>
              </div>
            </div>
            <JoinButton
              clusterId={cluster.id}
              userId={user?.id}
              isJoined={isJoined}
            />
          </div>
          {cluster.description && (
            <p className="text-zinc-400 text-sm leading-relaxed max-w-xl">{cluster.description}</p>
          )}
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: 'Members', value: cluster.member_count, highlight: false },
            { label: 'Nodes online', value: onlineNodes, highlight: onlineNodes > 0 },
            { label: 'Total RAM', value: `${totalRam}GB`, highlight: totalRam > 0 },
          ].map(({ label, value, highlight }) => (
            <div
              key={label}
              className={`rounded-xl p-4 flex flex-col gap-1 items-center text-center border ${
                highlight
                  ? 'border-emerald-900/60 bg-emerald-950/20'
                  : 'border-zinc-800'
              }`}
            >
              <span className={`text-xl font-bold ${highlight ? 'text-emerald-400' : ''}`}>{value}</span>
              <span className="text-zinc-600 text-xs">{label}</span>
            </div>
          ))}
        </div>

        {/* Applications */}
        {visibleApps.length > 0 && (
          <section className="flex flex-col gap-4">
            <h2 className="text-xs uppercase tracking-widest text-zinc-500">Applications</h2>
            <div className="flex flex-col gap-2">
              {visibleApps.map((app: any) => (
                <Link
                  key={app.id}
                  href={`/applications/${app.id}`}
                  className="border border-zinc-800 rounded-xl p-4 flex items-center justify-between hover:border-emerald-900 transition"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-xl">
                      {({ python: '🐍', pytorch: '🔥', llm: '🤖' } as Record<string, string>)[app.runtime] || '🐍'}
                    </span>
                    <div>
                      <p className="text-sm font-medium">{app.name}</p>
                      {app.description && <p className="text-zinc-600 text-xs mt-0.5">{app.description}</p>}
                    </div>
                  </div>
                  <span className="text-xs text-zinc-600 border border-zinc-800 px-2 py-1 rounded-full">{app.runtime}</span>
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
                    <div className={`w-2 h-2 rounded-full ${NODE_STATUS_COLOR[node.status] || 'bg-zinc-600'}`} />
                    <div>
                      <p className="text-sm font-medium">{node.device_name}</p>
                      <p className="text-zinc-600 text-xs">{node.cpu && `${node.cpu} · `}{node.ram_gb}GB RAM</p>
                    </div>
                  </div>
                  <span className="text-xs text-zinc-600 border border-zinc-800 px-2 py-1 rounded-full">{node.model}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Members */}
        {members && members.length > 0 && (
          <section className="flex flex-col gap-4">
            <h2 className="text-xs uppercase tracking-widest text-zinc-500">Members</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {members.map((m: any) => {
                const profile = profileMap[m.user_id]
                if (!profile) return null
                return (
                  <Link
                    key={m.user_id}
                    href={`/u/${profile.username}`}
                    className="border border-zinc-800 rounded-xl p-3 hover:border-emerald-900 transition flex items-center gap-2"
                  >
                    <span className="text-lg">{BIOME_EMOJI[profile.biome] || '🍄'}</span>
                    <span className="text-sm font-medium truncate">{profile.username}</span>
                  </Link>
                )
              })}
            </div>
          </section>
        )}

        {/* CTA for logged out */}
        {!user && (
          <div className="border border-zinc-800 border-dashed rounded-xl p-6 text-center flex flex-col gap-3">
            <p className="text-zinc-500 text-sm">Join Fungi to contribute your hardware to this cluster.</p>
            <div className="flex gap-3 justify-center">
              <Link href="/signup" className="bg-emerald-500 hover:bg-emerald-400 text-black text-sm font-semibold px-6 py-2 rounded-full transition">
                Grow your mushroom →
              </Link>
              <Link href="/login" className="border border-zinc-700 hover:border-zinc-500 text-zinc-300 text-sm px-6 py-2 rounded-full transition">
                Sign in
              </Link>
            </div>
          </div>
        )}

        {/* CTA add node if member */}
        {user && isJoined && (
          <div className="flex flex-col gap-2">
            <div className="border border-zinc-800 border-dashed rounded-xl p-4 flex items-center justify-between">
              <p className="text-zinc-500 text-sm">Contribute your hardware to this cluster.</p>
              <Link href={`/nodes/add?cluster=${cluster.id}`} className="text-xs text-emerald-400 hover:text-emerald-300 transition">
                + Add node
              </Link>
            </div>
            <div className="border border-zinc-800 border-dashed rounded-xl p-4 flex items-center justify-between">
              <p className="text-zinc-500 text-sm">Deploy a custom application to this cluster.</p>
              <Link href={`/applications/create?cluster=${cluster.id}`} className="text-xs text-emerald-400 hover:text-emerald-300 transition">
                + New application
              </Link>
            </div>
          </div>
        )}

      </div>

      {user && <BottomNav />}
    </main>
  )
}
