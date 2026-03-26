'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

interface Field {
  name: string
  type: string
  label: string
}

interface Props {
  applicationId: string
  clusterId: string
  inputSchema: Field[]
  userId: string
}

export default function JobForm({ applicationId, clusterId, inputSchema, userId }: Props) {
  const router = useRouter()
  const [values, setValues] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(false)
  const [jobId, setJobId] = useState<string | null>(null)
  const [error, setError] = useState('')

  function setValue(name: string, value: string) {
    setValues(v => ({ ...v, [name]: value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')
    setJobId(null)

    const supabase = createClient()
    const { data: job, error: err } = await supabase
      .from('jobs')
      .insert({
        application_id: applicationId,
        cluster_id: clusterId,
        submitted_by: userId,
        input: values,
        status: 'pending',
      })
      .select()
      .single()

    if (err) { setError(err.message); setLoading(false); return }

    setJobId(job.id)
    setLoading(false)
    router.refresh()
  }

  if (inputSchema.length === 0) {
    return (
      <div className="border border-zinc-800 rounded-xl p-4 text-zinc-500 text-sm">
        Nenhum input definido. Adicione <code className="text-emerald-400"># INPUT: campo=tipo</code> no código.
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      {inputSchema.map(field => (
        <div key={field.name} className="flex flex-col gap-1.5">
          <label className="text-sm text-zinc-400 capitalize">{field.label}</label>

          {field.type === 'file' ? (
            <input
              type="file"
              onChange={e => setValue(field.name, e.target.files?.[0]?.name || '')}
              className="bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-700 transition file:mr-3 file:bg-emerald-900 file:text-emerald-300 file:border-0 file:rounded-lg file:px-3 file:py-1 file:text-xs"
            />
          ) : field.type === 'number' || field.type === 'float' ? (
            <input
              type="number"
              step={field.type === 'float' ? '0.01' : '1'}
              value={values[field.name] || ''}
              onChange={e => setValue(field.name, e.target.value)}
              className="bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-700 transition"
            />
          ) : field.type.startsWith('select:') ? (
            <select
              value={values[field.name] || ''}
              onChange={e => setValue(field.name, e.target.value)}
              className="bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-700 transition"
            >
              <option value="">Selecione...</option>
              {field.type.replace('select:', '').split('|').map(opt => (
                <option key={opt} value={opt}>{opt}</option>
              ))}
            </select>
          ) : (
            <textarea
              value={values[field.name] || ''}
              onChange={e => setValue(field.name, e.target.value)}
              rows={field.name === 'prompt' ? 4 : 2}
              placeholder={`${field.label}...`}
              className="bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-700 transition resize-none"
            />
          )}
        </div>
      ))}

      {error && <p className="text-red-400 text-xs">{error}</p>}

      {jobId && (
        <div className="border border-emerald-900 bg-emerald-950/20 rounded-xl p-3 text-sm text-emerald-400">
          ✓ Job submetido — aguardando node processar...
          <p className="text-xs text-zinc-600 mt-1 font-mono">{jobId}</p>
        </div>
      )}

      <button
        type="submit"
        disabled={loading}
        className="bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-black font-semibold py-3 rounded-xl transition"
      >
        {loading ? 'Submetendo...' : 'Rodar no cluster ⚡'}
      </button>
    </form>
  )
}
