'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

interface Job {
  id: string
  application_id: string
  cluster_id: string
  status: 'pending' | 'running' | 'done' | 'failed'
  input: Record<string, unknown>
  output: {
    download_url?: string
    text?: string
    response?: string
  } | null
  error: string | null
  created_at: string
}

interface Props {
  applicationId: string
}

const statusConfig: Record<
  Job['status'],
  { label: string; className: string }
> = {
  pending: {
    label: 'Pendente',
    className: 'bg-zinc-800 text-zinc-400 border-zinc-700',
  },
  running: {
    label: 'Rodando',
    className: 'bg-yellow-950/60 text-yellow-400 border-yellow-700',
  },
  done: {
    label: 'Concluído',
    className: 'bg-emerald-950/60 text-emerald-400 border-emerald-700',
  },
  failed: {
    label: 'Falhou',
    className: 'bg-red-950/60 text-red-400 border-red-800',
  },
}

function formatDate(iso: string) {
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(iso))
}

export default function JobList({ applicationId }: Props) {
  const [jobs, setJobs] = useState<Job[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const supabase = createClient()

    async function fetchJobs() {
      const { data, error } = await supabase
        .from('jobs')
        .select('*')
        .eq('application_id', applicationId)
        .order('created_at', { ascending: false })

      if (!error && data) {
        setJobs(data as Job[])
      }
      setLoading(false)
    }

    fetchJobs()

    // Realtime subscription
    const channel = supabase
      .channel(`jobs:application_id=eq.${applicationId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'jobs',
          filter: `application_id=eq.${applicationId}`,
        },
        () => {
          // Refetch on any change
          fetchJobs()
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [applicationId])

  if (loading) {
    return (
      <div className="text-zinc-500 text-sm py-4">Carregando jobs...</div>
    )
  }

  if (jobs.length === 0) {
    return (
      <div className="text-zinc-500 text-sm py-4">
        Nenhum job encontrado. Envie o primeiro!
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-3">
      <h2 className="text-lg font-semibold text-zinc-100">Jobs</h2>
      {jobs.map(job => {
        const status = statusConfig[job.status] ?? statusConfig.pending
        const output = job.output

        return (
          <div
            key={job.id}
            className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 flex flex-col gap-3"
          >
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs text-zinc-500 font-mono">{job.id}</span>
              <span
                className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${status.className}`}
              >
                {status.label}
              </span>
            </div>

            <p className="text-xs text-zinc-600">{formatDate(job.created_at)}</p>

            {job.status === 'done' && output && (
              <div className="flex flex-col gap-2">
                {output.download_url && (
                  <a
                    href={output.download_url}
                    download
                    className="inline-flex items-center gap-2 text-sm text-emerald-400 hover:text-emerald-300 underline underline-offset-2 transition-colors w-fit"
                  >
                    ⬇ Baixar resultado
                  </a>
                )}
                {(output.text ?? output.response) && (
                  <pre className="bg-zinc-950 border border-zinc-800 rounded-md p-3 text-xs text-zinc-300 overflow-x-auto whitespace-pre-wrap">
                    <code>{output.text ?? output.response}</code>
                  </pre>
                )}
              </div>
            )}

            {job.status === 'failed' && job.error && (
              <p className="text-xs text-red-400 bg-red-950/40 border border-red-800 rounded-md px-3 py-2">
                {job.error}
              </p>
            )}
          </div>
        )
      })}
    </div>
  )
}
