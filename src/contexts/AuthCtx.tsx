import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { onAuthStateChanged, type User } from 'firebase/auth'
import { auth } from '../lib/firebase'

export type Role = 'parent' | 'admin' | 'child'
type State = { user: User | null; role: Role | null; ready: boolean }
const Ctx = createContext<State>({ user: null, role: null, ready: false })

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>({ user: null, role: null, ready: false })
  useEffect(() => onAuthStateChanged(auth, async (user) => {
    if (!user) return setState({ user: null, role: null, ready: true })
    setState({ user: null, role: null, ready: false })
    const { claims } = await user.getIdTokenResult()
    const role: Role = claims.admin === true ? 'admin' : claims.role === 'child' ? 'child' : 'parent'
    setState({ user, role, ready: true })
  }), [])
  return <Ctx.Provider value={state}>{children}</Ctx.Provider>
}
export const useAuth = () => useContext(Ctx)
