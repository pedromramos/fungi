'use client'

export default function CopyLink({ username }: { username: string }) {
  return (
    <button
      onClick={() => navigator.clipboard?.writeText(`${window.location.origin}/u/${username}`)}
      className="text-xs text-emerald-400 hover:text-emerald-300 transition"
    >
      Copy link
    </button>
  )
}
