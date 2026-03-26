'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

const STATUS_COLOR: Record<string, string> = {
  pending:  'text-yellow-400 border-yellow-900 bg-yellow-950/20',
  running:  'text-blue-400 border-blue-900 bg-blue-950/20',
  done:     'text-emerald-400 border-emerald-900 bg-emerald-950/20',
  failed:   'text-red-400 border-red-900 bg-red-950/20',
}

const STATUS_LABEL: Record<string, string> = {
  pending: '⏳ Aguardando',
  running: '⚡ Rodando',
  done:    '✓ Concluído',
  failed:  '✗ Falhou',
}

interface Job {
  id: string
  status: string
  input: Record<string, unknown>
  output: Record<string, unknown> | null
  error: string | null
  created_at: string
  completed_at: string | null
}

interface Props {
  initialJobs: Job[]
  applicationId: string
  userId: string
}

export default function JobList({ initialJobs, applicationId, userId }: Props) {
  const [jobs, setJobs] = useState<Job[]>(initialJobs)
  const [expanded, setExpanded] = useState<string | null>(null)

  useEffect(() => {
    const supabase = createClient()

    // Realtime: atualiza jobs em tempo real
    const channel = supabase
      .channel(`jobs:${applicationId}:${userId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'jobs',
          filter: `application_id=eq.${applicationId}`,
        },
        payload => {
          if (payload.eventType === 'INSERT') {
            setJobs(prev => [payload.new as Job, ...prev].slice(0, 10))
          } else if (payload.eventType === 'UPDATE') {
            setJobs(prev => prev.map(j => j.id === payload.new.id ? payload.new as Job : j))
          }
        }
      )
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [applicationId, userId])

  if (jobs.length === 0) {
    return (
      <div className="border border-zinc-800 border-dashed rounded-xl p-6 text-center text-zinc-600 text-sm">
        Nenhum job ainda. Submeta um acima ⬆️
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-2">
      {jobs.map(job => (
        <div key={job.id} className="border border-zinc-800 rounded-xl overflow-hidden">
          <button
            onClick={() => setExpanded(expanded === job.id ? null : job.id)}
            className="w-full px-4 py-3 flex items-center justify-between hover:bg-zinc-900/50 transition"
          >
            <div className="flex items-center gap-3">
              <span className={`text-xs px-2 py-0.5 rounded-full border ${STATUS_COLOR[job.status]}`}>
                {STATUS_LABEL[job.status] || job.status}
              </span>
              <span className="text-xs text-zinc-600 font-mono">{job.id.slice(0, 8)}</span>
            </div>
            <span className="text-xs text-zinc-700">
              {new Date(job.created_at).toLocaleTimeString()}
            </span>
          </button>

          {expanded === job.id && (
            <div className="border-t border-zinc-800 px-4 py-3 flex flex-col gap-3">
              {/* Input */}
              <div className="flex flex-col gap-1">
                <p className="text-xs text-zinc-600 uppercase tracking-wider">Input</p>
                <pre className="text-xs text-zinc-400 bg-zinc-900 rounded-lg p-3 overflow-x-auto">
                  {JSON.stringify(job.input, null, 2)}
                </pre>
              </div>

              {/* Output */}
              {job.output && (
                <div className="flex flex-col gap-1">
                  <p className="text-xs text-zinc-600 uppercase tracking-wider">Output</p>
                  <pre className="text-xs text-emerald-300 bg-zinc-900 rounded-lg p-3 overflow-x-auto">
                    {JSON.stringify(job.output, null, 2)}
                  </pre>
                </div>
              )}

              {/* Error */}
              {job.error && (
                <div className="flex flex-col gap-1">
                  <p className="text-xs text-red-500 uppercase tracking-wider">Erro</p>
                  <pre className="text-xs text-red-300 bg-red-950/20 rounded-lg p-3 overflow-x-auto whitespace-pre-wrap">
                    {job.error}
                  </pre>
                </div>
              )}

              {job.completed_at && (
                <p className="text-xs text-zinc-700">
                  Concluído em {new Date(job.completed_at).toLocaleString()}
                </p>
              )}
            </div>
          )}
        </div>
      ))}
    </div>
  )
}
