'use client'

import { useState, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'

interface SchemaField {
  name: string
  type: string
  label: string
}

interface Props {
  applicationId: string
  clusterId: string
  inputSchema: SchemaField[]
}

export default function JobForm({ applicationId, clusterId, inputSchema }: Props) {
  const [values, setValues] = useState<Record<string, string>>({})
  const [files, setFiles] = useState<Record<string, File>>({})
  const [fileNames, setFileNames] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const fileInputRefs = useRef<Record<string, HTMLInputElement | null>>({})

  function handleChange(name: string, value: string) {
    setValues(prev => ({ ...prev, [name]: value }))
  }

  function handleFileChange(name: string, file: File | null) {
    if (file) {
      setFiles(prev => ({ ...prev, [name]: file }))
      setFileNames(prev => ({ ...prev, [name]: file.name }))
    } else {
      setFiles(prev => {
        const next = { ...prev }
        delete next[name]
        return next
      })
      setFileNames(prev => {
        const next = { ...prev }
        delete next[name]
        return next
      })
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setSuccess(false)

    try {
      const supabase = createClient()
      const inputData: Record<string, string> = { ...values }

      // Upload each file field to Supabase Storage
      for (const field of inputSchema) {
        if (field.type === 'file') {
          const file = files[field.name]
          if (file) {
            const path = `pending/${field.name}_${Date.now()}_${file.name}`
            const { error: uploadError } = await supabase.storage
              .from('job-inputs')
              .upload(path, file)

            if (uploadError) {
              throw new Error(`Erro ao enviar arquivo "${field.label}": ${uploadError.message}`)
            }

            inputData[field.name] = path
          }
        }
      }

      // Insert job record
      const { error: insertError } = await supabase.from('jobs').insert({
        application_id: applicationId,
        cluster_id: clusterId,
        input: inputData,
        status: 'pending',
      })

      if (insertError) {
        throw new Error(`Erro ao criar job: ${insertError.message}`)
      }

      setSuccess(true)
      setValues({})
      setFiles({})
      setFileNames({})

      // Reset file inputs
      Object.values(fileInputRefs.current).forEach(ref => {
        if (ref) ref.value = ''
      })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro desconhecido')
    } finally {
      setLoading(false)
    }
  }

  function renderField(field: SchemaField) {
    const baseInput =
      'w-full bg-zinc-800 border border-zinc-700 rounded-md px-3 py-2 text-zinc-100 placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent'

    if (field.type === 'text') {
      return (
        <input
          type="text"
          className={baseInput}
          value={values[field.name] ?? ''}
          onChange={e => handleChange(field.name, e.target.value)}
          placeholder={field.label}
        />
      )
    }

    if (field.type === 'number') {
      return (
        <input
          type="number"
          className={baseInput}
          value={values[field.name] ?? ''}
          onChange={e => handleChange(field.name, e.target.value)}
          placeholder={field.label}
        />
      )
    }

    if (field.type === 'float') {
      return (
        <input
          type="number"
          step="any"
          className={baseInput}
          value={values[field.name] ?? ''}
          onChange={e => handleChange(field.name, e.target.value)}
          placeholder={field.label}
        />
      )
    }

    if (field.type.startsWith('select:')) {
      const options = field.type.replace('select:', '').split('|')
      return (
        <select
          className={baseInput}
          value={values[field.name] ?? ''}
          onChange={e => handleChange(field.name, e.target.value)}
        >
          <option value="" disabled>
            Selecione...
          </option>
          {options.map(opt => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
      )
    }

    if (field.type === 'file') {
      return (
        <div className="flex flex-col gap-1">
          <label className="flex items-center gap-3 cursor-pointer w-fit">
            <span className="px-3 py-2 bg-zinc-700 hover:bg-zinc-600 border border-zinc-600 rounded-md text-sm text-zinc-200 transition-colors">
              Escolher arquivo
            </span>
            <span className="text-sm text-zinc-400">
              {fileNames[field.name] ?? 'Nenhum arquivo selecionado'}
            </span>
            <input
              type="file"
              className="hidden"
              ref={el => {
                fileInputRefs.current[field.name] = el
              }}
              onChange={e => handleFileChange(field.name, e.target.files?.[0] ?? null)}
            />
          </label>
        </div>
      )
    }

    // Fallback: plain text
    return (
      <input
        type="text"
        className={baseInput}
        value={values[field.name] ?? ''}
        onChange={e => handleChange(field.name, e.target.value)}
        placeholder={field.label}
      />
    )
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 flex flex-col gap-5"
    >
      <h2 className="text-lg font-semibold text-zinc-100">Novo Job</h2>

      {inputSchema.map(field => (
        <div key={field.name} className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-zinc-300">{field.label}</label>
          {renderField(field)}
        </div>
      ))}

      {error && (
        <p className="text-sm text-red-400 bg-red-950/40 border border-red-800 rounded-md px-3 py-2">
          {error}
        </p>
      )}

      {success && (
        <p className="text-sm text-emerald-400 bg-emerald-950/40 border border-emerald-800 rounded-md px-3 py-2">
          Job enviado!
        </p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="mt-1 w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 disabled:bg-emerald-900 disabled:text-emerald-600 rounded-md font-semibold text-white transition-colors"
      >
        {loading ? 'Enviando...' : 'Enviar Job'}
      </button>
    </form>
  )
}
