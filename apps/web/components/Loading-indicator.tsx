// app/ui/loading-indicator.tsx
'use client'

import { useLinkStatus } from 'next/link'

export default function LoadingIndicator() {
  const { pending } = useLinkStatus()

  return (
    <span 
      aria-hidden="true" 
      className={`link-spinner ${pending ? 'is-pending' : ''}`} 
    />
  )
}
