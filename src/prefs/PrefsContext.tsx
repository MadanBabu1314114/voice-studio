import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { onValue, ref, update } from 'firebase/database'
import { useAuth } from '../auth/AuthContext'
import { db } from '../lib/firebase'
import { applyPrefs, cachePrefs, loadCachedPrefs, sanitizePrefs, type Prefs } from '../lib/prefs'

type PrefsCtx = { prefs: Prefs; updatePrefs: (p: Partial<Prefs>) => void }

const Ctx = createContext<PrefsCtx>(null as unknown as PrefsCtx)
export const usePrefs = () => useContext(Ctx)

/** Prefs live in users/{uid}/prefs (Realtime DB). The local cache only avoids a flash before sign-in. */
export function PrefsProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const uid = user?.uid
  const [prefs, setPrefs] = useState<Prefs>(loadCachedPrefs)

  useEffect(() => {
    applyPrefs(prefs)
    cachePrefs(prefs)
  }, [prefs])

  useEffect(() => {
    if (!uid) return
    return onValue(ref(db, `users/${uid}/prefs`), (s) => setPrefs(sanitizePrefs(s.val())))
  }, [uid])

  const updatePrefs = useCallback(
    (p: Partial<Prefs>) => {
      setPrefs((prev) => sanitizePrefs({ ...prev, ...p }))
      if (uid) update(ref(db, `users/${uid}/prefs`), p)
    },
    [uid],
  )

  return <Ctx.Provider value={{ prefs, updatePrefs }}>{children}</Ctx.Provider>
}
