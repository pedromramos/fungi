import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import JoinButton from './JoinButton'
import BottomNav from '@/components/BottomNav'

export default async function ExplorePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: clusters } = await supabase
    .from('clusters')
    .select('*')
    .eq('is_public', true)
    .order('is_founder', { ascending: false })
    .order('member_count', { ascending: false })

  // Clusters que o usuário já participa
  let joinedIds: string[] = []
  if (user) {
    const { data: memberships } = await supabase
      .from('cluster_members')
      .select('cluster_id')
      .eq('user_id', user.id)
    joinedIds = memberships?.map(m => m.cluster_id) || []
  }

  const causeEmoji: Record<string, string> = {
    language: '🇧🇷', privacy: '🔒', homelab: '🏠',
    climate: '🌍', science: '🔬', creative: '🎨',
  }

  return (
    <main className="min-h-screen bg-black text-white pb-24">
      <nav className="flex items-center justify-between px-6 py-5 border-b border-zinc-900">
        <span className="text-lg font-bold tracking-tight">🍄 fungi</span>
        {!user && (
          <Link href="/signup" className="text-sm bg-white text-black px-4 py-2 rounded-full font-medium">
            Join
          </Link>
        )}
      </nav>

      <div className="max-w-4xl mx-auto px-6 py-8 flex flex-col gap-8">
        <div>
          <h1 className="text-3xl font-bold">Explore clusters</h1>
          <p className="text-zinc-500 mt-2">Find communities that share your hardware and your beliefs.</p>
        </div>

        {/* Founder clusters destaque */}
        <section className="flex flex-col gap-4">
          <h2 className="text-xs uppercase tracking-widest text-zinc-500">Founder clusters</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {clusters?.filter(c => c.is_founder).map(cluster => (
              <div key={cluster.id} className="border border-emerald-900/60 bg-emerald-950/10 rounded-xl p-5 flex flex-col gap-3">
                <div className="flex items-start justify-between">
                  <span className="text-2xl">{causeEmoji[cluster.cause] || '🍄'}</span>
                  <span className="text-xs text-emerald-500 border border-emerald-900 px-2 py-0.5 rounded-full">founder</span>
                </div>
                <Link href={`/c/${cluster.slug}`} className="flex flex-col gap-1 hover:opacity-80 transition">
                  <h3 className="font-semibold text-sm">{cluster.name}</h3>
                  <p className="text-zinc-500 text-xs leading-relaxed">{cluster.description}</p>
                </Link>
                <div className="flex items-center justify-between mt-auto pt-2">
                  <span className="text-zinc-600 text-xs">{cluster.member_count} members</span>
                  <JoinButton
                    clusterId={cluster.id}
                    userId={user?.id}
                    isJoined={joinedIds.includes(cluster.id)}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Todos os clusters */}
        {clusters && clusters.filter(c => !c.is_founder).length > 0 && (
          <section className="flex flex-col gap-4">
            <h2 className="text-xs uppercase tracking-widest text-zinc-500">All clusters</h2>
            <div className="flex flex-col gap-3">
              {clusters.filter(c => !c.is_founder).map(cluster => (
                <div key={cluster.id} className="border border-zinc-800 rounded-xl p-4 flex items-center justify-between hover:border-zinc-700 transition">
                  <Link href={`/c/${cluster.slug}`} className="flex items-center gap-4 flex-1 hover:opacity-80 transition">
                    <span className="text-xl">{causeEmoji[cluster.cause] || '🍄'}</span>
                    <div>
                      <h3 className="font-medium text-sm">{cluster.name}</h3>
                      <p className="text-zinc-600 text-xs mt-0.5">{cluster.member_count} members</p>
                    </div>
                  </Link>
                  <JoinButton
                    clusterId={cluster.id}
                    userId={user?.id}
                    isJoined={joinedIds.includes(cluster.id)}
                  />
                </div>
              ))}
            </div>
          </section>
        )}

        {/* CTA criar cluster */}
        {user && (
          <div className="border border-zinc-800 border-dashed rounded-xl p-6 text-center flex flex-col gap-3">
            <p className="text-zinc-500 text-sm">Don't see a cluster for your cause?</p>
            <Link
              href="/clusters/create"
              className="text-emerald-400 hover:text-emerald-300 text-sm transition"
            >
              + Create a new cluster
            </Link>
          </div>
        )}
      </div>

      {user && <BottomNav />}
    </main>
  )
}
