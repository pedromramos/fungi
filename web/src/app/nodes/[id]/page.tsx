import { createClient } from '@/lib/supabase/server'
import { notFound, redirect } from 'next/navigation'
import Link from 'next/link'
import BottomNav from '@/components/BottomNav'
import SetupCodePanel from '@/components/SetupCodePanel'

const STATUS_COLOR: Record<string, string> = {
  online:  'bg-emerald-400',
  busy:    'bg-yellow-400',
  offline: 'bg-zinc-600',
}

function generateSetupCode(nodeId: string, clusterId: string | null): string {
  const cfg = {
    supabase_url:         process.env.NEXT_PUBLIC_SUPABASE_URL ?? '',
    supabase_service_key: process.env.SUPABASE_SERVICE_ROLE_KEY ?? '',
    node_id:              nodeId,
    cluster_id:           clusterId ?? '',
    ollama_url:           'http://localhost:11434',
  }
  return Buffer.from(JSON.stringify(cfg)).toString('base64')
}

export default async function NodePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: node } = await supabase
    .from('nodes')
    .select('*, clusters(name, slug)')
    .eq('id', id)
    .eq('user_id', user.id)
    .single()

  if (!node) notFound()

  const setupCode = generateSetupCode(node.id, node.cluster_id)

  return (
    <main className="min-h-screen text-white flex flex-col pb-24" style={{ background: 'radial-gradient(ellipse at 50% 20%, #052e16 0%, #000000 65%)' }}>
      <nav className="flex items-center justify-between px-6 py-5 border-b border-zinc-900">
        <span className="text-lg font-bold tracking-tight">🍄 fungi</span>
        <Link href="/dashboard" className="text-sm text-zinc-400 hover:text-white transition">← Dashboard</Link>
      </nav>

      <div className="max-w-lg mx-auto px-6 py-8 w-full flex flex-col gap-6">

        {/* Header */}
        <div className="flex items-center gap-3">
          <div className={`w-3 h-3 rounded-full ${STATUS_COLOR[node.status] || 'bg-zinc-600'}`} />
          <h1 className="text-2xl font-bold">{node.device_name}</h1>
        </div>

        {/* Info */}
        <div className="border border-zinc-800 rounded-xl divide-y divide-zinc-800">
          {[
            { label: 'Status',        value: node.status },
            { label: 'Modelo',        value: node.model },
            { label: 'CPU',           value: node.cpu || '—' },
            { label: 'RAM',           value: node.ram_gb ? `${node.ram_gb}GB` : '—' },
            { label: 'Cluster',       value: node.clusters?.name || '—' },
            { label: 'Registrado em', value: new Date(node.created_at).toLocaleDateString('pt-BR') },
          ].map(({ label, value }) => (
            <div key={label} className="flex items-center justify-between px-4 py-3">
              <span className="text-sm text-zinc-500">{label}</span>
              <span className="text-sm font-medium">
                {node.clusters && label === 'Cluster' ? (
                  <Link href={`/c/${node.clusters.slug}`} className="text-emerald-400 hover:text-emerald-300 transition">
                    {value}
                  </Link>
                ) : value}
              </span>
            </div>
          ))}
        </div>

        {/* Setup code + instaladores */}
        <SetupCodePanel
          setupCode={setupCode}
          nodeId={node.id}
          clusterId={node.cluster_id}
        />

        {/* Capabilities */}
        {node.capabilities && (
          <div className="flex flex-col gap-2">
            <p className="text-xs uppercase tracking-widest text-zinc-500">Capabilities detectadas</p>
            <div className="flex gap-2 flex-wrap">
              {Object.entries(node.capabilities).map(([cap, has]) => (
                <span key={cap} className={`text-xs px-3 py-1 rounded-full border ${
                  has ? 'border-emerald-900 text-emerald-400 bg-emerald-950/20' : 'border-zinc-800 text-zinc-600'
                }`}>
                  {has ? '✓' : '✗'} {cap}
                </span>
              ))}
            </div>
          </div>
        )}

      </div>

      <BottomNav />
    </main>
  )
}
