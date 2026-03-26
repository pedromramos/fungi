'use client'

import { useState } from 'react'

interface Props {
  setupCode: string
  nodeId: string
  clusterId?: string | null
}

export default function SetupCodePanel({ setupCode, nodeId, clusterId }: Props) {
  const [copied, setCopied] = useState<string | null>(null)

  const copy = async (text: string, key: string) => {
    await navigator.clipboard.writeText(text)
    setCopied(key)
    setTimeout(() => setCopied(null), 2000)
  }

  const installCmd = `curl -fsSL https://fungi.app/install.sh | bash -s -- --setup-code ${setupCode}`
  const directCmd  = `./fungi-agent --setup-code ${setupCode}`

  return (
    <div className="flex flex-col gap-4">
      <p className="text-xs uppercase tracking-widest text-zinc-500">Instalar agent</p>

      {/* Setup code */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 flex flex-col gap-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-col gap-1 min-w-0">
            <p className="text-xs text-zinc-500">Setup code</p>
            <p className="text-xs font-mono text-emerald-400 break-all">{setupCode.slice(0, 32)}...</p>
          </div>
          <button
            onClick={() => copy(setupCode, 'code')}
            className="shrink-0 text-xs px-3 py-1.5 rounded-lg border border-zinc-700 text-zinc-400 hover:text-white hover:border-zinc-500 transition"
          >
            {copied === 'code' ? '✓ Copiado' : 'Copiar'}
          </button>
        </div>
      </div>

      {/* Opção 1: curl one-liner */}
      <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-4 flex flex-col gap-2">
        <p className="text-xs text-zinc-500 font-medium">Linux / Mac — instalar e configurar</p>
        <div className="flex items-center justify-between gap-2">
          <code className="text-xs font-mono text-zinc-300 truncate flex-1">
            curl -fsSL fungi.app/install.sh | bash -s -- --setup-code ...
          </code>
          <button
            onClick={() => copy(installCmd, 'curl')}
            className="shrink-0 text-xs px-3 py-1.5 rounded-lg border border-zinc-700 text-zinc-400 hover:text-white hover:border-zinc-500 transition"
          >
            {copied === 'curl' ? '✓ Copiado' : 'Copiar'}
          </button>
        </div>
      </div>

      {/* Opção 2: binário direto */}
      <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-4 flex flex-col gap-2">
        <p className="text-xs text-zinc-500 font-medium">Binário standalone (já baixado)</p>
        <div className="flex items-center justify-between gap-2">
          <code className="text-xs font-mono text-zinc-300 truncate flex-1">
            ./fungi-agent --setup-code ...
          </code>
          <button
            onClick={() => copy(directCmd, 'bin')}
            className="shrink-0 text-xs px-3 py-1.5 rounded-lg border border-zinc-700 text-zinc-400 hover:text-white hover:border-zinc-500 transition"
          >
            {copied === 'bin' ? '✓ Copiado' : 'Copiar'}
          </button>
        </div>
      </div>

      {/* Downloads */}
      <div className="flex gap-2 flex-wrap">
        {[
          { label: '⬇ Linux x64',   href: '/releases/latest/fungi-agent-linux-x64' },
          { label: '⬇ Mac arm64',   href: '/releases/latest/fungi-agent-mac-arm64' },
          { label: '⬇ Windows',     href: '/releases/latest/fungi-agent-windows.exe' },
          { label: '⬇ Linux arm64', href: '/releases/latest/fungi-agent-linux-arm64' },
        ].map(({ label, href }) => (
          <a
            key={label}
            href={href}
            className="text-xs px-3 py-1.5 rounded-lg border border-zinc-800 text-zinc-400 hover:text-white hover:border-zinc-600 transition"
          >
            {label}
          </a>
        ))}
      </div>

      <p className="text-xs text-zinc-600">
        Na primeira execução o agent configura sozinho. Nas seguintes, inicia direto.
      </p>
    </div>
  )
}
