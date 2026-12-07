import { useCallback, useEffect, useRef } from 'react'

type AsyncGuard = <T>(callback: () => T) => T | undefined

type UseAsyncGuardResult = {
  createGuard: () => AsyncGuard
  invalidate: () => void
}

export const useAsyncGuard = (): UseAsyncGuardResult => {
  const generationRef = useRef(0)

  const invalidate = useCallback((): void => {
    generationRef.current += 1
  }, [])

  const createGuard = useCallback((): AsyncGuard => {
    const generation = ++generationRef.current

    return <T>(callback: () => T): T | undefined => {
      if (generation === generationRef.current) {
        return callback()
      }
    }
  }, [])

  useEffect(() => {
    return invalidate
  }, [invalidate])

  return { createGuard, invalidate }
}
