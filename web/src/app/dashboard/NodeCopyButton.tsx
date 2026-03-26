'use client'

import { useState } from 'react'

export default function NodeCopyButton({ text, label }: { text: string; label: string }) {
  const [copied, setCopied] = useState(false)

  function copy() {
    navigator.clipboard?.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <button onClick={copy} className="text-xs text-zinc-500 hover:text-emerald-400 transition shrink-0 ml-2">
      {copied ? '✓ copiado' : `copiar ${label}`}
    </button>
  )
}
