"use client"

import { useCallback, useEffect, useState } from "react"
import { toast } from "sonner"

/**
 * Hook minimale per caricare dati dal backend.
 * Ricarica quando cambiano le `deps`; `reload()` forza un nuovo caricamento.
 */
export function useFetch<T>(fn: () => Promise<T>, deps: unknown[]) {
  const [data, setData] = useState<T | null>(null)
  const [tick, setTick] = useState(0)
  // chiave della richiesta corrente e dell'ultima completata
  const key = JSON.stringify([...deps, tick])
  const [loadedKey, setLoadedKey] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    fn()
      .then((res) => {
        if (!cancelled) setData(res)
      })
      .catch((err: Error) => {
        if (!cancelled) toast.error(err.message)
      })
      .finally(() => {
        if (!cancelled) setLoadedKey(key)
      })
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])

  const reload = useCallback(() => setTick((t) => t + 1), [])
  return { data, loading: loadedKey !== key, reload, setData }
}
