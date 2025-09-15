import { useEffect, useRef, useState } from 'react'
import { supabase } from '@/lib/supabase'
import type { RealtimeChannel } from '@supabase/supabase-js'

interface UseSupabaseSubscriptionOptions {
  table: string
  event?: 'INSERT' | 'UPDATE' | 'DELETE' | '*'
  schema?: string
  filter?: string
}

interface UseSupabaseSubscriptionReturn {
  connected: boolean
  error: string | null
  reconnect: () => void
}

export function useSupabaseSubscription(
  callback: (payload: any) => void,
  options: UseSupabaseSubscriptionOptions
): UseSupabaseSubscriptionReturn {
  const [connected, setConnected] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const channelRef = useRef<RealtimeChannel | null>(null)
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null)

  const connect = () => {
    try {
      // Clean up existing connection
      if (channelRef.current) {
        supabase.removeChannel(channelRef.current)
      }

      const channelName = `${options.table}_subscription_${Date.now()}`
      
      const channel = supabase
        .channel(channelName)
        .on(
          'postgres_changes' as any,
          {
            event: options.event || '*',
            schema: options.schema || 'public',
            table: options.table,
            filter: options.filter,
          },
          (payload: any) => {
            try {
              callback(payload)
            } catch (err) {
              console.error('Error in subscription callback:', err)
              setError(err instanceof Error ? err.message : 'Callback error')
            }
          }
        )
        .subscribe((status) => {
          if (status === 'SUBSCRIBED') {
            setConnected(true)
            setError(null)
            console.log(`Subscribed to ${options.table} changes`)
          } else if (status === 'CHANNEL_ERROR') {
            setConnected(false)
            setError('Subscription channel error')
            console.error(`Subscription error for ${options.table}`)
            
            // Attempt to reconnect after a delay
            if (reconnectTimeoutRef.current) {
              clearTimeout(reconnectTimeoutRef.current)
            }
            reconnectTimeoutRef.current = setTimeout(() => {
              console.log(`Attempting to reconnect to ${options.table}...`)
              connect()
            }, 5000)
          } else if (status === 'CLOSED') {
            setConnected(false)
            console.log(`Subscription to ${options.table} closed`)
          }
        })

      channelRef.current = channel
    } catch (err) {
      console.error('Error setting up subscription:', err)
      setError(err instanceof Error ? err.message : 'Subscription setup error')
      setConnected(false)
    }
  }

  const reconnect = () => {
    setError(null)
    connect()
  }

  useEffect(() => {
    connect()

    return () => {
      if (channelRef.current) {
        supabase.removeChannel(channelRef.current)
        channelRef.current = null
      }
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current)
        reconnectTimeoutRef.current = null
      }
      setConnected(false)
    }
  }, [options.table, options.event, options.schema, options.filter])

  return {
    connected,
    error,
    reconnect,
  }
}