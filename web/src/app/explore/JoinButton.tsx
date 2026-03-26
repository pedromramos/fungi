'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

interface Props {
  clusterId: string
  userId?: string
  isJoined: boolean
}

export default function JoinButton({ clusterId, userId, isJoined: initialJoined }: Props) {
  const router = useRouter()
  const [joined, setJoined] = useState(initialJoined)
  const [loading, setLoading] = useState(false)

  async function handleJoin() {
    if (!userId) {
      router.push('/signup')
      return
    }

    setLoading(true)
    const supabase = createClient()

    if (joined) {
      await supabase
        .from('cluster_members')
        .delete()
        .eq('cluster_id', clusterId)
        .eq('user_id', userId)
      setJoined(false)
    } else {
      await supabase
        .from('cluster_members')
        .insert({ cluster_id: clusterId, user_id: userId })
      setJoined(true)
    }

    setLoading(false)
    router.refresh()
  }

  return (
    <button
      onClick={handleJoin}
      disabled={loading}
      className={`text-xs px-4 py-2 rounded-full transition disabled:opacity-50 shrink-0 ${
        joined
          ? 'bg-emerald-950 text-emerald-400 border border-emerald-900 hover:bg-red-950 hover:text-red-400 hover:border-red-900'
          : 'bg-emerald-500 hover:bg-emerald-400 text-black font-medium'
      }`}
    >
      {loading ? '...' : joined ? 'Joined ✓' : 'Join'}
    </button>
  )
}
