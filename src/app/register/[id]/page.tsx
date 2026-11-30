'use client'

import { useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'

export default function RegisterRedirectPage() {
  const router = useRouter()
  const params = useParams<{ id: string }>()

  useEffect(() => {
    if (params.id) {
      router.replace(`/events/${params.id}/register`)
    }
  }, [params.id, router])

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <div className="w-8 h-8 border-2 border-cyan-600 border-t-transparent rounded-full animate-spin" />
    </div>
  )
}
