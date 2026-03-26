import { createClient } from '@/lib/supabase/server'
import { notFound, redirect } from 'next/navigation'
import Link from 'next/link'
import BottomNav from '@/components/BottomNav'
import JobForm from '@/components/JobForm'
import JobList from '@/components/JobList'

const RUNTIME_EMOJI: Record<string, string> = {
  python: '🐍', pytorch: '🔥', llm: '🤖',
}

export default async function ApplicationPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: app } = await supabase
    .from('applications')
    .select('*, clusters(name, slug)')
    .eq('id', id)
    .single()

  if (!app) notFound()

  // Verifica acesso
  const hasAccess =
    app.owner_id === user.id ||
    app.is_public ||
    await supabase
      .from('application_access')
      .select('id')
      .eq('application_id', app.id)
      .eq('user_id', user.id)
      .single()
      .then(r => !!r.data)

  if (!hasAccess) {
    return (
      <main className="min-h-screen text-white flex flex-col items-center justify-center" style={{ background: 'radial-gradient(ellipse at 50% 30%, #052e16 0%, #000000 70%)' }}>
        <p className="text-zinc-500 text-sm">Você não tem acesso a esta application.</p>
        <Link href="/explore" className="text-emerald-400 text-sm mt-3 hover:text-emerald-300">← Explorar clusters</Link>
      </main>
    )
  }

  const isOwner = app.owner_id === user.id

  return (
    <main className="min-h-screen text-white flex flex-col pb-24" style={{ background: 'radial-gradient(ellipse at 50% 20%, #052e16 0%, #000000 65%)' }}>
      <nav className="flex items-center justify-between px-6 py-5 border-b border-zinc-900">
        <span className="text-lg font-bold tracking-tight">🍄 fungi</span>
        {app.clusters && (
          <Link href={`/c/${app.clusters.slug}`} className="text-sm text-zinc-400 hover:text-white transition">
            ← {app.clusters.name}
          </Link>
        )}
      </nav>

      <div className="max-w-2xl mx-auto px-6 py-8 w-full flex flex-col gap-8">

        {/* Header */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <span className="text-2xl">{RUNTIME_EMOJI[app.runtime] || '🐍'}</span>
            <h1 className="text-2xl font-bold">{app.name}</h1>
          </div>
          {app.description && <p className="text-zinc-400 text-sm">{app.description}</p>}
          <div className="flex items-center gap-3 mt-1">
            <span className="text-xs text-zinc-600 border border-zinc-800 px-2 py-0.5 rounded-full">{app.runtime}</span>
            {app.clusters && (
              <span className="text-xs text-zinc-600">cluster: {app.clusters.name}</span>
            )}
            {isOwner && (
              <Link href={`/applications/${id}/edit`} className="text-xs text-emerald-600 hover:text-emerald-400 transition border border-emerald-900 px-3 py-1 rounded-full">
                Editar
              </Link>
            )}
          </div>
        </div>

        {/* Formulário de job */}
        <section className="flex flex-col gap-4">
          <h2 className="text-xs uppercase tracking-widest text-zinc-500">Submeter job</h2>
          <JobForm
            applicationId={app.id}
            clusterId={app.cluster_id}
            inputSchema={app.input_schema || []}
          />
        </section>

        {/* Jobs recentes */}
        <section className="flex flex-col gap-4">
          <h2 className="text-xs uppercase tracking-widest text-zinc-500">Jobs recentes</h2>
          <JobList applicationId={app.id} />
        </section>

      </div>

      <BottomNav />
    </main>
  )
}
